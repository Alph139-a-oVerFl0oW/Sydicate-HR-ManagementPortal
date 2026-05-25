import axios from "axios";

const API = "http://localhost:5001/api/attendance";

export const getAttendance = async () => {

  const res = await axios.get(API);

  return res.data;
};

export const createAttendance = async (data) => {

  const res = await axios.post(API, data);

  return res.data;
};

export const updateAttendance = async (
  id,
  data
) => {

  const res = await axios.put(
    `${API}/${id}`,
    data
  );

  return res.data;
};

export const deleteAttendance = async (id) => {

  const res = await axios.delete(
    `${API}/${id}`
  );

  return res.data;
};