const express = require("express");
const router = express.Router();

const {
  getAvailableUsers,
  sendTeamRequest,
  getMyTeams,
  respondToTeamRequest,
  getAllTeams,
} = require("../controller/teamController");

const authmiddleware = require("../middleware/authmiddleware");
const authorizedrole = require("../middleware/rolemiddleware");

router.get("/users", authmiddleware, getAvailableUsers);
router.post("/request", authmiddleware, sendTeamRequest);
router.get("/my-teams", authmiddleware, getMyTeams);
router.patch("/:id/respond", authmiddleware, respondToTeamRequest);
router.get("/", authmiddleware, authorizedrole("admin"), getAllTeams);

module.exports = router;

