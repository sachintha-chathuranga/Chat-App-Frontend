import {Navigate, Route, BrowserRouter as Router, Routes} from 'react-router-dom';
import ThemeButton from './component/ThemeButton';
import {useAuth} from './context/AuthContext/AuthContext';
import Chat from './pages/chat/Chat';
import Home from './pages/home/Home';
import Login from './pages/login/Login';
import Profile from './pages/profile/Profile';
import SignUp from './pages/signup/SignUp';
import VerifyEmail from './pages/verify-email/VerifyEmail';
import VideoCall from './pages/video-call/VideoCall';
import {getStorageItem} from './services/storage';

function App() {
	const {user} = useAuth();
	const geustUser = getStorageItem('session', 'guest-user');
	return (
		<>
			<Router>
				<Routes>
					<Route
						exact
						path="/"
						element={
							user ? (
								<>
									<Home />
								</>
							) : (
								<Navigate to="/login" />
							)
						}
					/>

					<Route
						path="/login"
						element={
							user ? (
								<Navigate to="/" />
							) : (
								<>
									<ThemeButton type={'outside'} />
									<Login />
									{/* <VideoCall /> */}
								</>
							)
						}
					/>

					<Route
						path="/signUp"
						element={
							user ? (
								<Navigate to="/" />
							) : (
								<>
									<ThemeButton type={'outside'} />
									<SignUp />
								</>
							)
						}
					/>

					<Route
						path="/verify-email"
						element={
							user ? (
								<Navigate to="/" />
							) : geustUser ? (
								<>
									<ThemeButton type={'outside'} />
									<VerifyEmail />
								</>
							) : (
								<Navigate to="/login" />
							)
						}
					/>

					<Route
						path="/profile"
						element={
							user ? (
								<>
									<Profile />
								</>
							) : (
								<Navigate to="/login" />
							)
						}
					/>

					<Route
						path="/chat/:friend_id"
						element={
							user ? (
								<>
									<Chat />
								</>
							) : (
								<Navigate to="/login" />
							)
						}
					/>
					<Route
						path="/video-call/:friend_id"
						element={
							user ? (
								<>
									<VideoCall />
								</>
							) : (
								<Navigate to="/login" />
							)
						}
					/>
				</Routes>
			</Router>
		</>
	);
}

export default App;
