const express=require("express")
const cors=require("cors")
const app=express()


const connectDB = require("./config/db")
const dotenv = require("dotenv")
dotenv.config()
connectDB()

const authRoutes = require("./routes/authRoutes")
const userRoutes = require("./routes/userRoutes")
const errormiddleware = require("./middleware/errorhandlingmiddleware")
const limiter = require("./middleware/ratelimitmiddleware")

const allowedorigins=[
    "http://localhost:5173",
    "productreviewsystem.vercel.app",
    "https://productreviewsystem-git-master-firee2.vercel.app"

];
const corsOption = {
    origin:function(origin,callback){
        if(!origin){
            return callback(null,true)
        } 
        if(allowedorigins.includes(origin)){
            callback(null,true);
        }
        else{
            callback(new Error("Not allowed by CORS"))
        }
    },
    methods:["GET","POST","PUT","DELETE","PATCH"],
    allowedHeaders:["Content-Type ","Authorization"]
}
app.use(cors(corsOption))
app.use(express.json())


app.use("/api/users", limiter, userRoutes);
app.use("/api/auth" , limiter ,authRoutes)
app.use(errormiddleware)

app.get("/api/get", (req, res) => {
res.send("Backend API is working successfully!");
});

app.listen(5001,()=>{
    console.log("Server is running on server 5001")
    console.log("success")
})