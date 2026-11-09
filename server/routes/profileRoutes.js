import express from "express";
import bcrypt from "bcrypt";
import { supabase }
from "../config/supabase.js";

const router = express.Router();

router.put("/update-profile", async (req, res) => {

  try {

    const {
      userId,
      fullName,
      email,
      newPassword,
      currentUsername,
      currentPassword,
    } = req.body;

    const { data: user, error } =
      await supabase
        .from("users")
        .select("*")
        .eq("id", userId)
        .single();

    if (error || !user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (
      currentUsername !== user.username
    ) {
      return res.status(401).json({
        message: "Incorrect username",
      });
    }

    const passwordMatch =
      await bcrypt.compare(
        currentPassword,
        user.password
      );

    if (!passwordMatch) {
      return res.status(401).json({
        message: "Incorrect password",
      });
    }

    let updatedPassword =
      user.password;

    if (newPassword) {

      updatedPassword =
        await bcrypt.hash(
          newPassword,
          10
        );
    }

    const { error: updateError } =
      await supabase
        .from("users")
        .update({
          name: fullName,
          email,
          password: updatedPassword,
        })
        .eq("id", userId);

    if (updateError) {
      console.error("SUPABASE PROFILE UPDATE ERROR:", updateError);

      return res.status(500).json({
        message: updateError.message,
      });
    }

    res.json({
      message:
        "Profile updated successfully",
    });

  } catch (error) {

    console.log(error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

export default router;