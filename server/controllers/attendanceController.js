import { supabase } from "../config/supabase.js";

export const getAttendance = async (req, res) => {

  const { data, error } = await supabase
    .from("attendance")
    .select("*")
    .order("attendance_date", {
      ascending: false,
    });

  if (error) {
    return res.status(500).json(error.message);
  }

  res.json(data);
};

export const createAttendance = async (req, res) => {

  const { data, error } = await supabase
    .from("attendance")
    .insert([req.body])
    .select();

  if (error) {
    return res.status(500).json(error.message);
  }

  res.json(data);
};

export const updateAttendance = async (req, res) => {

  const { id } = req.params;

  const { data, error } = await supabase
    .from("attendance")
    .update(req.body)
    .eq("id", id)
    .select();

  if (error) {
    return res.status(500).json(error.message);
  }

  res.json(data);
};

export const deleteAttendance = async (req, res) => {

  const { id } = req.params;

  const { error } = await supabase
    .from("attendance")
    .delete()
    .eq("id", id);

  if (error) {
    return res.status(500).json(error.message);
  }

  res.json({
    message: "Attendance deleted",
  });
};