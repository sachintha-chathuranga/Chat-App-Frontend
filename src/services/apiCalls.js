import {publicApi, tokenApi} from '../config/axios';
import {ClearError, LogOut, SetError, StartLoading, UpdateToken, UpdateUser} from '../context/AuthContext/AuthActions';
import {handleError} from '../utils/errorHandler';

export const getNewToken = async (dispatch) => {
	try {
		const res = await tokenApi.put(`auth/update-token`);
		dispatch(UpdateToken(res.data));
		return res.data.token;
	} catch (err) {
		if (!err?.response) {
			dispatch(SetError('No Sever Response'));
		} else if (err.response?.data) {
			alert(err.response.data);
			dispatch(LogOut());
		} else {
			dispatch(SetError('You are currently offline. Check your internet Connection!'));
		}
		return null;
	}
};

export const loginCall = async (userCredintial) => {
	try {
		const res = await publicApi.post(`auth/sign-in`, userCredintial);
		return res;
	} catch (err) {
		throw err;
	}
};

export const signUpCall = async (userCredintial) => {
	try {
		const res = await publicApi.post(`auth/sign-up`, userCredintial);
		return res.data;
	} catch (err) {
		throw err;
	}
};
export const checkEmailAvailability = async (email) => {
	return await publicApi.get(`auth/email/${email}`);
};
export const sendOTPCall = async (email, purpose) => {
	return await publicApi.post(`auth/send-email-otp`, {email, purpose});
};
export const verifyOTPCall = async (otp, email, purpose) => {
	return await publicApi.post(`auth/verify-email-otp`, {otp, email, purpose});
};

export const logOutCall = async (privateApi, dispatch, userId) => {
	dispatch(StartLoading());
	try {
		const res = await privateApi.post(`auth/sign-out`, {userId});
		dispatch(LogOut());
		return res.status;
	} catch (err) {
		handleError(dispatch, err);
		return 500;
	}
};
export const userUpdateCall = async (privateApi, userCredintial, dispatch) => {
	dispatch(StartLoading());
	try {
		const res = await privateApi.put(`users/`, userCredintial);
		dispatch(UpdateUser(res.data));
		return res.status;
	} catch (err) {
		handleError(dispatch, err);
		return 500;
	}
};
export const userDeleteCall = async (privateApi, userCredintial, dispatch) => {
	dispatch(StartLoading());
	try {
		const res = await privateApi.delete(`users/`, {data: userCredintial});
		dispatch(LogOut());
		return res.status;
	} catch (err) {
		handleError(dispatch, err);
		return 500;
	}
};
export const fetchFriendList = async (privateApi, index) => {
	try {
		const res = await privateApi.get(index ? `users/recentFriends?index=${index}` : `users/recentFriends`);
		return res.data;
	} catch (error) {
		console.log(error);
		return [];
	}
};
export const getFriend = async (privateApi, friend_id) => {
	try {
		const res = await privateApi.get(`users/${friend_id}`);
		return res.data;
	} catch (err) {
		console.log(err);
		return null;
	}
};
export const searchFriend = async (privateApi, index, searchInput) => {
	try {
		const res = await privateApi.post(index ? `users/search?index=${index}` : `users/search`, {name: searchInput});
		return res.data;
	} catch (err) {
		console.log(err);
		return [];
	}
};

export const fetchMessages = async (privateApi, friend_id) => {
	try {
		const res = await privateApi.get(`messages/message?friend_id=${friend_id}&order_by=ASC`);
		return res.data;
	} catch (error) {
		console.log(error);
		return [];
	}
};
export const clearMessages = async (privateApi, friend_id, dispatch) => {
	dispatch(StartLoading());
	await privateApi
		.delete(`messages/messages/clear?friend_id=${friend_id}`)
		.then((res) => {
			dispatch(ClearError());
		})
		.catch((err) => {
			dispatch(ClearError());
		});
};
export const readAllMessages = async (privateApi, friend_id) => {
	try {
		await privateApi.put(`messages/messages/update?friend_id=${friend_id}`);
	} catch (err) {
		console.log(err);
	}
};
export const fetchAllNotification = async (privateApi) => {
	try {
		const res = await privateApi.get(`messages/messages/notifications`);
		return res.data;
	} catch (err) {
		console.log(err);
		return null;
	}
};

export const getSignRequest = async (privateApi, file, dispatch) => {
	try {
		const res = await privateApi.get(`aws/sign-s3?file_name=${encodeURIComponent(file.name)}&file_type=${file.type}`);
		return res;
	} catch (err) {
		handleError(dispatch, err);
		return 500;
	}
};

export const deletPicture = async (privateApi, profile_pic) => {
	try {
		const res = await privateApi.delete(`aws/sign-s3/delete?file_name=${profile_pic}`);
		return res;
	} catch (err) {
		console.log(err);
		return 500;
	}
};
