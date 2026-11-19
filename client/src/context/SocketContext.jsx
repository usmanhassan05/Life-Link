import React, { createContext, useContext, useEffect, useState, useRef } from 'react';
import { io } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { toast } from 'react-toastify';

const SocketContext = createContext();

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const { user, isAuthenticated } = useAuth();
  const socketRef = useRef(null);
  const [isConnected, setIsConnected] = useState(false);
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('lifelink_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  // Save notifications to localStorage
  useEffect(() => {
    localStorage.setItem('lifelink_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    // Initialize socket connection
    const socket = io(SOCKET_URL, {
      transports: ['websocket', 'polling'],
      reconnectionAttempts: 5,
      reconnectionDelay: 2000
    });
    socketRef.current = socket;

    socket.on('connect', () => {
      setIsConnected(true);
      console.log('[Socket Connected]:', socket.id);

      // Join rooms if user is authenticated
      if (user?._id) {
        socket.emit('join_user_room', user._id);
        if (user.city) {
          socket.emit('join_city_room', user.city);
        }
      }
    });

    socket.on('disconnect', () => {
      setIsConnected(false);
      console.log('[Socket Disconnected]');
    });

    // Real-time emergency alert for donors
    socket.on('emergency_alert', (alert) => {
      const newNotif = {
        id: `alert-${Date.now()}`,
        type: 'emergency',
        title: `🚨 Urgent ${alert.bloodGroup} Blood Needed!`,
        message: `${alert.patientName} urgently needs ${alert.unitsNeeded} unit(s) at ${alert.hospital}, ${alert.city}.`,
        link: `/requests/${alert.requestId}`,
        read: false,
        timestamp: new Date().toISOString()
      };

      setNotifications((prev) => [newNotif, ...prev]);

      // Trigger high-priority toast
      toast.error(
        `🚨 EMERGENCY: ${alert.bloodGroup} needed at ${alert.hospital}!`,
        { autoClose: 10000 }
      );
    });

    // Real-time notification when a donor accepts requester's ticket
    socket.on('donor_accepted', (data) => {
      const newNotif = {
        id: `accept-${Date.now()}`,
        type: 'accepted',
        title: `✅ Donor Found for ${data.patientName}!`,
        message: `${data.donor.name} (${data.donor.bloodGroup}) accepted! Phone: ${data.donor.phone}`,
        link: `/requests/${data.requestId}`,
        read: false,
        timestamp: new Date().toISOString()
      };

      setNotifications((prev) => [newNotif, ...prev]);

      toast.success(
        `✅ Donor Accepted! ${data.donor.name} is ready to donate for ${data.patientName}.`,
        { autoClose: 10000 }
      );
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  // When user auth changes, join room
  useEffect(() => {
    if (socketRef.current && isConnected && user?._id) {
      socketRef.current.emit('join_user_room', user._id);
      if (user.city) {
        socketRef.current.emit('join_city_room', user.city);
      }
    }
  }, [user, isConnected]);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        isConnected,
        notifications,
        unreadCount,
        markAllAsRead,
        clearNotifications
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
