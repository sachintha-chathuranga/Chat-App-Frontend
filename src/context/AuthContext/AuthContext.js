import {createContext, useContext, useReducer} from 'react';
import {getStorageItem} from '../../services/storage';
import AuthReducer from './AuthReducer';

export const INITIAL_STATE = {
	user: getStorageItem('local', 'user') || getStorageItem('session', 'user'),
	token: getStorageItem('local', 'token') || getStorageItem('session', 'token'),
	isFetching: false,
};

const AuthContext = createContext(INITIAL_STATE);

const AuthContextProvider = ({children}) => {
	const [state, dispatch] = useReducer(AuthReducer, INITIAL_STATE);

	return (
		<AuthContext.Provider
			value={{
				user: state.user,
				token: state.token,
				isFetching: state.isFetching,
				dispatch,
			}}
		>
			{children}
		</AuthContext.Provider>
	);
};

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = AuthContextProvider;
