import { create } from "zustand";

export const useNotificationStore = create((set) => ({
  notifications: [
    { id: 1, title: "مرحباً بك في نظام UniAxis", read: false },
  ],
  unreadCount: 1,

  addNotification: (title) =>
    set((state) => {
      const updated = [{ id: Date.now(), title, read: false }, ...state.notifications];
      return {
        notifications: updated,
        unreadCount: updated.filter((n) => !n.read).length,
      };
    }),

  markAllAsRead: () =>
    set((state) => ({
      notifications: state.notifications.map((n) => ({ ...n, read: true })),
      unreadCount: 0,
    })),

  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
}));