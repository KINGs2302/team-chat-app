export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';
export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:5000';

export const API_ENDPOINTS = {
  AUTH: {
    SIGNUP: '/api/auth/signup',
    LOGIN: '/api/auth/login',
    ME: '/api/auth/me',
    LOGOUT: '/api/auth/logout',
  },
  CHANNELS: {
    GET_ALL: '/api/channels',
    GET_ONE: (id) => `/api/channels/${id}`,
    CREATE: '/api/channels',
    JOIN: (id) => `/api/channels/${id}/join`,
    LEAVE: (id) => `/api/channels/${id}/leave`,
    MEMBERS: (id) => `/api/channels/${id}/members`,
  },
  MESSAGES: {
    GET: (channelId) => `/api/messages/${channelId}`,
    SEND: (channelId) => `/api/messages/${channelId}`,
    EDIT: (messageId) => `/api/messages/${messageId}`,
    DELETE: (messageId) => `/api/messages/${messageId}`,
  },
};

export const SOCKET_EVENTS = {
  // Client to Server
  JOIN_CHANNEL: 'join_channel',
  LEAVE_CHANNEL: 'leave_channel',
  SEND_MESSAGE: 'send_message',
  TYPING_START: 'typing_start',
  TYPING_STOP: 'typing_stop',
  EDIT_MESSAGE: 'edit_message',
  DELETE_MESSAGE: 'delete_message',
  
  // Server to Client
  NEW_MESSAGE: 'new_message',
  MESSAGE_EDITED: 'message_edited',
  MESSAGE_DELETED: 'message_deleted',
  ONLINE_USERS: 'online_users',
  USER_ONLINE: 'user_online',
  USER_OFFLINE: 'user_offline',
  TYPING_INDICATOR: 'typing_indicator',
  USER_JOINED_CHANNEL: 'user_joined_channel',
  USER_LEFT_CHANNEL: 'user_left_channel',
  ERROR: 'error',
};