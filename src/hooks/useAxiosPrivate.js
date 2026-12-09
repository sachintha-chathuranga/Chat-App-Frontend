import {useEffect} from 'react';
import {useNavigate} from 'react-router-dom';
import {publicApi} from '../config/axios';
import {useAuth} from '../context/AuthContext/AuthContext';
import {useSocket} from '../context/SocketContext/SocketContext';
import {getNewToken, logOutCall} from '../services/apiCalls';

// Shared between all requests using this module
let refreshPromise = null;
let logoutPromise = null;
const useAxiosPrivate = () => {
	const {user, token, dispatch} = useAuth();
	const navigate = useNavigate();
	const {disconnectSocket} = useSocket();

	useEffect(() => {
		const requestIntercept = publicApi.interceptors.request.use(
			(config) => {
				if (!config.headers['Authorization']) {
					config.headers['Authorization'] = `Bearer ${token}`;
				}
				return config;
			},
			(error) => Promise.reject(error)
		);

		const responseIntercept = publicApi.interceptors.response.use(
			(response) => response,
			async (err) => {
				const prevRequest = err?.config;
				if (err?.response?.status === 403 && !prevRequest?.sent) {
					prevRequest.sent = true;

					// Start refreshing only if no refresh is running
					if (!refreshPromise) {
						refreshPromise = getNewToken(dispatch).finally(() => {
							refreshPromise = null;
						});
					}
					// Wait for the shared refresh operation
					const newToken = await refreshPromise;
					if (newToken) {
						prevRequest.headers['Authorization'] = `Bearer ${newToken}`;
						return publicApi(prevRequest);
					}
					if (!logoutPromise) {
						logoutPromise = logOutCall(dispatch, user.user_id)
							.then(() => {
								disconnectSocket();
								navigate('/login');
							})
							.finally(() => {
								logoutPromise = null;
							});
					}
					await logoutPromise;
				}
				return Promise.reject(err);
			}
		);

		return () => {
			publicApi.interceptors.request.eject(requestIntercept);
			publicApi.interceptors.response.eject(responseIntercept);
		};
		// eslint-disable-next-line
	}, [token, dispatch, disconnectSocket, user.user_id]);

	return publicApi;
};

export default useAxiosPrivate;
