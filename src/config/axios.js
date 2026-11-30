import axios from 'axios';
import { API_URL } from './env';

export const publicApi = axios.create({
    baseURL: API_URL,
    headers: { 
        'Content-Type': 'application/json',
    },
    withCredentials: true
});

export const tokenApi = axios.create({
    baseURL: API_URL,
    headers: { 
        'Content-Type': 'application/json',
    },
    withCredentials: true
});
