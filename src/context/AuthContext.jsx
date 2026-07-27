import React, { createContext, useState, useEffect } from 'react';
import api from '../api/axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(() => {
        const savedUser = localStorage.getItem('user');
        return savedUser ? JSON.parse(savedUser) : null;
    });
    const [token, setToken] = useState(() => localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);
    const [authError, setAuthError] = useState(null);

    // Sync token with local storage & fetch fresh profile on mount
    useEffect(() => {
        const initializeAuth = async () => {
            const storedToken = localStorage.getItem('token');
            if (storedToken) {
                try {
                    const response = await api.get('/profile');
                    if (response.data && response.data.user) {
                        setUser(response.data.user);
                        localStorage.setItem('user', JSON.stringify(response.data.user));
                    }
                } catch (err) {
                    console.warn('Failed to fetch profile with stored token:', err?.response?.data?.message || err.message);
                    // If token invalid, logout
                    if (err?.response?.status === 401) {
                        logout();
                    }
                }
            }
            setLoading(false);
        };

        initializeAuth();
    }, []);

    // Login action
    const login = async (email, password) => {
        setAuthError(null);
        try {
            const response = await api.post('/auth/login', { email, password });
            if (response.data && response.data.token) {
                const { token: newToken, user: userData } = response.data;
                setToken(newToken);
                setUser(userData);
                localStorage.setItem('token', newToken);
                localStorage.setItem('user', JSON.stringify(userData));
                return { success: true, user: userData };
            }
            return { success: false, message: response.data.message || 'Login failed' };
        } catch (err) {
            const message = err.response?.data?.message || err.message || 'Login error occurred';
            setAuthError(message);
            return { success: false, message };
        }
    };

    // Register action
    const register = async (userData) => {
        setAuthError(null);
        try {
            const response = await api.post('/auth/register', userData);
            if (response.data && response.data.token) {
                const { token: newToken, user: newUser } = response.data;
                setToken(newToken);
                setUser(newUser);
                localStorage.setItem('token', newToken);
                localStorage.setItem('user', JSON.stringify(newUser));
                return { success: true, user: newUser };
            }
            return { success: false, message: response.data.message || 'Registration failed' };
        } catch (err) {
            const message = err.response?.data?.message || err.message || 'Registration error occurred';
            setAuthError(message);
            return { success: false, message };
        }
    };

    // Logout action
    const logout = () => {
        setToken(null);
        setUser(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
    };

    // Update profile action
    const updateProfile = async (updatedData) => {
        try {
            const response = await api.put('/profile', updatedData);
            if (response.data && response.data.user) {
                setUser(response.data.user);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                return { success: true, user: response.data.user };
            }
            return { success: false, message: 'Profile update failed' };
        } catch (err) {
            const message = err.response?.data?.message || err.message || 'Error updating profile';
            return { success: false, message };
        }
    };

    const value = {
        user,
        token,
        loading,
        authError,
        isAuthenticated: !!token && !!user,
        role: user?.role || null,
        isBuyer: user?.role === 'Buyer',
        isSeller: user?.role === 'Seller',
        isAdmin: user?.role === 'Admin',
        login,
        register,
        logout,
        updateProfile
    };

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
};
