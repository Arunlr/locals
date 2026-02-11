require("dotenv").config();

const express = require("express");
const cors = require("cors");

const app = express(); // ✅ create app FIRST

// ✅ CORS – allow frontend on BOTH ports
app.use(
  cors({
    origin: ["http://localhost:3000", "http://localhost:5173"],
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// ✅ Body parser
app.use(express.json());

// ✅ Routes
const authRoutes = require("./routes/auth.routes");
const requestRoutes = require("./routes/request.routes");
const taskRoutes = require("./routes/task.routes");
const reportRoutes = require("./routes/report.routes");
const submissionRoutes = require("./routes/submission.routes");

app.use("/auth", authRoutes);
app.use("/request", requestRoutes);
app.use("/tasks", taskRoutes);
app.use("/report", reportRoutes);
app.use("/submission", submissionRoutes);

// ✅ Health check
app.get("/", (req, res) => {
  res.status(200).send("LOCALS backend running");
});

// ✅ Start server
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`LOCALS backend running on port ${PORT}`);
});
