const router = require("express").Router();
const User = require("../models/user");
const auth = require("../middleware/auth");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


// ================= REGISTER =================
router.post("/register", async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json("Email already exists");

    const hash = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      email,
      password: hash,
      role
    });

    res.json(user);

  } catch (err) {
    console.log("REGISTER ERROR:", err);
    res.status(500).json(err.message);
  }
});


// ================= LOGIN =================
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) return res.status(400).json("User not found");

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json("Wrong password");

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.json({ token, user });

  } catch (err) {
    console.log("LOGIN ERROR:", err);
    res.status(500).json(err.message);
  }
});

/* ===== GET / Update current user ===== */
router.put("/me", auth, async (req, res) => {
  try {
    const { name, password, profileCompleted } = req.body;

    const update = {};
    if (name) update.name = name;
    if (typeof profileCompleted !== "undefined") update.profileCompleted = profileCompleted;
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      update.password = hash;
    }

    const user = await User.findByIdAndUpdate(req.user._id, update, { new: true }).select("-password");

    res.json(user);
  } catch (err) {
    console.error("Error updating user:", err);
    res.status(500).json({ message: "Failed to update user" });
  }
});

module.exports = router;
