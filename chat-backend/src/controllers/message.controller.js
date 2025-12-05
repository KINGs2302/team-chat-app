const Message = require('../models/Message');
const Channel = require('../models/Channel');

// @desc    Get messages for a channel with pagination
// @route   GET /api/messages/:channelId?page=1&limit=50
// @access  Private
const getMessages = async (req, res) => {
  try {
    const { channelId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const skip = (page - 1) * limit;

    // Check if channel exists
    const channel = await Channel.findById(channelId);

    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found',
      });
    }

    // Check if user is a member
    if (!channel.members.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this channel',
      });
    }

    // Get total count
    const total = await Message.countDocuments({ channel: channelId });

    // Get messages with pagination
    const messages = await Message.find({ channel: channelId })
      .populate('sender', 'username email isOnline')
      .sort({ createdAt: -1 })
      .limit(limit)
      .skip(skip);

    // Reverse to show oldest first
    messages.reverse();

    res.json({
      success: true,
      data: messages,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasMore: skip + messages.length < total,
      },
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Send a message
// @route   POST /api/messages/:channelId
// @access  Private
const sendMessage = async (req, res) => {
  try {
    const { channelId } = req.params;
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Message content is required',
      });
    }

    // Check if channel exists
    const channel = await Channel.findById(channelId);

    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found',
      });
    }

    // Check if user is a member
    if (!channel.members.includes(req.user._id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not a member of this channel',
      });
    }

    // Create message
    const message = await Message.create({
      sender: req.user._id,
      channel: channelId,
      content: content.trim(),
    });

    const populatedMessage = await Message.findById(message._id).populate(
      'sender',
      'username email isOnline'
    );

    res.status(201).json({
      success: true,
      data: populatedMessage,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Edit a message
// @route   PUT /api/messages/:messageId
// @access  Private
const editMessage = async (req, res) => {
  try {
    const { messageId } = req.params;
    const { content } = req.body;

    if (!content || content.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Message content is required',
      });
    }

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    // Check if user is the sender
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only edit your own messages',
      });
    }

    message.content = content.trim();
    message.edited = true;
    message.editedAt = Date.now();
    await message.save();

    const populatedMessage = await Message.findById(message._id).populate(
      'sender',
      'username email isOnline'
    );

    res.json({
      success: true,
      data: populatedMessage,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Delete a message
// @route   DELETE /api/messages/:messageId
// @access  Private
const deleteMessage = async (req, res) => {
  try {
    const { messageId } = req.params;

    const message = await Message.findById(messageId);

    if (!message) {
      return res.status(404).json({
        success: false,
        message: 'Message not found',
      });
    }

    // Check if user is the sender
    if (message.sender.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own messages',
      });
    }

    await message.deleteOne();

    res.json({
      success: true,
      message: 'Message deleted successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = {
  getMessages,
  sendMessage,
  editMessage,
  deleteMessage,
};