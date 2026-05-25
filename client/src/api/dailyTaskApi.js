import api from "./api";

export const getDailyTasks = async () => {
  const response = await api.get(
    "/daily-tasks"
  );

  return response.data.tasks || [];
};

export const createDailyTask = async (
  taskData
) => {
  const response = await api.post(
    "/daily-tasks",
    taskData
  );

  return response.data.task;
};

export const updateDailyTask = async (
  id,
  updates
) => {
  const response = await api.put(
    `/daily-tasks/${id}`,
    updates
  );

  return response.data.task;
};

export const deleteDailyTask = async (
  id
) => {
  const response = await api.delete(
    `/daily-tasks/${id}`
  );

  return response.data;
};