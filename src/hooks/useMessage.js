import {useEffect, useState} from 'react';
import {useTooltip} from '../context/TooltipContext/TooltipContext';
import {fetchMessages} from '../services/apiCalls';
import {handleError} from '../utils/errorHandler';
import useAxiosPrivate from './useAxiosPrivate';

const useMessage = (friend_id, scrolltoBottom) => {
	const [messages, setMessages] = useState([]);
	const [isMessageFetching, setIsMessageFeting] = useState(false);
	const privateApi = useAxiosPrivate();
	const showTooltip = useTooltip();

	useEffect(() => {
		setIsMessageFeting(true);
		fetchMessages(privateApi, friend_id)
			.then((d) => {
				setIsMessageFeting(false);
				setMessages(d);
				scrolltoBottom();
			})
			.catch((e) => {
				handleError(showTooltip, e);
			});
		// eslint-disable-next-line
	}, []);

	return {messages, setMessages, isMessageFetching};
};

export default useMessage;
