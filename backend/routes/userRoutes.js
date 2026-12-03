const express = require("express")
const router = express.Router();

const { getUser, getuserdata} = require("../controller/userController")
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware")
router.get("/getUser",
    authmiddleware,
    authorizedrole("admin"),
    getUser
)
router.get("/getuserbyid",authmiddleware,getuserdata)


module.exports = router;