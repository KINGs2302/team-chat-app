'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { initSocket, getSocket, disconnectSocket } from '@/lib/socket';
import { useAuth } from './AuthContext';
import { SOCKET_EVENTS } from '@/utils/constants';

const SocketContext = createContext();

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within SocketProvider');
  }
  return context;
};

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const [socket, setSocket] = useState(null);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (isAuthenticated && user) {
      const token = localStorage.getItem('token');
      if (token) {
        const socketInstance = initSocket(token);
        setSocket(socketInstance);

        socketInstance.on('connect', () => {
          console.log('Socket connected');
          setConnected(true);
        });

        socketInstance.on('disconnect', () => {
          console.log('Socket disconnected');
          setConnected(false);
        });

        socketInstance.on(SOCKET_EVENTS.ONLINE_USERS, (users) => {
          setOnlineUsers(users);
        });

        return () => {
          disconnectSocket();
          setSocket(null);
          setConnected(false);
        };
      }
    }
  }, [isAuthenticated, user]);

  const joinChannel = (channelId) => {
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.JOIN_CHANNEL, channelId);
    }
  };

  const leaveChannel = (channelId) => {
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.LEAVE_CHANNEL, channelId);
    }
  };

  const sendMessage = (channelId, content) => {
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.SEND_MESSAGE, { channelId, content });
    }
  };

  const startTyping = (channelId) => {
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.TYPING_START, { channelId });
    }
  };

  const stopTyping = (channelId) => {
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.TYPING_STOP, { channelId });
    }
  };

  const editMessage = (messageId, content, channelId) => {
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.EDIT_MESSAGE, { messageId, content, channelId });
    }
  };

  const deleteMessage = (messageId, channelId) => {
    if (socket?.connected) {
      socket.emit(SOCKET_EVENTS.DELETE_MESSAGE, { messageId, channelId });
    }
  };

  const value = {
    socket,
    connected,
    onlineUsers,
    joinChannel,
    leaveChannel,
    sendMessage,
    startTyping,
    stopTyping,
    editMessage,
    deleteMessage,
  };

  return <SocketContext.Provider value={value}>{children}</SocketContext.Provider>;
};