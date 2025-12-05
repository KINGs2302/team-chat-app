const express = require('express');
const router = express.Router();
const {
  getChannels,
  getChannel,
  createChannel,
  joinChannel,
  leaveChannel,
  getChannelMembers,
} = require('../controllers/channel.controller');
const { protect } = require('../middleware/auth.middleware');

router.use(protect);

router.route('/').get(getChannels).post(createChannel);

router.get('/:id', getChannel);
router.post('/:id/join', joinChannel);
router.post('/:id/leave', leaveChannel);
router.get('/:id/members', getChannelMembers);

module.exports = router;