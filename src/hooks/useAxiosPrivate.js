import {useEffect} from 'react';
import {getNewToken} from '../services/apiCalls';
import {publicApi} from '../config/axios';
import {useAuth} from '../context/AuthContext/AuthContext';

// Shared between all requests using this module
let refreshPromise = null;

const useAxiosPrivate = () => {
	const {token, dispatch} = useAuth();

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
					return Promise.reject(err);
				}
				return Promise.reject(err);
			}
		);

		return () => {
			publicApi.interceptors.request.eject(requestIntercept);
			publicApi.interceptors.response.eject(responseIntercept);
		};
	}, [token, dispatch]);

	return publicApi;
};

export default useAxiosPrivate;
