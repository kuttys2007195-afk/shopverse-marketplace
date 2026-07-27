import React, { createContext, useEffect, useState, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from './AuthContext';

export const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
    const { token, user } = useContext(AuthContext);
    const [socket, setSocket] = useState(null);
    const [latestMessage, setLatestMessage] = useState(null);
    const [latestOffer, setLatestOffer] = useState(null);
    const [latestNotification, setLatestNotification] = useState(null);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const backendUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
        
        const newSocket = io(backendUrl, {
            autoConnect: true,
            reconnectionAttempts: 5,
            transports: ['websocket', 'polling']
        });

        newSocket.on('connect', () => {
            console.log('Socket.io connected successfully:', newSocket.id);
        });

        newSocket.on('receive_message', (data) => {
            setLatestMessage(data);
        });

        newSocket.on('new_offer', (data) => {
            setLatestOffer(data);
        });

        newSocket.on('offer_status_update', (data) => {
            setLatestOffer(data);
        });

        newSocket.on('new_notification', (data) => {
            setLatestNotification(data);
        });

        newSocket.on('notification_count_updated', (data) => {
            if (!user || data.userId === user.id) {
                setUnreadCount(data.unreadCount || 0);
            }
        });

        newSocket.on('disconnect', () => {
            console.log('Socket.io disconnected');
        });

        setSocket(newSocket);

        return () => {
            newSocket.disconnect();
        };
    }, [token, user]);

    return (
        <SocketContext.Provider
            value={{
                socket,
                latestMessage,
                latestOffer,
                latestNotification,
                unreadCount,
                setUnreadCount
            }}
        >
            {children}
        </SocketContext.Provider>
    );
};
