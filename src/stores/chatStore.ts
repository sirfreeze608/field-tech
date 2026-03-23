import { create } from 'zustand';
import type { Chat, Message } from '../types';

interface ChatState {
  chats: Chat[];
  activeChat: Chat | null;
  messages: Record<string, Message[]>; // chatId -> messages
  isLoading: boolean;
  
  setChats: (chats: Chat[]) => void;
  addChat: (chat: Chat) => void;
  setActiveChat: (chat: Chat | null) => void;
  setMessages: (chatId: string, messages: Message[]) => void;
  addMessage: (chatId: string, message: Message) => void;
  updateLastMessage: (chatId: string, message: Message) => void;
  
  getChatById: (id: string) => Chat | undefined;
  getMessagesByChatId: (chatId: string) => Message[];
  getUnreadCount: (chatId: string, userId: string) => number;
}

export const useChatStore = create<ChatState>((set, get) => ({
  chats: [],
  activeChat: null,
  messages: {},
  isLoading: false,

  setChats: (chats) => set({ chats }),

  addChat: (chat) => {
    const { chats } = get();
    set({ chats: [...chats, chat] });
  },

  setActiveChat: (chat) => set({ activeChat: chat }),

  setMessages: (chatId, messages) => {
    const { messages: currentMessages } = get();
    set({
      messages: {
        ...currentMessages,
        [chatId]: messages,
      },
    });
  },

  addMessage: (chatId, message) => {
    const { messages: currentMessages } = get();
    const chatMessages = currentMessages[chatId] || [];
    set({
      messages: {
        ...currentMessages,
        [chatId]: [...chatMessages, message],
      },
    });
  },

  updateLastMessage: (chatId, message) => {
    const { chats } = get();
    const updatedChats = chats.map(chat =>
      chat.id === chatId ? { ...chat, lastMessage: message, updatedAt: message.timestamp } : chat
    );
    set({ chats: updatedChats });
  },

  getChatById: (id) => {
    const { chats } = get();
    return chats.find(chat => chat.id === id);
  },

  getMessagesByChatId: (chatId) => {
    const { messages } = get();
    return messages[chatId] || [];
  },

  getUnreadCount: (chatId, userId) => {
    const { messages } = get();
    const chatMessages = messages[chatId] || [];
    // This would need to track read status - simplified for now
    return 0;
  },
}));
