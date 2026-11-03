import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import http from "http";

import authRoutes from "./routes/authRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import salesRoutes from "./routes/salesRoutes.js";
import projectRoutes from "./routes/projectRoutes.js";
import attendanceRoutes from "./routes/attendanceRoutes.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import leaveRoutes from "./routes/leaveRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import officeNoticeRoutes from "./routes/officeNoticeRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import dailyTaskRoutes from "./routes/dailyTaskRoutes.js";
import officeSetupRoutes from "./routes/officeSetupRoutes.js";
import visitTrackingRoutes from "./routes/visitTrackingRoutes.js";
dotenv.config();

const app = express();

/* MIDDLEWARE */

app.use(cors());

app.use(express.json());

/* TEST ROUTE */

app.get("/", (req, res) => {

  res.send(
    "HRMS Backend Running"
  );
});

/* AUTH ROUTES */

app.use(
  "/api/auth",
  authRoutes
);

app.use(
  "/api/users",
  userRoutes
);
/* EMPLOYEE ROUTES */

app.use(
  "/api/employees",
  employeeRoutes
);

app.use(
  "/api/notifications",
  notificationRoutes
);

app.use(
  "/api/projects", 
  projectRoutes
);

/* Contact */
app.use("/api/contacts", 
  contactRoutes
);

app.use("/api/sales", salesRoutes);
app.use("/api/attendance", attendanceRoutes);
app.use(
  "/api/daily-tasks",
  dailyTaskRoutes
);
app.use("/api/leaves", leaveRoutes);
app.use("/api/office-notices",officeNoticeRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/office-setup", officeSetupRoutes);
app.use("/api/visit-tracking", visitTrackingRoutes);
/* SERVER */

const PORT =
  process.env.PORT || 5001;

const server =
  http.createServer(app);

server.listen(PORT, () => {

  console.log(
    `Server running on port ${PORT}`
  );
});