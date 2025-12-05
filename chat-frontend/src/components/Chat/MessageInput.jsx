'use client';

import { useState, useEffect } from 'react';
import Button from '../ui/Button';
import { useSocket } from '@/context/SocketContext';

export default function MessageInput({ channelId, onMessageSent }) {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const { startTyping, stopTyping } = useSocket();

  useEffect(() => {
    let typingTimeout;

    if (message.length > 0 && !isTyping) {
      setIsTyping(true);
      startTyping(channelId);
    }

    if (message.length > 0) {
      clearTimeout(typingTimeout);
      typingTimeout = setTimeout(() => {
        setIsTyping(false);
        stopTyping(channelId);
      }, 1000);
    } else {
      setIsTyping(false);
      stopTyping(channelId);
    }

    return () => {
      clearTimeout(typingTimeout);
      if (isTyping) {
        stopTyping(channelId);
      }
    };
  }, [message, channelId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim()) {
      onMessageSent(message.trim());
      setMessage('');
      setIsTyping(false);
      stopTyping(channelId);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-gray-200 p-4 bg-white">
      <div className="flex gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          maxLength={2000}
        />
        <Button type="submit" disabled={!message.trim()}>
          Send
        </Button>
      </div>
      <div className="text-xs text-gray-500 mt-1">
        Press Enter to send, Shift+Enter for new line
      </div>
    </form>
  );
}