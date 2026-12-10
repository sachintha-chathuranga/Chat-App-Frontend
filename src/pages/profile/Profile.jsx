import React, {useCallback, useState} from 'react';
import Update from '../../component/Update';
import Warnnig from '../../component/WarningLayout/Warnnig';
import './profile.css';

export default function Profile() {
	console.log("profile screen render")
	const [isWarning, setisWarning] = useState(false);

	const toggleWarning = useCallback(() => {
		setisWarning(!isWarning);
	}, [isWarning]);

	return (
		<div className="wrapper">
			<section className="profile">
				{isWarning && <Warnnig toggleWarning={toggleWarning} />}
				<Update toggleWarning={toggleWarning} />
			</section>
		</div>
	);
}
