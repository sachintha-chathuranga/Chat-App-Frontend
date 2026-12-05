import process from 'process';
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import {AuthProvider} from './context/AuthContext/AuthContext';
import {SocketMessageProvider} from './context/MessageContext/MessageContext';
import {SocketProvider} from './context/SocketContext/SocketContext';
import {TooltipProvider} from './context/TooltipContext/TooltipContext';
import {VideoCallProvider} from './context/VideoCallContext/VideoCallContext';
import './index.css';
import reportWebVitals from './reportWebVitals';
const root = ReactDOM.createRoot(document.getElementById('root'));

// this is important line to WebRTC peer to peer connection don't remove it
window.process = process;

root.render(
	// <React.StrictMode>
	<AuthProvider>
		<SocketProvider>
			<SocketMessageProvider>
				<VideoCallProvider>
					<TooltipProvider>
						<App />
					</TooltipProvider>
				</VideoCallProvider>
			</SocketMessageProvider>
		</SocketProvider>
	</AuthProvider>
	// </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
