const Skill = require("../models/Skill");

// GET all skills
const getSkills = async (req, res) => {
  try {
    const skills = await Skill.find().sort({
      category: 1,
      name: 1,
    });

    res.status(200).json({
      success: true,
      skills,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch skills",
    });
  }
};

// CREATE skill
const createSkill = async (req, res) => {
  try {
    const {
      name,
      category,
      proficiency,
      icon,
    } = req.body;

    if (
      !name ||
      !category ||
      proficiency === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, category and proficiency are required",
      });
    }

    const skill = await Skill.create({
      name,
      category,
      proficiency,
      icon,
    });

    res.status(201).json({
      success: true,
      skill,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to create skill",
    });
  }
};

// UPDATE skill
const updateSkill = async (req, res) => {
  try {
    const { id } = req.params;

    const skill = await Skill.findByIdAndUpdate(
      id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    res.status(200).json({
      success: true,
      skill,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to update skill",
    });
  }
};

// DELETE skill
const deleteSkill = async (req, res) => {
  try {
    const { id } = req.params;

    const skill = await Skill.findByIdAndDelete(id);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Skill deleted successfully",
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      success: false,
      message: "Failed to delete skill",
    });
  }
};

module.exports = {
  getSkills,
  createSkill,
  updateSkill,
  deleteSkill,
};