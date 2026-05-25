import api from "./api";

/* GET LEAVES */

export const getLeaves = async () => {

  const response =
    await api.get("/leaves");

  return response.data;
};

/* CREATE LEAVE */

export const createLeave = async (
  leaveData
) => {

  const response =
    await api.post(
      "/leaves",
      leaveData
    );

  return response.data;
};

/* UPDATE LEAVE */

export const updateLeave = async (
  id,
  leaveData
) => {

  const response =
    await api.put(
      `/leaves/${id}`,
      leaveData
    );

  return response.data;
};

/* DELETE LEAVE */

export const deleteLeave = async (
  id
) => {

  const response =
    await api.delete(
      `/leaves/${id}`
    );

  return response.data;
};