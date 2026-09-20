const mongoose=require('mongoose');
require ('dotenv').config()
const Connectdb=async()=>{
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("mongoose db connected successfuly");    
    } catch(error){
        console.error('mongodb fail to connect ',error.message);
        throw error;
    }
};
module.exports=Connectdb;
