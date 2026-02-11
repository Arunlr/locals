const express = require("express");
const router = express.Router();
const upload = require("../middleware/upload.middleware");
const { uploadSubmission } = require("../controllers/submission.controller");

router.post(
  "/upload",
  upload.array("media", 5),
  uploadSubmission
);

module.exports = router;
