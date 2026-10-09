const Skill = require("../models/Skill");
const SKILL_CATEGORIES = require("../constants/skillCategories");

const validateSkillPayload = ({ name, category, proficiency }) => {
  if (!name?.trim() || !category?.trim() || proficiency === undefined) {
    return "Name, category and proficiency are required";
  }

  if (!SKILL_CATEGORIES.includes(category.trim())) {
    return `Category must be one of: ${SKILL_CATEGORIES.join(", ")}`;
  }

  const numericProficiency = Number(proficiency);
  if (!Number.isFinite(numericProficiency) || numericProficiency < 0 || numericProficiency > 100) {
    return "Proficiency must be a number between 0 and 100";
  }

  return null;
};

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

    const validationError = validateSkillPayload({ name, category, proficiency });
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const skill = await Skill.create({
      name,
      category,
      proficiency: Number(proficiency),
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
    const validationError = validateSkillPayload(req.body);
    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const skill = await Skill.findByIdAndUpdate(
      id,
      {
        name: req.body.name.trim(),
        category: req.body.category.trim(),
        proficiency: Number(req.body.proficiency),
        icon: req.body.icon?.trim() || "",
      },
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