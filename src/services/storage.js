export const getStorageItem = (storageType, key) => {
	if (storageType === 'local') {
		return JSON.parse(localStorage.getItem(key));
	} else {
		return JSON.parse(sessionStorage.getItem(key));
	}
};
export const saveToStorage = (storageType, key, value) => {
	if (storageType === 'local') {
		localStorage.setItem(key, JSON.stringify(value));
	} else {
		sessionStorage.setItem(key, JSON.stringify(value));
	}
};
export const removeStorageItem = (storageType, key) => {
	if (storageType === 'local') {
		localStorage.removeItem(key);
	} else {
		sessionStorage.removeItem(key);
	}
};
