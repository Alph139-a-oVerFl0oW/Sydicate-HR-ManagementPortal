import { supabase } from "../config/supabase.js";

/* GET ALL EMPLOYEES */

export const getEmployees = async (
  req,
  res
) => {

  try {

    const {
      data,
      error,
    } = await supabase
      .from("employees")
      .select("*")
      .order(
        "created_at",
        { ascending: false }
      );

    if (error) {

      return res
        .status(400)
        .json(error.message);
    }

    res.json(data);

  } catch (error) {

    res
      .status(500)
      .json(error.message);
  }
};

/* GET SINGLE EMPLOYEE */

export const getEmployee = async (
  req,
  res
) => {

  try {

    const {
      data,
      error,
    } = await supabase
      .from("employees")
      .select("*")
      .eq(
        "id",
        req.params.id
      )
      .single();

    if (error) {

      return res
        .status(404)
        .json(error.message);
    }

    res.json(data);

  } catch (error) {

    res
      .status(500)
      .json(error.message);
  }
};

/* CREATE EMPLOYEE */

export const createEmployee = async (
  req,
  res
) => {

  try {

    console.log(req.body);

    const {
      data,
      error,
    } = await supabase
      .from("employees")
      .insert([req.body])
      .select()
      .single();

    if (error) {

      console.log(error);

      return res
        .status(400)
        .json(error.message);
    }

    res
      .status(201)
      .json(data);

  } catch (error) {

    console.log(error);

    res
      .status(500)
      .json(error.message);
  }
};

/* UPDATE EMPLOYEE */

export const updateEmployee = async (
  req,
  res
) => {

  try {

    const {
      data,
      error,
    } = await supabase
      .from("employees")
      .update(req.body)
      .eq(
        "id",
        req.params.id
      )
      .select()
      .single();

    if (error) {

      return res
        .status(400)
        .json(error.message);
    }

    res.json(data);

  } catch (error) {

    res
      .status(500)
      .json(error.message);
  }
};

/* DELETE EMPLOYEE */

export const deleteEmployee = async (
  req,
  res
) => {

  try {

    const { error } =
      await supabase
        .from("employees")
        .delete()
        .eq(
          "id",
          req.params.id
        );

    if (error) {

      return res
        .status(400)
        .json(error.message);
    }

    res.json({
      message:
        "Employee deleted",
    });

  } catch (error) {

    res
      .status(500)
      .json(error.message);
  }
};