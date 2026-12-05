import React, {useEffect, useRef, useState} from 'react';
import SubmitButton from '../../component/SubmitBtn/SubmitButton';
import {StartLoading, StopLoading} from '../../context/AuthContext/AuthActions';
import {useAuth} from '../../context/AuthContext/AuthContext';
import {useTooltip} from '../../context/TooltipContext/TooltipContext';
import {sendOTPCall, signUpCall, verifyOTPCall} from '../../services/apiCalls';
import {getStorageItem, removeStorageItem} from '../../services/storage';
import {handleError} from '../../utils/errorHandler';
import './verify-email.css';
const OTP_LENGTH = 6;
const RESEND_TIME = 60;

const VerifyEmail = () => {
	const {isFetching, error, dispatch} = useAuth();
	const localUser = getStorageItem('session', 'guest-user');
	const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(''));
	const [countdown, setCountdown] = useState(RESEND_TIME);
	const [resending, setResending] = useState(false);
	const [inputError, setInputError] = useState(null);
	const {showTooltip} = useTooltip();
	const inputRefs = useRef([]);

	// Countdown timer
	useEffect(() => {
		if (countdown <= 0) return;

		const timer = setTimeout(() => {
			setCountdown((prev) => prev - 1);
		}, 1000);

		return () => clearTimeout(timer);
	}, [countdown]);

	// Handle individual digit input
	const handleChange = (value, index) => {
		if (!/^\d*$/.test(value)) return;

		setInputError('');

		const newOtp = [...otp];
		newOtp[index] = value.slice(-1);

		setOtp(newOtp);

		// Automatically focus next input
		if (value && index < OTP_LENGTH - 1) {
			inputRefs.current[index + 1]?.focus();
		}
	};

	// Handle backspace and arrow navigation
	const handleKeyDown = (e, index) => {
		if (e.key === 'Backspace' && !otp[index] && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}

		if (e.key === 'ArrowLeft' && index > 0) {
			inputRefs.current[index - 1]?.focus();
		}

		if (e.key === 'ArrowRight' && index < OTP_LENGTH - 1) {
			inputRefs.current[index + 1]?.focus();
		}
	};

	// Handle pasting the entire OTP
	const handlePaste = (e) => {
		e.preventDefault();

		const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH);

		if (!pasted) return;

		const newOtp = Array(OTP_LENGTH).fill('');

		pasted.split('').forEach((digit, index) => {
			newOtp[index] = digit;
		});

		setOtp(newOtp);
		setInputError('');

		const nextIndex = Math.min(pasted.length, OTP_LENGTH - 1);

		inputRefs.current[nextIndex]?.focus();
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		const code = otp.join('');

		if (code.length !== OTP_LENGTH) {
			setInputError('Please enter the complete 6-digit code.');
			return;
		}

		try {
			dispatch(StartLoading());
			await verifyOTPCall(code, localUser.email, 'REGISTER');
			await signUpCall(localUser);
			showTooltip("Email verified successfully!", "success");
			removeStorageItem('session', 'guest-user');
		} catch (err) {
			setOtp(Array(OTP_LENGTH).fill(''));
			handleError(showTooltip, err);
		} finally {
			dispatch(StopLoading());
		}
	};

	// Resend OTP
	const handleResend = async () => {
		if (countdown > 0 || resending) return;

		try {
			setResending(true);
			await sendOTPCall(localUser.email, 'REGISTER');
			setOtp(Array(OTP_LENGTH).fill(''));
			setCountdown(RESEND_TIME);
			inputRefs.current[0]?.focus();
		} catch (err) {
			handleError(showTooltip, err);
		} finally {
			setResending(false);
		}
	};

	return (
		<div className="wrapper">
			<section className="form verification-card">
				<header>
					<div className="verification-icon">
						<span>✉</span>
					</div>

					<h1>Verify your email</h1>

					<p className="verification-description">
						We've sent a 6-digit verification code to your email address
						<span className="verification-email"> {localUser.email}</span>.
					</p>
				</header>

				{error && <div className="error-txt">{error || 'Invalid Otp'}</div>}
				<form onSubmit={handleSubmit}>
					<label className="otp-label">Enter verification code</label>

					<div className="otp-input-container">
						{otp.map((digit, index) => (
							<input
								key={index}
								ref={(el) => {
									inputRefs.current[index] = el;
								}}
								type="text"
								inputMode="numeric"
								autoComplete={index === 0 ? 'one-time-code' : 'off'}
								maxLength={1}
								value={digit}
								onChange={(e) => handleChange(e.target.value, index)}
								onKeyDown={(e) => handleKeyDown(e, index)}
								onPaste={handlePaste}
								className="otp-input"
								aria-label={`OTP digit ${index + 1}`}
							/>
						))}
					</div>
					{inputError && <p className="input-error">{inputError}</p>}
					<SubmitButton
						disabled={otp.some((digit) => !digit) || isFetching}
						text="Verify email"
						isFetching={isFetching}
					/>
				</form>
				<div className="resend-container">
					<p>Didn't receive the code?</p>

					<button
						type="button"
						onClick={handleResend}
						disabled={countdown > 0 || resending}
						className="resend-button"
					>
						{resending ? 'Sending...' : countdown > 0 ? `Resend code in ${countdown}s` : 'Resend code'}
					</button>
				</div>

				<div className="verification-footer">
					The verification code expires in 5 minutes. Please don't share this code with anyone.
				</div>
			</section>
		</div>
	);
};

export default VerifyEmail;
