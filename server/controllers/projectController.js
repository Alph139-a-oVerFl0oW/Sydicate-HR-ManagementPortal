import { supabase } from "../config/supabase.js";

export const getProjects = async (req, res) => {

  const { data, error } = await supabase
    .from("projects")
    .select(`
        *,
        modified_by:users!projects_updated_by_user_id_fkey (
          id,
          name
        )
    `)
    .order("created_at", { ascending: false });

  if (error) {

    return res.status(500).json(error.message);
  }

  res.json(data);
};

export const createProject = async (req, res) => {

  const {
    tender_id,
    description,
    category,
    priority,
    status,
    start_date,
    end_date,
    budget,
    credit,
    security,
    currency,
    assigned,
    notes,
  } = req.body;

  const { data, error } = await supabase
    .from("projects")
    .insert([
      {
        tender_id,
        description,
        category,
        priority,
        status,
        start_date,
        end_date,
        budget,
        credit,
        security,
        currency,
        assigned,
        notes,
      },
    ])
    .select();

  if (error) {

    return res.status(500).json(error.message);
  }

  res.status(201).json(data[0]);
};

export const updateProject = async (req, res) => {

  const { id } = req.params;

  const { data, error } = await supabase
    .from("projects")
    .update(req.body)
    .eq("id", id)
    .select();

  if (error) {

    return res.status(500).json(error.message);
  }

  res.json(data[0]);
};

export const deleteProject = async (req, res) => {

  const { id } = req.params;

  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", id);

  if (error) {

    return res.status(500).json(error.message);
  }

  res.json({
    message: "Project deleted successfully",
  });
};