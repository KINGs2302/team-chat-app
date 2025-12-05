const Channel = require('../models/Channel');

// @desc    Get all channels
// @route   GET /api/channels
// @access  Private
const getChannels = async (req, res) => {
  try {
    const channels = await Channel.find()
      .populate('createdBy', 'username email')
      .populate('members', 'username email isOnline')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: channels.length,
      data: channels,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Get single channel
// @route   GET /api/channels/:id
// @access  Private
const getChannel = async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id)
      .populate('createdBy', 'username email')
      .populate('members', 'username email isOnline');

    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found',
      });
    }

    res.json({
      success: true,
      data: channel,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Create new channel
// @route   POST /api/channels
// @access  Private
const createChannel = async (req, res) => {
  try {
    const { name, description, isPrivate } = req.body;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Channel name is required',
      });
    }

    // Check if channel exists
    const channelExists = await Channel.findOne({ name });

    if (channelExists) {
      return res.status(400).json({
        success: false,
        message: 'Channel with this name already exists',
      });
    }

    // Create channel and add creator as member
    const channel = await Channel.create({
      name,
      description: description || '',
      isPrivate: isPrivate || false,
      createdBy: req.user._id,
      members: [req.user._id],
    });

    const populatedChannel = await Channel.findById(channel._id)
      .populate('createdBy', 'username email')
      .populate('members', 'username email isOnline');

    res.status(201).json({
      success: true,
      data: populatedChannel,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: error.message || 'Server error',
    });
  }
};

// @desc    Join channel
// @route   POST /api/channels/:id/join
// @access  Private
const joinChannel = async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id);

    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found',
      });
    }

    // Check if already a member
    if (channel.members.includes(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You are already a member of this channel',
      });
    }

    // Add user to members
    channel.members.push(req.user._id);
    await channel.save();

    const updatedChannel = await Channel.findById(channel._id)
      .populate('createdBy', 'username email')
      .populate('members', 'username email isOnline');

    res.json({
      success: true,
      data: updatedChannel,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Leave channel
// @route   POST /api/channels/:id/leave
// @access  Private
const leaveChannel = async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id);

    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found',
      });
    }

    // Check if user is a member
    if (!channel.members.includes(req.user._id)) {
      return res.status(400).json({
        success: false,
        message: 'You are not a member of this channel',
      });
    }

    // Remove user from members
    channel.members = channel.members.filter(
      (memberId) => memberId.toString() !== req.user._id.toString()
    );
    await channel.save();

    res.json({
      success: true,
      message: 'Left channel successfully',
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Get channel members
// @route   GET /api/channels/:id/members
// @access  Private
const getChannelMembers = async (req, res) => {
  try {
    const channel = await Channel.findById(req.params.id).populate(
      'members',
      'username email isOnline lastSeen'
    );

    if (!channel) {
      return res.status(404).json({
        success: false,
        message: 'Channel not found',
      });
    }

    res.json({
      success: true,
      data: channel.members,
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
  getChannels,
  getChannel,
  createChannel,
  joinChannel,
  leaveChannel,
  getChannelMembers,
};