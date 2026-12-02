const User = require("../model/user")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const dotenv = require("dotenv")
dotenv.config()
const registerUser = async(req, res) =>{
    try{
        const { name, email, password, age} = req.body

        //if( !name || !age || !email || !password){
            //return res.status(400).json({
               // success:false,
                //message:"feilds are missing",
                
           // })
       // }
        const existinguser = await User.findOne({email})
        console.log(existinguser)
        if(existinguser){
            return res.status(409).json({
                success:false,
                message:"user already exists",
                data: email
                
            })
        }

        const hasedpassword=await bcrypt.hash(password,10)

        const data = new User({
            name,
            email,
            password:hasedpassword ,
            age
        })
        console.log(data)

        await data.save()
        console.log("after save")
        res.status(200).json({
            success: true,
            message: "Data stored successfully",
            data: data
        })

    }catch(error){
        if(error.message === "validationError"){
            res.status(400).json({
                success:false,
                message:error.message
            })
        }
        if(error.code===11000){
            res.status(409).json({
                success:false,
                message:"email already exists"
            })
        }
        res.status(500).json({
            success: false,
            message: "Registraiton failed",
            data: error
        })
    }
}
const loginUser = async(req,res) =>{
    try{
        const{email,password} = req.body;
        const user = await User.findOne({email})
        if(!user){
            return res.status(400).json({
                success: false,
                message: "no user id found"
            })
        }
         const hasedpassword = await bcrypt.compare(password,user.password)
        if(!hasedpassword){
            return res.status(400).json({
                sucess: false,
                message:"no user id found"
            })
        }
         const token = jwt.sign({
            id:user._id,
            role:"user"
        },
        process.env.JWT_SECRET,{
            expiresIn:"1d"
            

        }
    )
    console.log(token)
        res.status(200).json({
                success: true,
        message: "login success",
        token:  token,
        user: {
            id: user._id,
            name: user.name,
            email: user.email,
            age: user.age
        }
        })
    } catch(error){
        console.error("Login error:", error.stack)
        return res.status(500).json({
              success:false,
            message: error.message
        })
    }

}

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
module.exports = {registerUser, loginUser , getUser}

