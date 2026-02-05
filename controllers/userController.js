const User = require("../models/User");
const Contact = require("../models/Contact");

// @desc    Get all users
// @route   GET /api/users
// @access  Private
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");
    res.status(200).json({
      success: true,
      count: users.length,
      data: users,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user profile
// @route   GET /api/users/:id
// @access  Private
exports.getUserProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).populate(
      "contacts",
      "name email phone status",
    );

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Update user profile
// @route   PUT /api/users/:id
// @access  Private
exports.updateUserProfile = async (req, res) => {
  try {
    const { name, email, phone, profilePic } = req.body;

    let user = await User.findById(req.params.id);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (name) user.name = name;
    if (email) user.email = email;
    if (phone) user.phone = phone;
    if (profilePic) user.profilePic = profilePic;

    await user.save();

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Get user contacts
// @route   GET /api/users/:id/contacts
// @access  Private
exports.getUserContacts = async (req, res) => {
  try {
    const contacts = await Contact.find({ user: req.params.id }).populate(
      "contact",
      "name email phone status profilePic",
    );

    res.status(200).json({
      success: true,
      count: contacts.length,
      data: contacts,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Add contact
// @route   POST /api/users/:id/contacts
// @access  Private
exports.addContact = async (req, res) => {
  try {
    const { contactId, nickname } = req.body;

    let contact = await Contact.findOne({
      user: req.params.id,
      contact: contactId,
    });

    if (contact) {
      return res
        .status(400)
        .json({ success: false, message: "Contact already exists" });
    }

    contact = new Contact({
      user: req.params.id,
      contact: contactId,
      nickname,
    });

    await contact.save();

    res.status(201).json({
      success: true,
      data: contact,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Remove contact
// @route   DELETE /api/users/:id/contacts/:contactId
// @access  Private
exports.removeContact = async (req, res) => {
  try {
    await Contact.findOneAndDelete({
      user: req.params.id,
      contact: req.params.contactId,
    });

    res.status(200).json({
      success: true,
      message: "Contact removed",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc    Block user
// @route   POST /api/users/:id/block
// @access  Private
exports.blockUser = async (req, res) => {
  try {
    const { blockId } = req.body;

    let user = await User.findById(req.params.id);

    if (!user) {
      return res
        .status(404)
        .json({ success: false, message: "User not found" });
    }

    if (user.blockedUsers.includes(blockId)) {
      return res
        .status(400)
        .json({ success: false, message: "User already blocked" });
    }

    user.blockedUsers.push(blockId);
    await user.save();

    res.status(200).json({
      success: true,
      message: "User blocked",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
