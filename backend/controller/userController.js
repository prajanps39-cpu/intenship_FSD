const User = require("../model/user")

const getUser = async(req,res) =>{
        try{
            const user = await User.find().select("-password")
        res.status(200).json({
            success:true,
            message:"data fetched successfully",
            data:user
        }) 
    }
    catch(error){
        res.status(500).json({
            success:false,
            message:"failed to fetch"
        })
    }
}
const getuserdata=async(req,res)=>{
    try{
        const userdata=await User.findById(req.user.id).select("-password")
        res.status(200).json({
            success : true,
            message : "User Data Fetched",
            data :userdata
        })
    }catch(error){
        res.status(500).json({
            success:false,
            message: error.message
        })
    }
}

const updateuserprofile = async(req,res,next)=>{
    try{
        const{id,name,email,age} =req.body;
        const update={}
        if(id === undefined){
            return res.status(400).json({
                success:false,
                message:"need id to update"
            })
        }
        if(name!== undefined) update.name=name;
        if(email!== undefined) update.email=email;
        if(age!== undefined) update.age=age;
        if(!Object.keys(update).length===0){
            return res.status(400).json({
                success:false,
                message:"no values are provided"
            })
        }
        const updateduser = await User.findByIdAndUpdate(
            id,
            update,
            {
                new:true,
                runValidators:true
            }
        ).select("-password")
        if(!updateduser){
            return res.status.json({
                success:false,
                message:"no use id found"

            })

        }
        res.status(200).json({
            success:true,
            message:"user updated"
        })
    }
    catch(error){
        next(error)
    }
}

module.exports={ getUser ,getuserdata, updateuserprofile}

