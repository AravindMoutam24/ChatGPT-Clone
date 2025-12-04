import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export interface Thread {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
}

interface ThreadStore {
  threads: Thread[];
  activeThreadId: string | null;
  
  // Actions
  createThread: () => string;
  deleteThread: (threadId: string) => void;
  setActiveThread: (threadId: string) => void;
  addMessage: (threadId: string, message: Omit<Message, 'id' | 'timestamp'>) => void;
  updateMessage: (threadId: string, messageId: string, newContent: string) => void;
  updateThreadTitle: (threadId: string, title: string) => void;
  getActiveThread: () => Thread | null;
  getThread: (threadId: string) => Thread | null;
}

export const useThreadStore = create<ThreadStore>()(
  persist(
    (set, get) => ({
      threads: [],
      activeThreadId: null,

      createThread: () => {
        const newThread: Thread = {
          id: `thread_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          title: 'New Chat',
          messages: [],
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        set((state) => ({
          threads: [newThread, ...state.threads],
          activeThreadId: newThread.id,
        }));

        return newThread.id;
      },

      deleteThread: (threadId: string) => {
        set((state) => {
          const newThreads = state.threads.filter(t => t.id !== threadId);
          const newActiveThreadId = state.activeThreadId === threadId 
            ? (newThreads.length > 0 ? newThreads[0].id : null)
            : state.activeThreadId;

          return {
            threads: newThreads,
            activeThreadId: newActiveThreadId,
          };
        });
      },

      setActiveThread: (threadId: string) => {
        set({ activeThreadId: threadId });
      },

      addMessage: (threadId: string, message: Omit<Message, 'id' | 'timestamp'>) => {
        const newMessage: Message = {
          ...message,
          id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: Date.now(),
        };

        set((state) => ({
          threads: state.threads.map(thread =>
            thread.id === threadId
              ? {
                  ...thread,
                  messages: [...thread.messages, newMessage],
                  updatedAt: Date.now(),
                  // Auto-generate title from first user message
                  title: thread.messages.length === 0 && message.role === 'user'
                    ? (message.content.length > 40
                        ? message.content.substring(0, 37) + '...'
                        : message.content)
                    : thread.title
                }
              : thread
          ),
        }));
      },

      updateMessage: (threadId: string, messageId: string, newContent: string) => {
        set((state) => ({
          threads: state.threads.map(thread =>
            thread.id === threadId
              ? {
                  ...thread,
                  messages: thread.messages.map(msg =>
                    msg.id === messageId
                      ? { ...msg, content: newContent, timestamp: Date.now() }
                      : msg
                  ),
                  updatedAt: Date.now(),
                }
              : thread
          ),
        }));
      },

      updateThreadTitle: (threadId: string, title: string) => {
        set((state) => ({
          threads: state.threads.map(thread => 
            thread.id === threadId 
              ? { ...thread, title, updatedAt: Date.now() }
              : thread
          ),
        }));
      },

      getActiveThread: () => {
        const state = get();
        return state.threads.find(t => t.id === state.activeThreadId) || null;
      },

      getThread: (threadId: string) => {
        const state = get();
        return state.threads.find(t => t.id === threadId) || null;
      },
    }),
    {
      name: 'chatai-threads',
      version: 1,
    }
  )
);
