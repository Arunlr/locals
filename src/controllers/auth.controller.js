const supabase = require("../config/supabase");

exports.login = async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({ error: "Email is required" });
  }

  // Check if user exists
  const { data: existingUser, error: fetchError } = await supabase
    .from("users")
    .select("*")
    .eq("email", email)
    .single();

  if (fetchError && fetchError.code !== "PGRST116") {
    return res.status(500).json(fetchError);
  }

  // If user doesn't exist, create one
  if (!existingUser) {
    const { data: newUser, error: insertError } = await supabase
      .from("users")
      .insert({ email })
      .select()
      .single();

    if (insertError) {
      return res.status(500).json(insertError);
    }

    return res.json({
      token: "mock-token-" + newUser.id,
      user: newUser,
    });
  }

  // Existing user
  return res.json({
    token: "mock-token-" + existingUser.id,
    user: existingUser,
  });
};
