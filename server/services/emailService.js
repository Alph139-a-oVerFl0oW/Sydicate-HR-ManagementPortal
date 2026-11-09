
import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000,
});

export const sendUserCredentials = async ({
  email,
  name,
  username,
  password,
}) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: "Your Premier Trade HRMS Account Credentials",

    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 25px;">

        <h2 style="color: #0b1535;">
          Welcome to Premier Trade Syndicate
        </h2>

        <p>Hello ${name},</p>

        <p>
          Your employee account has been successfully created.
          Here are your login credentials:
        </p>

        <div style="background: #f4f6fa; padding: 20px; border-radius: 8px;">

          <p>
            <strong>Username:</strong> ${username}
          </p>

          <p>
            <strong>Password:</strong> ${password}
          </p>

        </div>

        <p>
          <a
            href="https://premier-trade-hrms.vercel.app/login"
            style="display: inline-block; background: #0b1535; color: white; padding: 12px 22px; text-decoration: none; border-radius: 6px;"
          >
            Login to HRMS
          </a>
        </p>

        <p>
          Please change your password after your first login.
        </p>

        <p>
          Regards,<br />
          Premier Trade Syndicate
        </p>

      </div>
    `,
  };

  const info = await transporter.sendMail(mailOptions);

  console.log("EMAIL SENT SUCCESSFULLY:", info.messageId);

  return info;
};
