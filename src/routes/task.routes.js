
const express = require("express");
const router = express.Router();
const { getNearbyTasks, acceptTask } = require("../controllers/task.controller");

router.get("/nearby", getNearbyTasks);
router.post("/accept/:id", acceptTask);

module.exports = router;
