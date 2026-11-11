import React, {useCallback, useState} from 'react';
import Update from '../../component/Update';
import Warnnig from '../../component/WarningLayout/Warnnig';
import {ClearError} from '../../context/AuthContext/AuthActions';
import {useAuth} from '../../context/AuthContext/AuthContext';
import {} from '../../services/apiCalls';
import './profile.css';

export default function Profile() {
	const {dispatch} = useAuth();
	const [isWarning, setisWarning] = useState(false);

	const toggleWarning = useCallback(() => {
		console.log('toogle warongn');
		setisWarning(!isWarning);
		dispatch(ClearError());
	}, [isWarning, dispatch]);

	return (
		<div className="wrapper">
			<section className="profile">
				{isWarning && <Warnnig toggleWarning={toggleWarning} />}
				<Update toggleWarning={toggleWarning} />
			</section>
		</div>
	);
}
