const supabase = require("../config/supabase");
const { generateTrustScore } = require("../services/trustScore.service");

exports.uploadSubmission = async (req, res) => {
  try {
    const { requestId, verifierId, gps, checklist } = req.body;

    if (!requestId || !verifierId || !gps || !checklist) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // ✅ SAFE PARSING (ONLY ONCE)
    const parsedGps = typeof gps === "string" ? JSON.parse(gps) : gps;
    const parsedChecklist =
      typeof checklist === "string" ? JSON.parse(checklist) : checklist;

    let mediaUrls = [];

    // Upload media files to Supabase Storage
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const fileName = `${requestId}/${Date.now()}_${file.originalname}`;

        const { error } = await supabase.storage
          .from("verifications")
          .upload(fileName, file.buffer, {
            contentType: file.mimetype
          });

        if (error) {
          return res.status(500).json(error);
        }

        const { data } = supabase.storage
          .from("verifications")
          .getPublicUrl(fileName);

        mediaUrls.push(data.publicUrl);
      }
    }

    // Generate trust score
    const trustLevel = generateTrustScore({
      gps: parsedGps,
      checklist: parsedChecklist,
      mediaUrls
    });

    // Save submission record
    const { data, error } = await supabase
      .from("submissions")
      .insert({
        request_id: requestId,
        verifier_id: verifierId,
        gps: parsedGps,
        checklist: parsedChecklist,
        media_urls: mediaUrls,
        trust_level: trustLevel
      })
      .select()
      .single();

    if (error) {
      return res.status(500).json(error);
    }

    // Mark request as completed
    await supabase
      .from("requests")
      .update({ status: "COMPLETED" })
      .eq("id", requestId);

    return res.json({
      message: "Verification submitted successfully",
      trustLevel,
      mediaUrls,
      report: data
    });
  } catch (err) {
    console.error("UPLOAD ERROR:", err);
    return res
      .status(500)
      .json({ error: "Submission failed", details: err.message });
  }
};
