import { supabase } from "../config/supabase.js";

/* GET CONTACTS */

export const getContacts = async (
  req,
  res
) => {

  try {

    const {
      data,
      error,
    } = await supabase
      .from("contacts")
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

/* CREATE CONTACT */

export const createContact = async (
  req,
  res
) => {

  try {

    const {
      data,
      error,
    } = await supabase
      .from("contacts")
      .insert([req.body])
      .select()
      .single();

    if (error) {

      return res
        .status(400)
        .json(error.message);
    }

    res
      .status(201)
      .json(data);

  } catch (error) {

    res
      .status(500)
      .json(error.message);
  }
};

/* UPDATE CONTACT */

export const updateContact = async (
  req,
  res
) => {

  try {

    const {
      data,
      error,
    } = await supabase
      .from("contacts")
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

/* DELETE CONTACT */

export const deleteContact = async (
  req,
  res
) => {

  try {

    const { error } =
      await supabase
        .from("contacts")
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
        "Contact deleted",
    });

  } catch (error) {

    res
      .status(500)
      .json(error.message);
  }
};