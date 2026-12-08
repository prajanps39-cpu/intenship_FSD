const express = require("express")
const router = express.Router();

const { getUser, getuserdata, updateuserprofile,uploadProfilePhoto,getProfilePhoto} = require("../controller/userController")
const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");
const upload = require("../middleware/uploadmiddleware")
router.get("/getUser",
    authmiddleware,
    authorizedrole("admin"),
    getUser
)
router.patch("/updateuser",authmiddleware,authorizedrole("admin"),updateuserprofile)

router.post(
  "/upload-profile-photo",
  authmiddleware,
  upload.single("profilePhoto"),
  uploadProfilePhoto
);


router.get(
  "/get-profile-photo",
  authmiddleware,
  getProfilePhoto
);

router.get("/getuserbyid",authmiddleware,getuserdata)


module.exports = router;