import { supabase } from "../config/supabase.js";

/* GET ALL SALES */

export const getSales = async (
  req,
  res
) => {

  try {

    const {
      data,
      error,
    } = await supabase
      .from("sales")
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

/* CREATE SALE */

export const createSale = async (
  req,
  res
) => {

  try {

    const {
      data,
      error,
    } = await supabase
      .from("sales")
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

/* UPDATE SALE */

export const updateSale = async (
  req,
  res
) => {

  try {

    const {
      data,
      error,
    } = await supabase
      .from("sales")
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

/* DELETE SALE */

export const deleteSale = async (
  req,
  res
) => {

  try {

    const { error } =
      await supabase
        .from("sales")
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
      message: "Sale deleted",
    });

  } catch (error) {

    res
      .status(500)
      .json(error.message);
  }
};