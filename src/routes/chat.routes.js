const express = require("express");
const router = express.Router();

router.post("/message", async (req, res) => {
  const { message } = req.body;

  if (!message) {
    return res.status(400).json({ error: "Message required" });
  }

  // Mock AI logic
  let reply = "I'm here to help!";

  if (message.toLowerCase().includes("verify")) {
    reply = "You can request live verification by going to the Request page.";
  } else if (message.toLowerCase().includes("safe")) {
    reply = "Safety is verified by locals with real photos and GPS proof.";
  } else if (message.toLowerCase().includes("earn")) {
    reply = "Locals earn credits after successful verification tasks.";
  }

  res.json({
    reply,
    timestamp: new Date(),
  });
});

module.exports = router;

