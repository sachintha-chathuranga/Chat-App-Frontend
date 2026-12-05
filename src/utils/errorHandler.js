export const handleError = (showTooltip, error) => {
	let message = '';
	if (!error?.response) {
		message = 'Server does not respond!';
	} else if (error.response?.data) {
		message = error.response.data;
	} else {
		message = 'You are currently offline. Check your internet Connection!';
	}
	showTooltip(message, 'error');
};
