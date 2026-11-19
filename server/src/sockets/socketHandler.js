let ioInstance = null;

/**
 * Initialize Socket.io server handlers
 * @param {import('socket.io').Server} io 
 */
const initSocket = (io) => {
  ioInstance = io;

  io.on('connection', (socket) => {
    console.log(`[Socket Connected]: ${socket.id}`);

    // Join authenticated user's private notification room
    socket.on('join_user_room', (userId) => {
      if (userId) {
        socket.join(`user:${userId}`);
        console.log(`[Socket Room Joined]: User ${userId} joined user:${userId}`);
      }
    });

    // Join general emergency alert feed for city
    socket.on('join_city_room', (city) => {
      if (city) {
        const cleanCity = city.trim().toLowerCase();
        socket.join(`city:${cleanCity}`);
        console.log(`[Socket Room Joined]: Client ${socket.id} joined city:${cleanCity}`);
      }
    });

    // Leave rooms
    socket.on('leave_user_room', (userId) => {
      if (userId) {
        socket.leave(`user:${userId}`);
      }
    });

    socket.on('disconnect', () => {
      console.log(`[Socket Disconnected]: ${socket.id}`);
    });
  });

  return io;
};

/**
 * Get the active Socket.io instance
 */
const getIO = () => {
  if (!ioInstance) {
    throw new Error('Socket.io has not been initialized yet!');
  }
  return ioInstance;
};

/**
 * Emit emergency alert to specific matched donors
 * @param {Array<string>} donorIds 
 * @param {object} alertData 
 */
const emitEmergencyAlertToDonors = (donorIds, alertData) => {
  if (!ioInstance || !donorIds || donorIds.length === 0) return;

  donorIds.forEach((id) => {
    ioInstance.to(`user:${id}`).emit('emergency_alert', alertData);
  });

  // Also broadcast to city channel if city is present
  if (alertData.city) {
    ioInstance.to(`city:${alertData.city.trim().toLowerCase()}`).emit('new_city_request', alertData);
  }
};

/**
 * Emit donor accepted event to requester
 * @param {string} requesterId 
 * @param {object} eventData 
 */
const emitDonorAcceptedToRequester = (requesterId, eventData) => {
  if (!ioInstance || !requesterId) return;
  ioInstance.to(`user:${requesterId}`).emit('donor_accepted', eventData);
};

/**
 * Emit request status update (e.g., fulfilled, closed)
 * @param {string} requestId 
 * @param {object} statusData 
 */
const emitRequestStatusChange = (requestId, statusData) => {
  if (!ioInstance) return;
  ioInstance.emit('request_status_updated', { requestId, ...statusData });
};

module.exports = {
  initSocket,
  getIO,
  emitEmergencyAlertToDonors,
  emitDonorAcceptedToRequester,
  emitRequestStatusChange
};
