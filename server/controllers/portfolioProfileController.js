const PortfolioProfile = require("../models/PortfolioProfile");

const getPortfolioProfile = async (req, res) => {
  try {
    const profile = await PortfolioProfile.findOneAndUpdate(
      { key: "main" },
      { $setOnInsert: { key: "main" } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error("Failed to fetch portfolio profile:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch portfolio profile",
    });
  }
};

const isValidVideoSource = (source) => {
  if (!source) return true;
  if (/^\/(?!\/)[^\s]*$/.test(source)) return true;

  try {
    return new URL(source).protocol === "https:";
  } catch {
    return false;
  }
};

const updatePortfolioProfile = async (req, res) => {
  const { introduction, role, location, heroVideo } = req.body || {};

  if (
    typeof introduction !== "string" ||
    !introduction.trim() ||
    introduction.trim().length > 4000
  ) {
    return res.status(400).json({
      success: false,
      message: "Introduction is required and must be 4000 characters or fewer",
    });
  }

  if (typeof role !== "string" || !role.trim() || role.trim().length > 160) {
    return res.status(400).json({
      success: false,
      message: "Professional title is required and must be 160 characters or fewer",
    });
  }

  if (
    typeof location !== "string" ||
    !location.trim() ||
    location.trim().length > 160
  ) {
    return res.status(400).json({
      success: false,
      message: "Location is required and must be 160 characters or fewer",
    });
  }

  if (
    typeof heroVideo !== "string" ||
    heroVideo.trim().length > 2048 ||
    !isValidVideoSource(heroVideo.trim())
  ) {
    return res.status(400).json({
      success: false,
      message: "Hero video must be an HTTPS URL or a same-site absolute path",
    });
  }

  try {
    const profile = await PortfolioProfile.findOneAndUpdate(
      { key: "main" },
      {
        $set: {
          introduction: introduction.trim(),
          role: role.trim(),
          location: location.trim(),
          heroVideo: heroVideo.trim(),
        },
        $setOnInsert: { key: "main" },
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
        setDefaultsOnInsert: true,
      }
    );

    res.status(200).json({
      success: true,
      profile,
    });
  } catch (error) {
    console.error("Failed to update portfolio profile:", error);
    res.status(500).json({
      success: false,
      message: "Failed to update portfolio profile",
    });
  }
};

module.exports = { getPortfolioProfile, updatePortfolioProfile };
