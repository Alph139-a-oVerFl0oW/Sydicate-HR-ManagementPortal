

export const addNotification = ({
  title,
  message,
  type,
}) => {
  const existingNotifications =
    JSON.parse(
      localStorage.getItem("notifications")
    ) || [];

  const newNotification = {
    id: Date.now(),
    title,
    message,
    type,
    createdAt: new Date().toISOString(),
    read: false,
  };

  localStorage.setItem(
    "notifications",
    JSON.stringify([
      newNotification,
      ...existingNotifications,
    ])
  );
};