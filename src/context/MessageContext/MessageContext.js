import {createContext, useContext, useEffect, useState} from 'react';
import {useSocket} from '../SocketContext/SocketContext';

const MessageContext = createContext();

const MessageContextProvider = ({children}) => {
	const {socket, isConnected} = useSocket();
	const [socketMessage, setSocketMessage] = useState(null);

	useEffect(() => {
		if (!socket || !isConnected) return;
		console.log('getMessage listening...');
		const handleMessage = (data) => {
			console.log('Realtime Message :' + data.message);
			setSocketMessage(data);
		};
		socket.on('getMessage', handleMessage);

		return () => {
			console.log('getMessage listner Off');
			socket?.off('getMessage', handleMessage);
		};
		// eslint-disable-next-line
	}, [socket, isConnected]);

	return <MessageContext.Provider value={{socketMessage, setSocketMessage}}>{children}</MessageContext.Provider>;
};
export const useSocketMessage = () => {
	const context = useContext(MessageContext);

	if (!context) {
		throw new Error('useSocketMessage must be used inside MessageContext Provider');
	}

	return context;
};

export const SocketMessageProvider = MessageContextProvider;
