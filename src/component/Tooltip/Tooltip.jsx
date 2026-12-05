import React from 'react';
import './tooltip.css';

const Tooltip = (props) => {
	return (
		<div className="tooltip-container">
			<div
				className={`tooltip tooltip-${props.type} ${!props.visible ? 'tooltip-exit' : 'tooltip-enter'}`}
				role="alert"
			>
				<p>{props.message}</p>
				<div className="tooltip-icon">{props.type === 'success' ? '✓' : '!'}</div>
			</div>
		</div>
	);
};

export default Tooltip;
