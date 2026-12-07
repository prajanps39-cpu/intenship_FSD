const ratelimit = require("express-rate-limit");
const limiter = ratelimit({
    windowMS:1*60*1000,
    limit:5,
    message:{
        success:false,
        message:"too many requests"
    },
    StandardHeaders:"draft-8",
    legacyHeaders:false
})
module.exports = limiter