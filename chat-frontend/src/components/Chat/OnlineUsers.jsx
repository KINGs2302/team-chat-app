'use client';

import { useSocket } from '@/context/SocketContext';
import { useAuth } from '@/context/AuthContext';

export default function OnlineUsers({ channelMembers = [] }) {
  const { onlineUsers } = useSocket();
  const { user: currentUser } = useAuth();

  const onlineUserIds = new Set(onlineUsers.map(u => u.userId));

  const membersWithStatus = channelMembers.map(member => ({
    ...member,
    isOnline: onlineUserIds.has(member._id),
  }));

  const sortedMembers = membersWithStatus.sort((a, b) => {
    if (a.isOnline && !b.isOnline) return -1;
    if (!a.isOnline && b.isOnline) return 1;
    return a.username.localeCompare(b.username);
  });

  return (
    <div className="w-64 bg-gray-50 border-l border-gray-200 p-4 overflow-y-auto">
      <h3 className="font-semibold text-gray-900 mb-4">
        Members ({channelMembers.length})
      </h3>
      
      <div className="space-y-1">
        {sortedMembers.map((member) => (
          <div
            key={member._id}
            className="flex items-center gap-3 p-2 rounded hover:bg-gray-100"
          >
            <div className="relative">
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                {member.username.charAt(0).toUpperCase()}
              </div>
              <div
                className={`absolute bottom-0 right-0 w-3 h-3 border-2 border-white rounded-full ${
                  member.isOnline ? 'bg-green-500' : 'bg-gray-400'
                }`}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {member.username}
                {member._id === currentUser?._id && (
                  <span className="text-gray-500 ml-1">(you)</span>
                )}
              </p>
              <p className="text-xs text-gray-500">
                {member.isOnline ? 'Online' : 'Offline'}
              </p>
            </div>
          </div>
        ))}
      </div>

      {channelMembers.length === 0 && (
        <p className="text-sm text-gray-500 text-center mt-4">
          No members in this channel
        </p>
      )}
    </div>
  );
}