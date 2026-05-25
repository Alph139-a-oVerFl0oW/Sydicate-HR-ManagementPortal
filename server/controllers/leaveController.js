import { supabase } from "../config/supabase.js";

/* GET LEAVES */

export const getLeaves = async (req, res) => {

  try {

    const {
      role,
      id,
    } = req.user;

    let query = supabase
      .from("leave_requests")
      .select("*")
      .order("created_at", {
        ascending: false,
      });

    /* ADMIN SEES ALL */

    if (role !== "admin") {

      query = query.eq(
        "user_id",
        id
      );
    }

    const {
      data,
      error,
    } = await query;

    if (error) {

      return res
        .status(500)
        .json(error.message);
    }

    res.json(data);

  } catch (error) {

    console.log(error);

    res
      .status(500)
      .json(error.message);
  }
};
/* EMPLOYEE OWN REQUESTS */

export const getMyLeaveRequests = async (req, res) => {

    try {

      const {
        id,
      } = req.user;

      const {
        data,
        error,
      } = await supabase
        .from("leave_requests")
        .select("*")
        .eq("user_id", id)
        .order(
          "created_at",
          {
            ascending: false,
          }
        );

      if (error) {

        return res
          .status(500)
          .json(error.message);
      }

      res.json(data);

    } catch (error) {

      console.log(error);

      res
        .status(500)
        .json(error.message);
    }
};
/* CREATE LEAVE */

export const createLeave = async (req, res) => {

  try {

    const {
      role,
      id,
    } = req.user;

    /* ADMIN CANNOT CREATE */

    if (role === "admin") {

      return res
        .status(403)
        .json("Admin cannot create leave requests");
    }

    const {
      employee_id,
      employee_name,
      leave_type,
      start_date,
      end_date,
      reason,
    } = req.body;

    const {
      data,
      error,
    } = await supabase
      .from("leave_requests")
      .insert([
        {
          user_id: id,
          employee_id,
          employee_name,
          leave_type,
          start_date,
          end_date,
          reason,
          status: "Pending",
        },
      ])
      .select();

    if (error) {

      return res
        .status(500)
        .json(error.message);
    }

    res.status(201).json(data);

  } catch (error) {

    console.log(error);

    res
      .status(500)
      .json(error.message);
  }
};

/* UPDATE LEAVE */

export const updateLeave = async (req, res) => {

  try {

    const {
      role,
      id,
    } = req.user;

    const leaveId =
      req.params.id;

    const {
      data: existingLeave,
      error: findError,
    } = await supabase
      .from("leave_requests")
      .select("*")
      .eq("id", leaveId)
      .single();

    if (
      findError ||
      !existingLeave
    ) {

      return res
        .status(404)
        .json("Leave request not found");
    }

    /* EMPLOYEE RULES */

    if (role !== "admin") {

      if (
        existingLeave.user_id !== id
      ) {

        return res
          .status(403)
          .json("Unauthorized");
      }

      if (
        existingLeave.status !== "Pending"
      ) {

        return res
          .status(403)
          .json(
            "Cannot edit approved/rejected request"
          );
      }
    }

    /* ADMIN ONLY CHANGES STATUS */

    let updateData = {};

    if (role === "admin") {

      updateData = {
        status: req.body.status,
      };

    } else {

      updateData = {
        leave_type:
          req.body.leave_type,

        start_date:
          req.body.start_date,

        end_date:
          req.body.end_date,

        reason:
          req.body.reason,
      };
    }

    const {
      data,
      error,
    } = await supabase
      .from("leave_requests")
      .update(updateData)
      .eq("id", leaveId)
      .select();

    if (error) {

      return res
        .status(500)
        .json(error.message);
    }

    res.json(data);

  } catch (error) {

    console.log(error);

    res
      .status(500)
      .json(error.message);
  }
};

/* DELETE LEAVE */

export const deleteLeave = async (req, res) => {

  try {

    const {
      role,
      id,
    } = req.user;

    /* ADMIN CANNOT DELETE */

    if (role === "admin") {

      return res
        .status(403)
        .json(
          "Admin cannot delete leave requests"
        );
    }

    const leaveId =
      req.params.id;

    const {
      data: existingLeave,
      error: findError,
    } = await supabase
      .from("leave_requests")
      .select("*")
      .eq("id", leaveId)
      .single();

    if (
      findError ||
      !existingLeave
    ) {

      return res
        .status(404)
        .json("Leave request not found");
    }

    if (
      existingLeave.user_id !== id
    ) {

      return res
        .status(403)
        .json("Unauthorized");
    }

    if (
      existingLeave.status !== "Pending"
    ) {

      return res
        .status(403)
        .json(
          "Cannot delete approved/rejected request"
        );
    }

    const {
      error,
    } = await supabase
      .from("leave_requests")
      .delete()
      .eq("id", leaveId);

    if (error) {

      return res
        .status(500)
        .json(error.message);
    }

    res.json({
      message:
        "Leave request deleted",
    });

  } catch (error) {

    console.log(error);

    res
      .status(500)
      .json(error.message);
  }
};