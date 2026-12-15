const Experience = require("../models/Experience");

const validateExperience = ({
  companyName,
  jobTitle,
  employmentType,
  startYear,
  endYear,
}) => {
  if (!companyName?.trim() || !jobTitle?.trim()) {
    return "Company name and job title are required";
  }

  if (!["Internship", "Job"].includes(employmentType)) {
    return "Employment type must be Internship or Job";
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

const getExperiences = async (req, res) => {
  try {
    const experiences = await Experience.find().sort({ startYear: -1, createdAt: -1 });
    res.status(200).json({ success: true, experiences });
  } catch (error) {
    console.error("Failed to fetch experiences:", error);
    res.status(500).json({ success: false, message: "Failed to fetch experiences" });
  }
};

const createExperience = async (req, res) => {
  const validationError = validateExperience(req.body || {});
  if (validationError) {
    return res.status(400).json({ success: false, message: validationError });
  }

  try {
    const experience = await Experience.create(req.body);
    res.status(201).json({ success: true, experience });
  } catch (error) {
    console.error("Failed to create experience:", error);
    res.status(400).json({ success: false, message: "Failed to create experience" });
  }
};

const updateExperience = async (req, res) => {
  const validationError = validateExperience(req.body || {});
  if (validationError) {
    return res.status(400).json({ success: false, message: validationError });
  }

  try {
    const experience = await Experience.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!experience) {
      return res.status(404).json({ success: false, message: "Experience not found" });
    }

    res.status(200).json({ success: true, experience });
  } catch (error) {
    console.error("Failed to update experience:", error);
    res.status(400).json({ success: false, message: "Failed to update experience" });
  }
};

const deleteExperience = async (req, res) => {
  try {
    const experience = await Experience.findByIdAndDelete(req.params.id);
    if (!experience) {
      return res.status(404).json({ success: false, message: "Experience not found" });
    }

    res.status(200).json({ success: true, message: "Experience deleted successfully" });
  } catch (error) {
    console.error("Failed to delete experience:", error);
    res.status(500).json({ success: false, message: "Failed to delete experience" });
  }
};

module.exports = {
  getExperiences,
  createExperience,
  updateExperience,
  deleteExperience,
};
