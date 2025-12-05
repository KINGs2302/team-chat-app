'use client';

import { useState, useEffect } from 'react';
import MessageList from './MessageList';
import MessageInput from './MessageInput';
import OnlineUsers from './OnlineUsers';
import { messageAPI, channelAPI } from '@/lib/api';
import { useSocket } from '@/context/SocketContext';
import { useAuth } from '@/context/AuthContext';
import { SOCKET_EVENTS } from '@/utils/constants';
import toast from 'react-hot-toast';

export default function ChatArea({ channel }) {
  const [messages, setMessages] = useState([]);
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    hasMore: false,
  });
  const [typingUsers, setTypingUsers] = useState([]);

  const { socket, joinChannel, leaveChannel, sendMessage } = useSocket();
  const { user } = useAuth();

  useEffect(() => {
    if (channel) {
      loadMessages();
      loadMembers();
      joinChannel(channel._id);

      return () => {
        leaveChannel(channel._id);
      };
    }
  }, [channel]);

  useEffect(() => {
    if (!socket || !channel) return;

    const handleNewMessage = (message) => {
      if (message.channel === channel._id) {
        setMessages((prev) => [...prev, message]);
      }
    };

    const handleMessageEdited = (message) => {
      if (message.channel === channel._id) {
        setMessages((prev) =>
          prev.map((msg) => (msg._id === message._id ? message : msg))
        );
      }
    };

    const handleMessageDeleted = ({ messageId }) => {
      setMessages((prev) => prev.filter((msg) => msg._id !== messageId));
    };

    const handleTyping = ({ userId, username, isTyping }) => {
      if (userId !== user._id) {
        setTypingUsers((prev) => {
          if (isTyping) {
            return prev.includes(username) ? prev : [...prev, username];
          } else {
            return prev.filter((u) => u !== username);
          }
        });
      }
    };

    socket.on(SOCKET_EVENTS.NEW_MESSAGE, handleNewMessage);
    socket.on(SOCKET_EVENTS.MESSAGE_EDITED, handleMessageEdited);
    socket.on(SOCKET_EVENTS.MESSAGE_DELETED, handleMessageDeleted);
    socket.on(SOCKET_EVENTS.TYPING_INDICATOR, handleTyping);

    return () => {
      socket.off(SOCKET_EVENTS.NEW_MESSAGE, handleNewMessage);
      socket.off(SOCKET_EVENTS.MESSAGE_EDITED, handleMessageEdited);
      socket.off(SOCKET_EVENTS.MESSAGE_DELETED, handleMessageDeleted);
      socket.off(SOCKET_EVENTS.TYPING_INDICATOR, handleTyping);
    };
  }, [socket, channel, user]);

  const loadMessages = async (page = 1) => {
    if (!channel) return;

    setLoading(true);
    try {
      const response = await messageAPI.get(channel._id, { page, limit: 50 });
      const { data, pagination: paginationData } = response.data;

      if (page === 1) {
        setMessages(data);
      } else {
        setMessages((prev) => [...data, ...prev]);
      }

      setPagination({
        page: paginationData.page,
        hasMore: paginationData.hasMore,
      });
    } catch (error) {
      toast.error('Failed to load messages');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const loadMembers = async () => {
    if (!channel) return;

    try {
      const response = await channelAPI.getMembers(channel._id);
      setMembers(response.data.data);
    } catch (error) {
      console.error('Failed to load members:', error);
    }
  };

  const handleSendMessage = (content) => {
    sendMessage(channel._id, content);
  };

  const handleLoadMore = () => {
    loadMessages(pagination.page + 1);
  };

  if (!channel) {
    return (
      <div className="flex-1 flex items-center justify-center bg-gray-100">
        <div className="text-center text-gray-500">
          <p className="text-xl mb-2">Welcome to Chat!</p>
          <p>Select a channel to start messaging</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex">
      <div className="flex-1 flex flex-col">
        {/* Channel Header */}
        <div className="bg-white border-b border-gray-200 p-4">
          <h2 className="text-xl font-bold text-gray-900"># {channel.name}</h2>
          {channel.description && (
            <p className="text-sm text-gray-600 mt-1">{channel.description}</p>
          )}
        </div>

        {/* Messages */}
        <MessageList
          messages={messages}
          currentUser={user}
          onLoadMore={handleLoadMore}
          hasMore={pagination.hasMore}
          loading={loading}
        />

        {/* Typing Indicator */}
        {typingUsers.length > 0 && (
          <div className="px-4 py-2 text-sm text-gray-500 italic">
            {typingUsers.join(', ')} {typingUsers.length === 1 ? 'is' : 'are'} typing...
          </div>
        )}

        {/* Message Input */}
        <MessageInput channelId={channel._id} onMessageSent={handleSendMessage} />
      </div>

      {/* Online Users Sidebar */}
      <OnlineUsers channelMembers={members} />
    </div>
  );
}