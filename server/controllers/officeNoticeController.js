import { supabase }
from "../config/supabase.js";

/* GET NOTICES */

export const getOfficeNotices =
async (req, res) => {

  try {

    const {
      role,
      id,
    } = req.user;

    /* ADMIN SEES ALL */

    if (role === "admin") {

      const {
        data,
        error,
      } = await supabase
        .from("office_notices")
        .select(`
            *,
            office_notice_recipients (
                user_id,
                users (
                id,
                name
                )
            )
        `)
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

      return res.json(data);
    }

    /* EMPLOYEE */

    const {
      data: recipientRows,
      error: recipientError,
    } = await supabase
      .from(
        "office_notice_recipients"
      )
      .select("notice_id")
      .eq(
        "user_id",
        id
      );

    if (recipientError) {

      return res
        .status(500)
        .json(
          recipientError.message
        );
    }

    const noticeIds =
      recipientRows.map(
        (item) =>
          item.notice_id
      );

    if (
      noticeIds.length === 0
    ) {

      return res.json([]);
    }

    const {
      data,
      error,
    } = await supabase
      .from("office_notices")
      .select(`
            *,
            office_notice_recipients (
                user_id,
                users (
                id,
                name
                )
            )
       `)
      .in("id", noticeIds)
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

/* CREATE NOTICE */

export const createOfficeNotice =
async (req, res) => {

  try {

    const {
      role,
      id,
      name,
    } = req.user;

    if (
      role !== "admin"
    ) {

      return res
        .status(403)
        .json(
          "Admin only"
        );
    }

    const {
      title,
      content,
      category,
      recipient_id,
      published_by,
    } = req.body;

    const {
      data: noticeData,
      error: noticeError,
    } = await supabase
      .from("office_notices")
      .insert([
        {
          title,
          content,
          category,
          published_by:
            published_by || name,

          user_id: id,
        },
      ])
      .select()
      .single();

    if (noticeError) {

      return res
        .status(500)
        .json(
          noticeError.message
        );
    }

    /* ALL EMPLOYEES */

    if (
      recipient_id === "all"
    ) {

      const {
        data: users,
        error: userError,
      } = await supabase
        .from("users")
        .select("id")
        .neq(
          "role",
          "admin"
        );

      if (userError) {

        return res
          .status(500)
          .json(
            userError.message
          );
      }

      const recipientRows =
        users.map((user) => ({
          notice_id:
            noticeData.id,

            user_id:user.id,
        }));

      await supabase
        .from(
          "office_notice_recipients"
        )
        .insert(
          recipientRows
        );

    } else {

      await supabase
        .from(
          "office_notice_recipients"
        )
        .insert([
          {
            notice_id:
              noticeData.id,

              user_id:
               recipient_id,
          },
        ]);
    }

    res
      .status(201)
      .json(noticeData);

  } catch (error) {

    console.log(error);

    res
      .status(500)
      .json(error.message);
  }
};

/* UPDATE NOTICE */

export const updateOfficeNotice =
async (req, res) => {

  try {

    const {
      role,
    } = req.user;

    if (
      role !== "admin"
    ) {

      return res
        .status(403)
        .json(
          "Admin only"
        );
    }

    const noticeId =
      req.params.id;

    const {
      title,
      content,
      category,
      is_pinned,
    } = req.body;

    const {
      data,
      error,
    } = await supabase
      .from("office_notices")
      .update({
        title,
        content,
        category,
        is_pinned,
      })
      .eq("id", noticeId)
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

/* DELETE NOTICE */

export const deleteOfficeNotice =
async (req, res) => {

  try {

    const {
      role,
    } = req.user;

    if (
      role !== "admin"
    ) {

      return res
        .status(403)
        .json(
          "Admin only"
        );
    }

    const noticeId =
      req.params.id;

    await supabase
      .from(
        "office_notice_recipients"
      )
      .delete()
      .eq(
        "notice_id",
        noticeId
      );

    const {
      error,
    } = await supabase
      .from("office_notices")
      .delete()
      .eq("id", noticeId);

    if (error) {

      return res
        .status(500)
        .json(error.message);
    }

    res.json({
      message:
        "Notice deleted",
    });

  } catch (error) {

    console.log(error);

    res
      .status(500)
      .json(error.message);
  }
};