import { supabase } from "../config/supabase.js";

export const getNotifications = async (req, res) => {

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .order("created_at", {
      ascending: false,
    });

  if (error) {

    return res
      .status(500)
      .json(error.message);
  }

  res.json(data);
};

export const createNotification = async (req, res) => {

  const { data, error } = await supabase
    .from("notifications")
    .insert([req.body])
    .select();

  if (error) {

    return res
      .status(500)
      .json(error.message);
  }

  res.json(data);
};

export const updateNotification = async (req, res) => {

  const { id } = req.params;

  const { data, error } = await supabase
    .from("notifications")
    .update(req.body)
    .eq("id", id)
    .select();

  if (error) {

    return res
      .status(500)
      .json(error.message);
  }

  res.json(data);
};

export const deleteNotification = async (req, res) => {

  const { id } = req.params;

  const { error } = await supabase
    .from("notifications")
    .delete()
    .eq("id", id);

  if (error) {

    return res
      .status(500)
      .json(error.message);
  }

  res.json({
    message: "Notification deleted",
  });
};