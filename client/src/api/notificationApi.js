import axios from "axios";

const API =
  "http://localhost:5001/api/notifications";

export const getNotifications = async () => {

  const res =
    await axios.get(API);

  return res.data;
};

export const createNotification = async (data) => {

  const res =
    await axios.post(API, data);

  return res.data;
};

export const updateNotification = async (
  id,
  data
) => {

  const res =
    await axios.put(
      `${API}/${id}`,
      data
    );

  return res.data;
};

export const deleteNotification = async (id) => {

  const res =
    await axios.delete(
      `${API}/${id}`
    );

  return res.data;
};