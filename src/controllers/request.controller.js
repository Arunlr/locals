const supabase = require("../config/supabase");

exports.createRequest = async (req, res) => {
  const { city, placeType, address, priorities, userId } = req.body;

  if (!city || !placeType || !address || !userId) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const { data, error } = await supabase
    .from("requests")
    .insert({
      user_id: userId,
      city,
      place_type: placeType,
      address,
      status: "PENDING"
    })
    .select()
    .single();

  if (error) {
    return res.status(500).json(error);
  }

  res.json(data);
};
