const supabase = require("../config/supabase");

/**
 * Get verification report for a request
 */
exports.getReport = async (req, res) => {
  const { id } = req.params;

  const { data, error } = await supabase
    .from("submissions")
    .select("*")
    .eq("request_id", id)
    .single();

  if (error) {
    return res.status(404).json({ error: "Report not found" });
  }

  res.json(data);
};
