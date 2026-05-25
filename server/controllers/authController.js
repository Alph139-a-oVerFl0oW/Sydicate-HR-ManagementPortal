import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { supabase } from "../config/supabase.js";

/* REGISTER */

export const register = async (req, res) => {

  try {

    const {
      name,
      email,
      username,
      password,
    } = req.body;

    /* CHECK EXISTING USER */

    const { data: existingUser } =
      await supabase
        .from("users")
        .select("*")
        .or(
          `email.eq.${email},username.eq.${username}`
        );

    if (
      existingUser &&
      existingUser.length > 0
    ) {

      return res
        .status(400)
        .json(
          "Email or username already exists"
        );
    }

    /* HASH PASSWORD */

    const hashedPassword =
      await bcrypt.hash(password, 10);

    /* INSERT USER */

    const { data, error } =
      await supabase
        .from("users")
        .insert([
          {
            name,
            email,
            username,
            password: hashedPassword,
            role: "admin",
            status: "active",
          },
        ])
        .select()
        .single();

    if (error) {

      return res
        .status(500)
        .json(error.message);
    }

    /* REMOVE PASSWORD */

    const {
      password: _,
      ...safeUser
    } = data;

    res.status(201).json(safeUser);

  } catch (error) {

    console.log(error);

    res
      .status(500)
      .json(error.message);
  }
};

/* LOGIN */

export const login = async (req, res) => {

  try {

    const {
      username,
      password,
    } = req.body;

    const { data: user, error } =
      await supabase
        .from("users")
        .select("*")
        .eq("username", username)
        .single();

    if (error || !user) {

      return res
        .status(404)
        .json("User not found");
    }

    const match =
      await bcrypt.compare(
        password,
        user.password
      );

    if (!match) {

      return res
        .status(400)
        .json("Wrong password");
    }

    const token = jwt.sign(
      {
        id: user.id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d",
      }
    );

    const {
      password: _,
      ...safeUser
    } = user;

    res.json({
      token,
      user: safeUser,
    });

  } catch (error) {

    console.log(error);

    res
      .status(500)
      .json(error.message);
  }
};