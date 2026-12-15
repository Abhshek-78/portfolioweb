const Education = require("../models/Education");

const validateEducation = ({ institutionName, degree, startYear, endYear }) => {
  if (!institutionName?.trim() || !degree?.trim()) {
    return "Institution name and degree are required";
  }

  if (!Number.isInteger(Number(startYear)) || Number(startYear) < 1900) {
    return "Start year must be a valid year";
  }

  if (
    endYear !== "Present" &&
    (!Number.isInteger(Number(endYear)) || Number(endYear) < Number(startYear))
  ) {
    return "End year must be a valid year equal to or later than the start year, or Present";
  }

  return null;
};

const getEducation = async (req, res) => {
  try {
    const education = await Education.find().sort({ startYear: -1, createdAt: -1 });
    res.status(200).json({ success: true, education });
  } catch (error) {
    console.error("Failed to fetch education:", error);
    res.status(500).json({ success: false, message: "Failed to fetch education" });
  }
};

const createEducation = async (req, res) => {
  const validationError = validateEducation(req.body || {});
  if (validationError) {
    return res.status(400).json({ success: false, message: validationError });
  }

  try {
    const education = await Education.create(req.body);
    res.status(201).json({ success: true, education });
  } catch (error) {
    console.error("Failed to create education:", error);
    res.status(400).json({ success: false, message: "Failed to create education" });
  }
};

const updateEducation = async (req, res) => {
  const validationError = validateEducation(req.body || {});
  if (validationError) {
    return res.status(400).json({ success: false, message: validationError });
  }

  try {
    const education = await Education.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!education) {
      return res.status(404).json({ success: false, message: "Education not found" });
    }

    res.status(200).json({ success: true, education });
  } catch (error) {
    console.error("Failed to update education:", error);
    res.status(400).json({ success: false, message: "Failed to update education" });
  }
};

const deleteEducation = async (req, res) => {
  try {
    const education = await Education.findByIdAndDelete(req.params.id);
    if (!education) {
      return res.status(404).json({ success: false, message: "Education not found" });
    }

    res.status(200).json({ success: true, message: "Education deleted successfully" });
  } catch (error) {
    console.error("Failed to delete education:", error);
    res.status(500).json({ success: false, message: "Failed to delete education" });
  }
};

module.exports = { getEducation, createEducation, updateEducation, deleteEducation };
