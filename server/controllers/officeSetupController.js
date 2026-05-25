import { supabase } from "../config/supabase.js";

export const getOfficeSetup = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("office_setup")
      .select("*")
      .order("created_at", { ascending: true })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.log("OFFICE SETUP GET ERROR:", error);

      return res.status(400).json({
        message: error.message,
      });
    }

    res.json(data);
  } catch (error) {
    console.log("OFFICE SETUP GET SERVER ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};

export const updateOfficeSetup = async (req, res) => {
  try {
    const {
        id,
        company_name,
        office_start_time,
        office_end_time,
        app_timezone,
        half_day_hours,
        late_after_minutes,
        office_location,
        working_days,
    } = req.body;

    const setupData = {
     company_name,
     office_start_time,
     office_end_time,
     app_timezone,
     half_day_hours,
     late_after_minutes,
     office_location,
     working_days,
     updated_at: new Date(),
    };

    let query;

    if (id) {
      query = supabase
        .from("office_setup")
        .update(setupData)
        .eq("id", id)
        .select()
        .single();
    } else {
      query = supabase
        .from("office_setup")
        .insert([setupData])
        .select()
        .single();
    }

    const { data, error } = await query;

    if (error) {
      console.log("OFFICE SETUP SAVE ERROR:", error);

      return res.status(400).json({
        message: error.message,
      });
    }

    res.json(data);
  } catch (error) {
    console.log("OFFICE SETUP SAVE SERVER ERROR:", error);

    res.status(500).json({
      message: error.message,
    });
  }
};