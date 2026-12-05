import {ClearError, SetError} from '../context/AuthContext/AuthActions';

export const handleError = (dispatch, error) => {
	if (!error?.response) {
		dispatch(SetError('Server does not respond!'));
	} else if (error.response?.data) {
		dispatch(SetError(error.response.data));
	} else {
		dispatch(SetError('You are currently offline. Check your internet Connection!'));
	}
	setTimeout(() => {
		dispatch(ClearError());
	}, 5000);
};
