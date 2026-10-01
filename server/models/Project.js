
const mongoose = require("mongoose");
const projectSchema = new mongoose.Schema({
    title:{
        type:String,
        required: true,

    },
    description:{
        type:String,
        required: true
    },
    technologies:{
        type:[String],
        required: true
    },
    image:{
        type:String,
        trim: true,
    },
    github:{
        type:String,
    },
    live:{
        type:String,
        
    }
});
const Project= mongoose.model("Project",projectSchema);
module.exports=Project;
