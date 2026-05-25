import { supabase } from "../config/supabase.js";

export const getDailyTasks = async (
  req,
  res
) => {

  try {

    const { data, error } =
      await supabase
        .from("daily_tasks")
        .select(`
            *,
            users (
                id,
                name
            )
        `)
        .order("created_at", {
          ascending: false,
        });

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(200).json({
      success: true,
      tasks: data,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

export const createDailyTask = async (
  req,
  res
) => {

  try {

    const {
      employee_id,
      added_by_user_id,
      title,
      description,
      category,
      status,
      task_date,
      start_time,
      end_time,
      duration_minutes,
    } = req.body;

    const { data, error } =
      await supabase
        .from("daily_tasks")
        .insert([
          {
            employee_id,

            added_by_user_id:
              added_by_user_id || null,

            title,

            description:
              description || null,

            category:
              category || null,

            status:
              status || "Pending",

            task_date,

            start_time:
              start_time || null,

            end_time:
              end_time || null,

            duration_minutes:
              duration_minutes || 0,
          },
        ])
        .select()
        .single();

    if (error) {

      console.log(
        "CREATE DAILY TASK ERROR:",
        error
      );

      return res
        .status(400)
        .json({
          success: false,
          message: error.message,
        });
    }

    res
      .status(201)
      .json({
        success: true,
        task: data,
      });

  } catch (error) {

    console.log(
      "CREATE DAILY TASK SERVER ERROR:",
      error
    );

    res
      .status(500)
      .json({
        success: false,
        message: error.message,
      });
  }
};

export const updateDailyTask = async (
  req,
  res
) => {

  try {

    const { id } = req.params;

    const { data, error } =
      await supabase
        .from("daily_tasks")
        .update(req.body)
        .eq("id", id)
        .select()
        .single();

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(200).json({
      success: true,
      task: data,
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};

export const deleteDailyTask = async (
  req,
  res
) => {

  try {

    const { id } = req.params;

    const { error } =
      await supabase
        .from("daily_tasks")
        .delete()
        .eq("id", id);

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    res.status(200).json({
      success: true,
      message: "Task deleted successfully",
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message,
    });

  }
};