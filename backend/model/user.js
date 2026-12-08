const mongoose = require("mongoose")
const userSchema = new mongoose.Schema({
    name:{
        require:true,
        trim:true,
        type:String,
        minlength:[3,"minimum of 3 character is required"]

    },
    email:
        {
        require:true,
        trim:true,
        type:String,
        unique:true,
        lowercase:true

    },

    password:{
        require:true,
        type:String,
        minlength:[8,"minimum of 8 characte is required"]

    },
    age:{
        require:true,
        type:Number,
        
    },
    role:{
        type:String,
        default:"user"

    },
    profilePhotokey:{
        type:String,
        default:null
    }
})
module.exports = mongoose.model("User",userSchema)