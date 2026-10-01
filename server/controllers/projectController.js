const Project = require("../models/Project");

const createProject = async (req, res) => {
  try {
    const project = await Project.create(req.body);
    res.status(201).json({ success: true, project });
  } catch (error) {
    const statusCode = error.name === "ValidationError" ? 400 : 500;
    res.status(statusCode).json({ success: false, message: error.message });
  }
};
const getProject=async(req,res)=>{
    try {
        const project=await Project.find();
    res.status(200).json({success:true,projects: project});
    } catch (error) {
    res.status(500).json({success:false,message:error.message});
    }
}
const updateProject = async (req, res) => {
  try {
    const project=await Project.findByIdAndUpdate(req.params.id,req.body, { new: true, runValidators: true });
    if (!project) {
      return res.status(404).json({success:false,message:"Project not found"});

    }
    res.status(200).json({success:true,project})
  } catch (error) {
      res.status(500).json({success:false,message:error.message});
  }
}

const deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(
      req.params.id
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found"
      });
    }

    res.status(200).json({
      success: true,
      message: "Project deleted successfully"
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = { createProject, getProject, updateProject, deleteProject };