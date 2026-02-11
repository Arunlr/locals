exports.generateTrustScore = ({ gps, checklist, mediaUrls }) => {
  let score = 0;

  // GPS proof
  if (gps && gps.lat && gps.lng) {
    score += 40;
  }

  // Media proof
  if (mediaUrls && mediaUrls.length > 0) {
    score += 40;
  }

  // Checklist completeness
  if (checklist && Object.keys(checklist).length >= 3) {
    score += 20;
  }

  if (score >= 80) return "HIGH";
  if (score >= 50) return "MEDIUM";
  return "LOW";
};
