import { supabase } from "../config/supabase.js";
import bcrypt from "bcryptjs";
import {
  sendUserCredentials,
} from "../services/emailService.js";
/* GET USERS */

export const getUsers = async (
  req,
  res
) => {

  try {

    const {
      data,
      error,
    } = await supabase
      .from("users")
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

/* CREATE USER */

/* CREATE USER */

export const createUser = async (
  req,
  res
) => {

  try {

    const {
      name,
      email,
      username,
      password,
      role,
      employee_id,
    } = req.body;

    /* HASH PASSWORD */

    const hashedPassword =
      await bcrypt.hash(
        password,
        10
      );

    /* INSERT USER */

    const {
      data,
      error,
    } = await supabase

      .from("users")

     .insert([
     {
        name,
        email,
        username,

        password:
        hashedPassword,

        role:
        role || "employee",

        employee_id:
        employee_id || null,
     },
     ])

      .select()

      .single();

    if (error) {

      return res
        .status(400)
        .json(error.message);
    }

    /* SEND EMAIL */

  /* SEND EMAIL WITHOUT BLOCKING USER CREATION */

  sendUserCredentials({
    email,
    name,
    username,
    password,
  })
    .then(() => {
      console.log("CREDENTIAL EMAIL SENT:", email);
    })
    .catch((emailError) => {
      console.error("CREDENTIAL EMAIL FAILED:", emailError);
    });

  /* RETURN SUCCESS IMMEDIATELY */

  return res.status(201).json({
    message: "User created successfully",
    user: data,
  });

  } catch (error) {

    console.log(error);

    res
      .status(500)
      .json(error.message);
  }
};

/* UPDATE USER */

export const updateUser = async (
  req,
  res
) => {

  try {

    const {
      name,
      email,
      employee_id,
    } = req.body;

    const { id } =
      req.params;

    const {
      data,
      error,
    } = await supabase

      .from("users")

      .update({
        name,
        email,

        employee_id:
          employee_id || null,
      })

      .eq("id", id)

      .select()

      .single();

    if (error) {

      return res
        .status(400)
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
/* DELETE USER */

export const deleteUser = async (
  req,
  res
) => {

  try {

    const { error } =
      await supabase
        .from("users")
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
        "User deleted",
    });

  } catch (error) {

    res
      .status(500)
      .json(error.message);
  }
};