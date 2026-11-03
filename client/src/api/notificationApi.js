import api from "./api";

export const getNotifications = async () => {
  const res = await api.get("/notifications");
  return res.data;
};

export const createNotification = async (data) => {
  const res = await api.post("/notifications", data);
  return res.data;
};

export const updateNotification = async (id, data) => {
  const res = await api.put(`/notifications/${id}`, data);
  return res.data;
};

export const deleteNotification = async (id) => {
  const res = await api.delete(`/notifications/${id}`);
  return res.data;
};