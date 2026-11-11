import {CircularProgress} from '@mui/material';
import React from 'react';
import './button.css';
const SubmitButton = (props) => {
	return (
		<button type="submit" className="submit-btn" disabled={props.isFetching}>
			{props.isFetching ? (
				<CircularProgress
					style={{
						color: 'white',
						width: '30px',
						height: '30px',
					}}
				/>
			) : (
				props.text
			)}
		</button>
	);
};

export default SubmitButton;
