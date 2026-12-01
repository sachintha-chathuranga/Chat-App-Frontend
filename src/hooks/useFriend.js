import {useEffect, useState} from 'react';
import {fetchFriendList, searchFriend} from '../services/apiCalls';
import useAxiosPrivate from './useAxiosPrivate';

const useFriend = (index, active, isSearch, searchInput) => {
	const [friends, setfriend] = useState(null);
	const [isFetching, setIsFetching] = useState(false);
	const [isPaginating, setIsPaginating] = useState(false);
	const [error, seterror] = useState(null);
	const [hasMore, sethasMore] = useState(true);
	const privateApi = useAxiosPrivate();

	useEffect(() => {
		//appending to current friendlist
		if (friends?.length >= 15) {
			setIsPaginating(true);
			isSearch
				? searchFriend(privateApi, index, searchInput)
						.then((d) => {
							setfriend((prev) => [...prev, ...d]);
							sethasMore(Boolean(d.length === 15));
						})
						.catch((e) => {
							if (!e?.response) {
								seterror('No Sever Response');
							} else if (e.response?.data) {
								seterror(e.response.data);
							} else {
								seterror('You are currently offline. Check your internet Connection!');
							}
						})
						.finally(() => setIsPaginating(false))
				: fetchFriendList(privateApi, index)
						.then((d) => {
							setfriend((prev) => [...prev, ...d]);
							sethasMore(Boolean(d.length === 15));
						})
						.catch((e) => {
							if (!e?.response) {
								seterror('No Sever Response');
							} else if (e.response?.data) {
								seterror(e.response.data);
							} else {
								seterror('You are currently offline. Check your internet Connection!');
							}
						})
						.finally(() => setIsPaginating(false));
		}
		// eslint-disable-next-line
	}, [index]);

	// search or get recent users
	useEffect(() => {
		setIsFetching(true);
		isSearch
			? searchFriend(privateApi, null, searchInput)
					.then((d) => {
						setfriend(d);
						setIsFetching(false);
					})
					.catch((e) => {
						if (!e?.response) {
							seterror('No Sever Response');
						} else if (e.response?.data) {
							seterror(e.response.data);
						} else {
							seterror('You are currently offline. Check your internet Connection!');
						}
						setIsFetching(false);
					})
			: fetchFriendList(privateApi, null)
					.then((d) => {
						setfriend(d);
						setIsFetching(false);
					})
					.catch((e) => {
						if (!e?.response) {
							seterror('No Sever Response');
						} else if (e.response?.data) {
							seterror(e.response.data);
						} else {
							seterror('You are currently offline. Check your internet Connection!');
						}
						setIsFetching(false);
					});
		// eslint-disable-next-line
	}, [active]);

	return {friends, setfriend, isFetching, error, sethasMore, hasMore, isPaginating};
};

export default useFriend;
