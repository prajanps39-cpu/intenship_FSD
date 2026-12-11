const Team = require("../model/team");
const User = require("../model/user");

// Get other users available to form a team with
const getAvailableUsers = async (req, res) => {
  try {
    const users = await User.find({
      _id: { $ne: req.user.id },
      role: { $ne: "admin" },
    }).select("name email");

    res.status(200).json({
      success: true,
      users,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Send a teaming invitation to another user
const sendTeamRequest = async (req, res) => {
  try {
    const { recipientId, teamName } = req.body;

    if (!recipientId) {
      return res.status(400).json({
        success: false,
        message: "Please select a user to invite.",
      });
    }

    if (String(recipientId) === String(req.user.id)) {
      return res.status(400).json({
        success: false,
        message: "You cannot send a team request to yourself.",
      });
    }

    const recipient = await User.findById(recipientId).select("name email");
    if (!recipient) {
      return res.status(404).json({
        success: false,
        message: "Selected user not found.",
      });
    }

    const existing = await Team.findOne({
      status: { $in: ["Pending", "Accepted"] },
      $or: [
        { requester: req.user.id, recipient: recipientId },
        { requester: recipientId, recipient: req.user.id },
      ],
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message:
          existing.status === "Accepted"
            ? "You are already in a team with this user."
            : "A pending team request already exists between you and this user.",
      });
    }

    const teamRequest = await Team.create({
      name: teamName ? teamName.trim() : "",
      requester: req.user.id,
      recipient: recipientId,
      members: [req.user.id],
      status: "Pending",
    });

    const populated = await Team.findById(teamRequest._id)
      .populate("requester", "name email")
      .populate("recipient", "name email");

    res.status(201).json({
      success: true,
      message: "Team invitation sent successfully.",
      request: populated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Get logged-in user's incoming requests, sent requests, and accepted teams
const getMyTeams = async (req, res) => {
  try {
    const [incomingRequests, sentRequests, teams] = await Promise.all([
      Team.find({ recipient: req.user.id, status: "Pending" })
        .populate("requester", "name email")
        .populate("recipient", "name email")
        .sort({ createdAt: -1 }),
      Team.find({ requester: req.user.id, status: "Pending" })
        .populate("requester", "name email")
        .populate("recipient", "name email")
        .sort({ createdAt: -1 }),
      Team.find({
        status: "Accepted",
        $or: [{ requester: req.user.id }, { recipient: req.user.id }],
      })
        .populate("requester", "name email")
        .populate("recipient", "name email")
        .populate("members", "name email")
        .sort({ updatedAt: -1 }),
    ]);

    res.status(200).json({
      success: true,
      incomingRequests,
      sentRequests,
      teams,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Accept or reject a team invitation
const respondToTeamRequest = async (req, res) => {
  try {
    const { action } = req.body;
    if (!["accept", "reject"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid action. Use 'accept' or 'reject'.",
      });
    }

    const team = await Team.findById(req.params.id)
      .populate("requester", "name email")
      .populate("recipient", "name email");

    if (!team) {
      return res.status(404).json({
        success: false,
        message: "Team request not found.",
      });
    }

    if (String(team.recipient._id) !== String(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: "Only the invited user can respond to this request.",
      });
    }

    if (team.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message: `This request has already been ${team.status.toLowerCase()}.`,
      });
    }

    if (action === "accept") {
      team.status = "Accepted";
      team.members = [team.requester._id, team.recipient._id];
      if (!team.name) {
        team.name = `${team.requester.name} & ${team.recipient.name}`;
      }
    } else {
      team.status = "Rejected";
    }

    await team.save();

    const populated = await Team.findById(team._id)
      .populate("requester", "name email")
      .populate("recipient", "name email")
      .populate("members", "name email");

    res.status(200).json({
      success: true,
      message:
        action === "accept"
          ? "Team invitation accepted!"
          : "Team invitation declined.",
      team: populated,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// Admin: Get all formed teams
const getAllTeams = async (req, res) => {
  try {
    const teams = await Team.find({ status: "Accepted" })
      .populate("requester", "name email")
      .populate("recipient", "name email")
      .populate("members", "name email")
      .sort({ updatedAt: -1 });

    res.status(200).json({
      success: true,
      count: teams.length,
      teams,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  getAvailableUsers,
  sendTeamRequest,
  getMyTeams,
  respondToTeamRequest,
  getAllTeams,
};

