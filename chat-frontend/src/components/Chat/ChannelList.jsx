'use client';

import { useState } from 'react';
import Button from '../ui/Button';
import Input from '../ui/Input';
import { channelAPI } from '@/lib/api';
import toast from 'react-hot-toast';

export default function ChannelList({ 
  channels, 
  currentChannel, 
  onChannelSelect, 
  onChannelCreated 
}) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [channelName, setChannelName] = useState('');
  const [channelDescription, setChannelDescription] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateChannel = async (e) => {
    e.preventDefault();
    if (!channelName.trim()) {
      toast.error('Channel name is required');
      return;
    }

    setLoading(true);
    try {
      const response = await channelAPI.create({
        name: channelName.trim(),
        description: channelDescription.trim(),
      });
      toast.success('Channel created successfully!');
      onChannelCreated(response.data.data);
      setChannelName('');
      setChannelDescription('');
      setShowCreateModal(false);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to create channel');
    } finally {
      setLoading(false);
    }
  };

  const handleJoinChannel = async (channelId) => {
    try {
      await channelAPI.join(channelId);
      toast.success('Joined channel successfully!');
      window.location.reload(); // Refresh to update channels
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to join channel');
    }
  };

  return (
    <div className="w-64 bg-gray-800 text-white flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <h2 className="text-xl font-bold">Channels</h2>
        <Button
          variant="primary"
          size="sm"
          className="w-full mt-3"
          onClick={() => setShowCreateModal(true)}
        >
          + Create Channel
        </Button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {channels.map((channel) => {
          const isMember = channel.members.some(
            (member) => member._id === JSON.parse(localStorage.getItem('user') || '{}')._id
          );

          return (
            <div
              key={channel._id}
              className={`p-3 cursor-pointer hover:bg-gray-700 border-b border-gray-700 ${
                currentChannel?._id === channel._id ? 'bg-gray-700' : ''
              }`}
            >
              <div onClick={() => isMember && onChannelSelect(channel)}>
                <div className="flex items-center justify-between">
                  <span className="font-medium"># {channel.name}</span>
                  {channel.isPrivate && (
                    <span className="text-xs bg-gray-600 px-2 py-1 rounded">Private</span>
                  )}
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-400">
                    {channel.members.length} members
                  </span>
                  {!isMember && (
                    <Button
                      size="sm"
                      variant="secondary"
                      className="text-xs"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleJoinChannel(channel._id);
                      }}
                    >
                      Join
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96 text-gray-900">
            <h3 className="text-xl font-bold mb-4">Create New Channel</h3>
            <form onSubmit={handleCreateChannel}>
              <Input
                label="Channel Name"
                value={channelName}
                onChange={(e) => setChannelName(e.target.value)}
                placeholder="e.g., general, random"
                required
              />
              <div className="mt-4">
                <Input
                  label="Description (Optional)"
                  value={channelDescription}
                  onChange={(e) => setChannelDescription(e.target.value)}
                  placeholder="What's this channel about?"
                />
              </div>
              <div className="flex gap-2 mt-6">
                <Button
                  type="button"
                  variant="secondary"
                  className="flex-1"
                  onClick={() => setShowCreateModal(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  className="flex-1"
                  disabled={loading}
                >
                  {loading ? 'Creating...' : 'Create'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}