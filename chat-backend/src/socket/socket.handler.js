const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');
const Channel = require('../models/Channel');

// Store online users
const onlineUsers = new Map();

const initializeSocket = (io) => {
  // Socket.io middleware for authentication
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;

      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);

      if (!user) {
        return next(new Error('User not found'));
      }

      socket.userId = user._id.toString();
      socket.username = user.username;
      next();
    } catch (error) {
      console.error('Socket auth error:', error);
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', async (socket) => {
    console.log(`User connected: ${socket.username} (${socket.userId})`);

    // Add user to online users
    onlineUsers.set(socket.userId, {
      socketId: socket.id,
      username: socket.username,
      userId: socket.userId,
    });

    // Update user status in database
    await User.findByIdAndUpdate(socket.userId, {
      isOnline: true,
      socketId: socket.id,
    });

    // Broadcast online users
    io.emit('online_users', Array.from(onlineUsers.values()));

    // Emit user online event
    io.emit('user_online', {
      userId: socket.userId,
      username: socket.username,
    });

    // Join channel room
    socket.on('join_channel', async (channelId) => {
      try {
        const channel = await Channel.findById(channelId);

        if (channel && channel.members.includes(socket.userId)) {
          socket.join(channelId);
          console.log(`${socket.username} joined channel: ${channelId}`);

          // Notify others in the channel
          socket.to(channelId).emit('user_joined_channel', {
            userId: socket.userId,
            username: socket.username,
            channelId,
          });
        }
      } catch (error) {
        console.error('Join channel error:', error);
      }
    });

    // Leave channel room
    socket.on('leave_channel', (channelId) => {
      socket.leave(channelId);
      console.log(`${socket.username} left channel: ${channelId}`);

      socket.to(channelId).emit('user_left_channel', {
        userId: socket.userId,
        username: socket.username,
        channelId,
      });
    });

    // Send message
    socket.on('send_message', async (data) => {
      try {
        const { channelId, content } = data;

        // Verify user is member of channel
        const channel = await Channel.findById(channelId);

        if (!channel || !channel.members.includes(socket.userId)) {
          socket.emit('error', { message: 'Not authorized' });
          return;
        }

        // Create message in database
        const message = await Message.create({
          sender: socket.userId,
          channel: channelId,
          content: content.trim(),
        });

        const populatedMessage = await Message.findById(message._id).populate(
          'sender',
          'username email isOnline'
        );

        // Emit to all users in the channel
        io.to(channelId).emit('new_message', populatedMessage);
      } catch (error) {
        console.error('Send message error:', error);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // Typing indicator - start
    socket.on('typing_start', (data) => {
      const { channelId } = data;
      socket.to(channelId).emit('typing_indicator', {
        userId: socket.userId,
        username: socket.username,
        channelId,
        isTyping: true,
      });
    });

    // Typing indicator - stop
    socket.on('typing_stop', (data) => {
      const { channelId } = data;
      socket.to(channelId).emit('typing_indicator', {
        userId: socket.userId,
        username: socket.username,
        channelId,
        isTyping: false,
      });
    });

    // Edit message
    socket.on('edit_message', async (data) => {
      try {
        const { messageId, content, channelId } = data;

        const message = await Message.findById(messageId);

        if (!message) {
          socket.emit('error', { message: 'Message not found' });
          return;
        }

        if (message.sender.toString() !== socket.userId) {
          socket.emit('error', { message: 'Not authorized' });
          return;
        }

        message.content = content.trim();
        message.edited = true;
        message.editedAt = Date.now();
        await message.save();

        const populatedMessage = await Message.findById(message._id).populate(
          'sender',
          'username email isOnline'
        );

        io.to(channelId).emit('message_edited', populatedMessage);
      } catch (error) {
        console.error('Edit message error:', error);
        socket.emit('error', { message: 'Failed to edit message' });
      }
    });

    // Delete message
    socket.on('delete_message', async (data) => {
      try {
        const { messageId, channelId } = data;

        const message = await Message.findById(messageId);

        if (!message) {
          socket.emit('error', { message: 'Message not found' });
          return;
        }

        if (message.sender.toString() !== socket.userId) {
          socket.emit('error', { message: 'Not authorized' });
          return;
        }

        await message.deleteOne();

        io.to(channelId).emit('message_deleted', { messageId, channelId });
      } catch (error) {
        console.error('Delete message error:', error);
        socket.emit('error', { message: 'Failed to delete message' });
      }
    });

    // Handle disconnect
    socket.on('disconnect', async () => {
      console.log(`User disconnected: ${socket.username} (${socket.userId})`);

      // Remove from online users
      onlineUsers.delete(socket.userId);

      // Update user status in database
      await User.findByIdAndUpdate(socket.userId, {
        isOnline: false,
        lastSeen: Date.now(),
        socketId: null,
      });

      // Broadcast updated online users
      io.emit('online_users', Array.from(onlineUsers.values()));

      // Emit user offline event
      io.emit('user_offline', {
        userId: socket.userId,
        username: socket.username,
      });
    });
  });

  return io;
};

module.exports = { initializeSocket };