'use client';

import { useState, useEffect } from 'react';
import ProtectedRoute from '@/components/ProtectedRoute';
import ChannelList from '@/components/Chat/ChannelList';
import ChatArea from '@/components/Chat/ChatArea';
import { channelAPI } from '@/lib/api';
import { useAuth } from '@/context/AuthContext';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

function ChatPageContent() {
  const [channels, setChannels] = useState([]);
  const [currentChannel, setCurrentChannel] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();

  useEffect(() => {
    loadChannels();
  }, []);

  const loadChannels = async () => {
    try {
      const response = await channelAPI.getAll();
      setChannels(response.data.data);
      
      // Auto-select first channel if user is a member
      const userChannels = response.data.data.filter(channel =>
        channel.members.some(member => member._id === user._id)
      );
      
      if (userChannels.length > 0 && !currentChannel) {
        setCurrentChannel(userChannels[0]);
      }
    } catch (error) {
      toast.error('Failed to load channels');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleChannelSelect = (channel) => {
    setCurrentChannel(channel);
  };

  const handleChannelCreated = (newChannel) => {
    setChannels([newChannel, ...channels]);
    setCurrentChannel(newChannel);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col">
      {/* Top Navigation Bar */}
      <div className="bg-gray-900 text-white p-4 flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold">Team Chat</h1>
          <p className="text-sm text-gray-400">Welcome, {user?.username}!</p>
        </div>
        <Button variant="danger" size="sm" onClick={logout}>
          Logout
        </Button>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex overflow-hidden">
        <ChannelList
          channels={channels}
          currentChannel={currentChannel}
          onChannelSelect={handleChannelSelect}
          onChannelCreated={handleChannelCreated}
        />
        <ChatArea channel={currentChannel} />
      </div>
    </div>
  );
}

export default function ChatPage() {
  return (
    <ProtectedRoute>
      <ChatPageContent />
    </ProtectedRoute>
  );
}