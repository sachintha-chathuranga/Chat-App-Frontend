import {createContext, useCallback, useContext, useEffect, useRef, useState} from 'react';
import Peer from 'simple-peer';
import useRigingTone from '../../hooks/useRigingTone';
import {useAuth} from '../AuthContext/AuthContext';
import {useSocket} from '../SocketContext/SocketContext';

const VideoCallContext = createContext();

const peerConfig = {
	iceServers: [
		{
			urls: ['stun:stun.l.google.com:19302'],
		},
	],
};

const VideoCallContextProvider = ({children}) => {
	const {user} = useAuth();
	const {socket} = useSocket();
	const userVideo = useRef();
	const friendVideo = useRef();
	const connectionRef = useRef();
	const [call, setCall] = useState({});
	const [incomingCall, setIncommingCall] = useState(false);
	const [outgoingCall, setOutgoingCall] = useState(false);
	const [isInVideoCall, setIsInVideoCall] = useState(false);
	const [isCallAccepted, setIsCallAccepted] = useState(false);
	const [errorMessage, setErrorMessage] = useState('');
	const [stream, setStream] = useState(null);
	const [remoteStream, setRemoteStream] = useState(null);
	const {playincommingRingtone, stopIncommingRingtone, playOutgoingRingtone, stopOutgoingRingtone} = useRigingTone();
	const callListenersRef = useRef({});
	const streamRef = useRef(null);

	useEffect(() => {
		if (incomingCall) {
			playincommingRingtone();
		} else {
			stopIncommingRingtone();
		}
		// eslint-disable-next-line
	}, [incomingCall]);

	useEffect(() => {
		if (outgoingCall) {
			playOutgoingRingtone();
		} else {
			stopOutgoingRingtone();
		}
		// eslint-disable-next-line
	}, [outgoingCall]);

	const cleanupCall = useCallback(() => {
		// Remove pending socket listeners
		const {handleCallAccepted, handleNumberBusy} = callListenersRef.current;

		if (handleCallAccepted) {
			socket?.off('callaccepted', handleCallAccepted);
		}

		if (handleNumberBusy) {
			socket?.off('numberbusy', handleNumberBusy);
		}
		callListenersRef.current = {};
		// Destroy WebRTC peer
		const peer = connectionRef.current;

		connectionRef.current = null;

		if (peer && !peer.destroyed) {
			peer.destroy();
		}

		// Stop local media
		if (streamRef.current) {
			streamRef.current.getTracks().forEach((track) => track.stop());
			streamRef.current = null;
		}
		setStream(null);

		// Clear video elements
		if (userVideo.current) {
			userVideo.current.srcObject = null;
		}

		if (friendVideo.current) {
			friendVideo.current.srcObject = null;
		}

		// Reset state
		setStream(null);
		setRemoteStream(null);
		setCall({});
		setIsInVideoCall(false);
		setIncommingCall(false);
		setOutgoingCall(false);
		setIsCallAccepted(false);
		setErrorMessage('');
	}, [socket]);

	const leaveCall = useCallback(
		(type) => {
			if (type !== 'remote') {
				socket.emit('hangup', {to: call.user?.user_id, from: user?.user_id});
			}

			if (!call.isReceivedCall) {
				if (!isCallAccepted) {
					setOutgoingCall(false);
				}
			}

			setErrorMessage((prev) => (prev = ''));
			cleanupCall();
		},
		// eslint-disable-next-line
		[socket, call.user.user_id, isCallAccepted]
	);

	useEffect(() => {
		if (!socket) return;
		console.log('incommingCall listenning...');
		const handleIncommingCall = ({from, signal}) => {
			if (incomingCall || outgoingCall || isInVideoCall) {
				socket.emit('busycall', {to: from?.user_id, from: user});
				return;
			}
			console.log('incoming call from ', from.user_id);
			setIncommingCall(true);
			setCall({
				isReceivedCall: true,
				user: from,
				signal,
			});
		};
		const handleHangup = () => {
			leaveCall('remote');
		};
		socket.on('incomingcall', handleIncommingCall);
		socket.on('hangup', handleHangup);

		return () => {
			// this cleanup function call every dependancy change
			socket.off('incomingcall', handleIncommingCall);
			socket.off('hangup', handleHangup);
		};
		// eslint-disable-next-line
	}, [socket, incomingCall, outgoingCall, isInVideoCall]);

	const rejectIncommingCall = useCallback(() => {
		setIncommingCall(false);
		setCall({});
		socket.emit('hangup', {to: call.user?.user_id, from: user?.user_id});
		// eslint-disable-next-line
	}, [call.user?.user_id, socket]);

	const getMeadiaStream = useCallback(
		async (faceMode) => {
			if (stream) {
				return stream;
			}
			try {
				const devices = await navigator.mediaDevices.enumerateDevices();
				const videoDevices = devices.filter((device) => device.kind === 'videoinput');
				const localStream = await navigator.mediaDevices.getUserMedia({
					video: {
						width: {min: 640, ideal: 1280, max: 1920},
						height: {min: 360, ideal: 720, max: 1080},
						frameRate: {min: 16, ideal: 30, max: 30},
						facingMode: videoDevices.length > 0 ? faceMode : undefined,
					},
					audio: true,
				});
				streamRef.current = localStream;
				setStream(localStream);

				return localStream;
			} catch (err) {
				if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
					alert('No camera or microphone found.');
					// setMediaDeviceError('No camera or microphone found!');
					console.warn('No camera or microphone found.');
					// setIsTurnOnCamera(false);
				} else if (err.name === 'NotAllowedError') {
					alert('Permissions denied for camera access.');
					// setMediaDeviceError('Permissions denied for camera access!');
					console.warn('Permissions denied for camera access.');
					// setIsTurnOnCamera(false);
				} else {
					alert('Error accessing media devices.');
					// setMediaDeviceError('Error accessing media devices!');
					console.error('Error accessing media devices:', err);
				}
				return null;
			}
		},
		[stream]
	);

	const callUser = useCallback(
		async (friend, navigate) => {
			const userStream = await getMeadiaStream();
			if (!userStream) return;

			try {
				// connect with iceServers and get peer connection
				const peer = new Peer({
					initiator: true,
					trickle: false,
					stream: userStream,
					config: peerConfig,
				});
				connectionRef.current = peer;
				peer.on('signal', (data) => {
					setOutgoingCall((prev) => (prev = true));
					setCall({isReceivedCall: false, user: friend});
					// send caller iceserver signal to friend
					socket.emit('calluser', {userToCall: parseInt(friend.user_id), signalData: data, from: user});
				});
				// store friend's singnal in caller side iceservers
				const handleCallAccepted = ({signal, from}) => {
					if (peer.destroyed || connectionRef.current !== peer) {
						console.warn('Ignoring signal: peer is no longer active');
						return;
					}

					setCall((prev) => ({...prev, signal}));
					setIsInVideoCall(true);
					setIsCallAccepted(true);
					setOutgoingCall(false);
					navigate(`/video-call/${friend.user_id}`);
					peer.signal(signal);
				};
				const handleNumberBusy = ({from}) => {
					if (connectionRef.current !== peer || peer.destroyed) return;
					setErrorMessage(`${from.fname} in another call!`);
					setOutgoingCall((prev) => (prev = false));
					cleanupCall();
				};
				socket.on('callaccepted', handleCallAccepted);
				socket.on('numberbusy', handleNumberBusy);
				callListenersRef.current = {
					handleCallAccepted,
					handleNumberBusy,
				};
				peer.on('stream', (currentStream) => {
					//whenever friend connect to the ice server, set the incomming friends video stream to caller side friendref
					setRemoteStream((prev) => (prev = currentStream));
				});

				peer.on('close', () => {
					console.log('peer connection closed');

					if (connectionRef.current === peer) {
						cleanupCall();
					}
				});
				peer.on('error', (err) => {
					if (err.name === 'OperationError') {
						console.log('Peer closed, safe to ignore:', err);
					} else {
						console.error('Peer error:', err);
					}
				});
			} catch (error) {
				console.error(error);
			}
		},
		// eslint-disable-next-line
		[socket]
	);

	const answerCall = useCallback(
		async (navigate) => {
			try {
				const userStream = await getMeadiaStream();
				if (!userStream) return;
				const peer = new Peer({
					initiator: false,
					trickle: false,
					stream: userStream,
					config: peerConfig,
				});
				connectionRef.current = peer;
				peer.on('signal', (data) => {
					setIncommingCall(false);
					setIsInVideoCall(true);
					setIsCallAccepted(true);
					socket.emit('answercall', {signal: data, from: user?.user_id, to: call.user?.user_id});
					navigate('/video-call/' + call.user?.user_id);
				});
				peer.on('stream', (currentStream) => {
					setRemoteStream((prev) => (prev = currentStream));
				});
				peer.on('error', (err) => {
					if (err.name === 'OperationError') {
						console.log('Peer closed, safe to ignore:', err);
					} else {
						console.error('Peer error:', err);
					}
				});
				peer.on('close', () => {
					console.log('peer connection closed');

					if (connectionRef.current === peer) {
						cleanupCall();
					}
				});
				peer.signal(call.signal);
			} catch (error) {
				console.error(error);
			}
		},
		// eslint-disable-next-line
		[socket, call]
	);

	return (
		<VideoCallContext.Provider
			value={{
				isInVideoCall,
				incomingCall,
				outgoingCall,
				setIsInVideoCall,
				userVideo,
				friendVideo,
				stream,
				remoteStream,
				setStream,
				call,
				callUser,
				answerCall,
				leaveCall,
				rejectIncommingCall,
				errorMessage,
			}}
		>
			{children}
		</VideoCallContext.Provider>
	);
};

export const useVideoCall = () => {
	const context = useContext(VideoCallContext);

	if (!context) {
		throw new Error('useVideoCall must be used inside VideoCallContext Provider');
	}

	return context;
};

export const VideoCallProvider = VideoCallContextProvider;
