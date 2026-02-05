import axios from 'axios';

const API_URL = 'http://localhost:4000';

export const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Helper to handle errors
export const handleApiError = (error) => {
    if (error.response) {
        // Server responded with a status other than 2xx
        console.error('API Error:', error.response.data);
        throw new Error(error.response.data.error || 'An error occurred');
    } else if (error.request) {
        // Request made but no response received
        console.error('Network Error:', error.request);
        throw new Error('Network error. Please check your connection.');
    } else {
        // Something else happened
        console.error('Error:', error.message);
        throw new Error(error.message);
    }
};
