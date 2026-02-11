
const express = require("express");
const router = express.Router();
const { getReport } = require("../controllers/report.controller");

router.get("/:id", getReport);

module.exports = router;
