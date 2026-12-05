import {VisibilityOffOutlined, VisibilityOutlined} from '@mui/icons-material';
import {useRef, useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import SubmitButton from '../../component/SubmitBtn/SubmitButton';
import {PF} from '../../config/env';
import {StartLoading, StopLoading} from '../../context/AuthContext/AuthActions';
import {useAuth} from '../../context/AuthContext/AuthContext';
import {useTooltip} from '../../context/TooltipContext/TooltipContext';
import {checkEmailAvailability, sendOTPCall} from '../../services/apiCalls';
import {saveToStorage} from '../../services/storage';
import {handleError} from '../../utils/errorHandler';

function SignUp() {
	const {isFetching, error, dispatch} = useAuth();
	const fname = useRef();
	const lname = useRef();
	const email = useRef();
	const password = useRef();
	const passwordAgain = useRef();
	const [isPasswordVisible, setIsPasswordVisible] = useState(false);
	const [isSecPasswordVisible, setIsSecPasswordVisible] = useState(false);
	const [inputError, setInputError] = useState(null);
	const navigate = useNavigate();
	const {showTooltip} = useTooltip();

	const handleSubmit = (e) => {
		e.preventDefault();
		if (password.current.value !== passwordAgain.current.value) return setInputError("passwords doesn't match");
		const newUser = {
			fname: fname.current.value.trim(),
			lname: lname.current.value.trim(),
			email: email.current.value.trim(),
			password: password.current.value.trim(),
		};
		dispatch(StartLoading());
		checkEmailAvailability(newUser.email)
			.then((res) => {
				saveToStorage('session', 'guest-user', newUser);
				sendOTPCall(newUser.email, 'REGISTER')
					.then((res) => {
						navigate('/verify-email');
					})
					.catch((error) => {
						handleError(showTooltip, error);
					})
					.finally(() => dispatch(StopLoading()));
			})
			.catch((error) => {
				handleError(showTooltip, error);
				dispatch(StopLoading());
			});
	};
	const checkPassword = (e) => {
		e.preventDefault();
		if (password.current.value === passwordAgain.current.value || e.target.value === '') {
			setInputError(null);
			return;
		}
		setInputError("passwords doesn't match");
	};
	return (
		<div className="wrapper">
			<section className="form signup">
				<header>
					<img className="logo" src={PF + 'app-logo.png'} alt="Logo" />
					<h3>Bliss Chat </h3>
				</header>
				<form onSubmit={handleSubmit} autoComplete="off">
					{error && <div className="error-txt">{error}</div>}
					<div className="name-details">
						<div className="field input">
							<label>First Name</label>
							<input
								type="text"
								ref={fname}
								placeholder="First Name"
								required
								minLength="3"
								maxLength="15"
								pattern="[A-Za-z]+"
								title="Please enter only alphabetic characters!"
							/>
						</div>
						<div className="field input">
							<label>Last Name</label>
							<input
								type="text"
								ref={lname}
								placeholder="Last Name"
								required
								minLength="3"
								maxLength="15"
								pattern="[A-Za-z]+"
								title="Please enter only alphabetic characters!"
							/>
						</div>
					</div>
					<div className="field input">
						<label>Email Address</label>
						<input
							type="email"
							ref={email}
							placeholder="Enter your email"
							inputMode="email"
							required
							title="Please enter valide email address!"
						/>
					</div>
					<div className="field input">
						<label>Password</label>
						<input
							type={isPasswordVisible ? 'text' : 'password'}
							ref={password}
							placeholder="Enter new password"
							minLength={6}
							maxLength={15}
							required
						/>
						{isPasswordVisible ? (
							<VisibilityOffOutlined
								className={'svg active'}
								onClick={() => setIsPasswordVisible(!isPasswordVisible)}
							/>
						) : (
							<VisibilityOutlined className={'svg'} onClick={() => setIsPasswordVisible(!isPasswordVisible)} />
						)}
					</div>
					<div className="field input">
						<label>Re-Enter Password</label>
						<input
							className={`${inputError && 'error'}`}
							type={isSecPasswordVisible ? 'text' : 'password'}
							ref={passwordAgain}
							placeholder="Re-enter new password"
							required
							onChange={checkPassword}
							title="password must match"
						/>
						{isSecPasswordVisible ? (
							<VisibilityOffOutlined
								className={`svg active`}
								onClick={() => setIsSecPasswordVisible(!isSecPasswordVisible)}
							/>
						) : (
							<VisibilityOutlined
								className={`svg`}
								onClick={() => setIsSecPasswordVisible(!isSecPasswordVisible)}
							/>
						)}
						{inputError && <p className="input-error">{inputError}</p>}
					</div>

					<SubmitButton disabled={isFetching} text="Continue" isFetching={isFetching} />
				</form>
				<div className="link">
					Already signed up? <Link to="/login">Login </Link>now
				</div>
			</section>
		</div>
	);
}

export default SignUp;
