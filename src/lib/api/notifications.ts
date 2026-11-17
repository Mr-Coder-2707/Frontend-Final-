import { get, post } from "./client";
import type { Notification } from "./types";

export const notificationsApi = {
  list: () => get<{ notifications: Notification[]; unread: number }>("/notifications"),
  markAllRead: () => post<{ ok: true }>("/notifications/read-all"),
};
