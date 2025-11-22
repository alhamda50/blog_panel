// API Base URL
const API_BASE_URL = '/api';

// Get token from localStorage
function getToken() {
    return localStorage.getItem('token');
}

// Get user from localStorage
function getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
}

// Save auth data to localStorage
function saveAuthData(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
}

// Clear auth data from localStorage
function clearAuthData() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
}

// Check if user is authenticated
function isAuthenticated() {
    return getToken() !== null;
}

// Make authenticated API request
async function apiRequest(url, options = {}) {
    const token = getToken();
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        },
    };

    if (token) {
        defaultOptions.headers['Authorization'] = `Bearer ${token}`;
    }

    const finalOptions = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...(options.headers || {}),
        },
    };

    try {
        const response = await fetch(`${API_BASE_URL}${url}`, finalOptions);
        const data = await response.json();

        if (!response.ok) {
            // If unauthorized, redirect to login
            if (response.status === 401) {
                clearAuthData();
                window.location.href = '/login.html';
                return null;
            }
            throw new Error(data.message || 'Request failed');
        }

        return data;
    } catch (error) {
        console.error('API Request Error:', error);
        throw error;
    }
}

// Register user
async function register(name, email, password, password_confirmation) {
    try {
        const response = await apiRequest('/register', {
            method: 'POST',
            body: JSON.stringify({
                name,
                email,
                password,
                password_confirmation,
            }),
        });

        if (response && response.data) {
            saveAuthData(response.data.token, response.data.user);
            return { success: true, data: response.data };
        }

        return { success: false, message: 'Registration failed' };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

// Login user
async function login(email, password) {
    try {
        const response = await apiRequest('/login', {
            method: 'POST',
            body: JSON.stringify({
                email,
                password,
            }),
        });

        if (response && response.data) {
            saveAuthData(response.data.token, response.data.user);
            return { success: true, data: response.data };
        }

        return { success: false, message: 'Login failed' };
    } catch (error) {
        return { success: false, message: error.message };
    }
}

// Logout user
async function logout() {
    try {
        await apiRequest('/logout', {
            method: 'POST',
        });
    } catch (error) {
        console.error('Logout error:', error);
    } finally {
        clearAuthData();
        window.location.href = '/login.html';
    }
}

// Check authentication on page load
function checkAuth() {
    if (!isAuthenticated()) {
        window.location.href = '/login.html';
        return false;
    }
    return true;
}


