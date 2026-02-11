const supabase = require("../config/supabase");

/**
 * Get nearby tasks (PENDING requests)
 * For demo: returns all pending requests
 */
exports.getNearbyTasks = async (req, res) => {
  const { data, error } = await supabase
    .from("requests")
    .select("*")
    .eq("status", "PENDING");

  if (error) {
    return res.status(500).json(error);
  }

  res.json(data);
};

/**
 * Accept a task (becomes local verifier)
 */
exports.acceptTask = async (req, res) => {
  const { id } = req.params;
  const { verifierId } = req.body;

  if (!verifierId) {
    return res.status(400).json({ error: "verifierId required" });
  }

  const { data, error } = await supabase
    .from("requests")
    .update({
      status: "IN_PROGRESS"
    })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return res.status(500).json(error);
  }

  res.json(data);
};
