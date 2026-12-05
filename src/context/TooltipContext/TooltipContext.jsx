import React, {createContext, useCallback, useContext, useEffect, useRef, useState} from 'react';
import Tooltip from '../../component/Tooltip/Tooltip';

const TooltipContext = createContext(null);

export const useTooltip = () => {
	const context = useContext(TooltipContext);

	if (!context) {
		throw new Error('useTooltip must be used inside TooltipProvider');
	}

	return context;
};

export const TooltipProvider = ({children}) => {
	const [visible, setVisible] = useState(false);
	const [tooltip, setTooltip] = useState(null);
	const timerRef = useRef();

	const showTooltip = useCallback((message, type = 'success') => {
		// Clear previous timer
		if (timerRef.current) {
			clearTimeout(timerRef.current);
		}

		// Show new notification
		setVisible(true);
		setTooltip({message, type});

		// Start a new timer
		timerRef.current = setTimeout(() => {
			setVisible(false);
			timerRef.current = null;
		}, 5000);
	}, []);

	useEffect(() => {
		return () => {
			if (timerRef.current) {
				clearTimeout(timerRef.current);
			}
		};
	}, []);

	return (
		<TooltipContext.Provider
			value={{
				showTooltip,
			}}
		>
			{tooltip && <Tooltip type={tooltip?.type} message={tooltip?.message} visible={visible} />}
			{children}
		</TooltipContext.Provider>
	);
};
