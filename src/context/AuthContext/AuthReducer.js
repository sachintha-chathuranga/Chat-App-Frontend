import {getStorageItem, saveToStorage} from '../../services/storage';

const AuthReducer = (state, action) => {
	switch (action.type) {
		case 'START_LOADING':
			return {
				...state,
				isFetching: true,
			};

		case 'STOP_LOADING':
			return {
				...state,
				isFetching: false,
			};

		case 'LOGIN_SUCCESS':
			return {
				user: action.payload.user,
				token: action.payload.token,
				isFetching: false,
				error: null,
			};

		case 'UPDATE_USER':
			let oldUser = getStorageItem('local', 'user');
			oldUser
				? saveToStorage('local', 'user', action.payload.user)
				: saveToStorage('session', 'user', action.payload.user);
			return {
				...state,
				user: action.payload.user,
				isFetching: false,
				error: null,
			};

		case 'SET_ERROR':
			return {
				...state,
				isFetching: false,
				error: action.payload,
			};

		case 'UPDATE_TOKEN':
			let user = getStorageItem('local', 'user');
			user
				? saveToStorage('local', 'token', action.payload.token)
				: saveToStorage('session', 'token', action.payload.token);
			return {
				...state,
				token: action.payload.token,
			};

		case 'LOG_OUT':
			localStorage.removeItem('user');
			sessionStorage.removeItem('user');
			localStorage.removeItem('token');
			sessionStorage.removeItem('token');
			return {
				user: null,
				token: null,
				isFetching: false,
				error: null,
			};

		case 'CLEAR_ERROR':
			return {
				...state,
				error: null,
			};

		default:
			return state;
	}
};

export default AuthReducer;
