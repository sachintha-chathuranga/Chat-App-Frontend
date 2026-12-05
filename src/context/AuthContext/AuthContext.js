import {createContext, useCallback, useContext, useReducer} from 'react';
import {loginCall} from '../../services/apiCalls';
import {getStorageItem, saveToStorage} from '../../services/storage';
import {handleError} from '../../utils/errorHandler';
import {LoginSuccess, StartLoading} from './AuthActions';
import AuthReducer from './AuthReducer';

export const INITIAL_STATE = {
	user: getStorageItem('local', 'user') || getStorageItem('session', 'user'),
	token: getStorageItem('local', 'token') || getStorageItem('session', 'token'),
	isFetching: false,
	error: null,
};

const AuthContext = createContext(INITIAL_STATE);

const AuthContextProvider = ({children}) => {
	const [state, dispatch] = useReducer(AuthReducer, INITIAL_STATE);

	const signIn = useCallback((userCredintial, rememberMe) => {
		dispatch(StartLoading());
		loginCall(userCredintial)
			.then((res) => {
				dispatch(LoginSuccess(res.data));
				if (rememberMe) {
					saveToStorage('local', 'user', res.data.user);
					saveToStorage('local', 'token', res.data.token);
					return;
				}
				saveToStorage('session', 'user', res.data.user);
				saveToStorage('session', 'token', res.data.token);
			})
			.catch((error) => {
				handleError(dispatch, error);
			});
	}, []);

	return (
		<AuthContext.Provider
			value={{
				user: state.user,
				token: state.token,
				isFetching: state.isFetching,
				error: state.error,
				dispatch,
				signIn,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = AuthContextProvider;
