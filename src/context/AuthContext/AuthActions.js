export const StartLoading = () => ({
	type: 'START_LOADING',
});

export const LoginSuccess = (data) => ({
    type: "LOGIN_SUCCESS",
    payload: data
});
export const StopLoading = () => ({
    type: "STOP_LOADING",
});
export const UpdateUser = (data) => ({
    type: "UPDATE_USER",
    payload: data
});
export const UpdateToken = (data) => ({
    type: "UPDATE_TOKEN",
    payload: data
});

export const SetError = (error) => ({
	type: 'SET_ERROR',
	payload: error,
});

export const LogOut = () => ({
    type: "LOG_OUT"
});

export const ClearError = () => ({
    type: "CLEAR_ERROR"
});
