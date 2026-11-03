import { supabase } from "../config/supabase.js";

export const getTrackingRequests = async (req, res) => {
  const { data, error } = await supabase
    .from("visit_tracking_requests")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) return res.status(400).json(error.message);

  res.json(data);
};

export const createTrackingRequest = async (req, res) => {
  const { data, error } = await supabase
    .from("visit_tracking_requests")
    .insert([req.body])
    .select()
    .single();

  if (error) return res.status(400).json(error.message);

  res.status(201).json(data);
};

export const updateTrackingRequest = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("visit_tracking_requests")
    .update(req.body)
    .eq("id", id)
    .select()
    .single();

  if (error) return res.status(400).json(error.message);

  res.json(data);
};

export const getLiveLocations = async (req, res) => {
  const { data, error } = await supabase
    .from("visit_live_locations")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) return res.status(400).json(error.message);

  res.json(data);
};

export const updateLiveLocation = async (req, res) => {
  const {
    request_id,
    employee_id,
    latitude,
    longitude,
    address,
  } = req.body;

  const { data, error } = await supabase
    .from("visit_live_locations")
    .upsert(
      {
        request_id,
        employee_id,
        latitude,
        longitude,
        address,
        updated_at: new Date(),
      },
      { onConflict: "request_id" }
    )
    .select()
    .single();

  if (error) return res.status(400).json(error.message);

  res.json(data);
};

export const deleteLiveLocation = async (req, res) => {
  const { requestId } = req.params;

  const { error } = await supabase
    .from("visit_live_locations")
    .delete()
    .eq("request_id", requestId);

  if (error) return res.status(400).json(error.message);

  res.json({ message: "Live location removed" });
};