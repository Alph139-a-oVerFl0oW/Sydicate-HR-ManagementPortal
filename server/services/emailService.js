import nodemailer from "nodemailer";

const transporter =
  nodemailer.createTransport({

    service: "gmail",

    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

export const sendUserCredentials =
  async ({
    email,
    name,
    username,
    password,
  }) => {

    try {

      await transporter.sendMail({

        from: process.env.EMAIL_USER,

        to: email,

        subject:
          "Your HRMS Account Credentials",

        html: `
          <h2>Welcome to Premier Trade HRMS</h2>

          <p>Hello ${name},</p>

          <p>Your employee account has been created.</p>

          <p>
            <strong>Username:</strong>
            ${username}
          </p>

          <p>
            <strong>Password:</strong>
            ${password}
          </p>

          <p>
            Login URL:
            http://localhost:5173/login
          </p>

          <br />

          <p>
            Please change your password after login.
          </p>
        `,
      });

      console.log(
        "EMAIL SENT SUCCESSFULLY"
      );

    } catch (error) {

      console.log(
        "EMAIL ERROR:",
        error
      );
    }
  };