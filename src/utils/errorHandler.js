import {ClearError, SetError} from '../context/AuthContext/AuthActions';

export const handleError = (err, dispatch) => {
	if (!err?.response) {
		dispatch(SetError('Server does not respond!'));
	} else if (err.response?.data) {
		dispatch(SetError(err.response.data));
	} else {
		dispatch(SetError('You are currently offline. Check your internet Connection!'));
	}
};

export const handleAuthError = (dispatch, error) => {
	if (!error?.response) {
		dispatch(SetError('No Sever Response'));
	} else if (error.response?.data) {
		dispatch(SetError(error.response.data));
	} else {
		dispatch(SetError('You are currently offline. Check your internet Connection!'));
	}
	setTimeout(() => {
		dispatch(ClearError());
	}, 5000);
};
