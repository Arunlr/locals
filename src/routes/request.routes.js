
const express = require("express");
const router = express.Router();
const { createRequest } = require("../controllers/request.controller");

router.post("/create", createRequest);

module.exports = router;
