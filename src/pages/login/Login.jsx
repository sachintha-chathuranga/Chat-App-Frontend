import {VisibilityOffOutlined, VisibilityOutlined} from '@mui/icons-material';
import {useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import SubmitButton from '../../component/SubmitBtn/SubmitButton';
import {PF} from '../../config/env';
import {LoginSuccess, StartLoading, StopLoading} from '../../context/AuthContext/AuthActions';
import {useAuth} from '../../context/AuthContext/AuthContext';
import {useTooltip} from '../../context/TooltipContext/TooltipContext';
import {loginCall} from '../../services/apiCalls';
import {saveToStorage} from '../../services/storage';
import {handleError} from '../../utils/errorHandler';

export default function Login() {
	const email = useRef();
	const password = useRef();
	const [isActive, setisActive] = useState(false);
	const [rememberMe, setRememberMe] = useState(false);
	const {isFetching, error, dispatch} = useAuth();
	const {showTooltip} = useTooltip();

	const handleSubmit = (e) => {
		e.preventDefault();
		dispatch(StartLoading());
		loginCall({
			email: email.current.value.trim(),
			password: password.current.value.trim(),
		})
			.then((res) => {
				dispatch(LoginSuccess(res.data));
				if (rememberMe) {
					saveToStorage('local', 'user', res.data.user);
					saveToStorage('local', 'token', res.data.token);
					return;
				}
				saveToStorage('session', 'user', res.data.user);
				saveToStorage('session', 'token', res.data.token);
			})
			.catch((error) => {
				dispatch(StopLoading());
				handleError(showTooltip, error);
			});
	};

	return (
		<div className="wrapper">
			<section className="form login">
				<header>
					<img className="logo" src={PF + 'app-logo.png'} alt="Logo" />
					<h3>Bliss Chat </h3>
				</header>
				<form onSubmit={handleSubmit} autoComplete="on">
					{error && <div className="error-txt">{error}</div>}
					<div className="field input">
						<label htmlFor="email">Email Address</label>
						<input id="email" type="email" ref={email} placeholder="Enter your email" required />
					</div>
					<div className="field input">
						<label htmlFor="password">Password</label>
						<input
							id="password"
							type={isActive ? 'text' : 'password'}
							ref={password}
							placeholder="Enter your password"
							required
						/>
						{isActive ? (
							<VisibilityOffOutlined className={'svg active'} onClick={() => setisActive(!isActive)} />
						) : (
							<VisibilityOutlined className={'svg'} onClick={() => setisActive(!isActive)} />
						)}
					</div>
					<div className="checkBoxField">
						<input
							type="checkbox"
							id="checkBox"
							checked={rememberMe}
							onChange={(e) => setRememberMe(e.target.checked)}
						/>
						<label htmlFor="checkBox">Keep my signIn</label>
					</div>

					<SubmitButton disabled={isFetching} text="Login" isFetching={isFetching} />
				</form>
				<div className="link">
					Not yet signed up? <Link to="/signUp">Signup </Link>now
				</div>
			</section>
		</div>
	);
}
