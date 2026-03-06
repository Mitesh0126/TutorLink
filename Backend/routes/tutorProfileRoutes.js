const router = require("express").Router();
const Tutor = require("../models/Tutor");
const Booking = require("../models/Booking");
const User = require("../models/user");
const auth = require("../middleware/auth");
const upload = require("../middleware/upload");

/* ===== GET TUTOR PROFILE ===== */
router.get("/profile/:userId", auth, async (req, res) => {
  try {
    const tutor = await Tutor.findOne({ userId: req.params.userId })
/* ===== UPDATE TUTOR PROFILE (supports file updates) ===== */
    
    if (!tutor) {
      return res.status(404).json({ message: "Tutor profile not found" });
    }

    res.json(tutor);
  } catch (err) {
    console.error("Error fetching tutor profile:", err);
    res.status(500).json({ message: "Error fetching tutor profile" });
  }
});
/* ===== UPDATE TUTOR PROFILE ===== */
router.put(
  "/profile/:userId",
  auth,
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "idProof", maxCount: 1 },
    { name: "qualificationDoc", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const tutor = await Tutor.findOne({ userId: req.params.userId });

      if (!tutor) {
        return res.status(404).json({ message: "Tutor profile not found" });
      }

      /* ===== Update Text Fields ===== */
      const {
        name,
        email,
        phone,
        address,
        qualification,
        subjects,
        subSubjects,
        bio,
        price,
        timeSlots,
      } = req.body;

      if (name) tutor.name = name;
      if (email) tutor.email = email;
      if (phone) tutor.phone = phone;
      if (address) tutor.address = address;
      if (qualification) tutor.qualification = qualification;
      if (bio) tutor.bio = bio;
      if (price) tutor.price = price;

      if (subjects) {
        tutor.subjects = Array.isArray(subjects)
          ? subjects
          : subjects.split(",").map((s) => s.trim());
      }

      if (subSubjects) {
        tutor.subSubjects = Array.isArray(subSubjects)
          ? subSubjects
          : subSubjects.split(",").map((s) => s.trim());
      }

      if (timeSlots !== undefined) {
        let arr = [];
        if (Array.isArray(timeSlots)) arr = timeSlots;
        else if (typeof timeSlots === "string") {
          try {
            const parsed = JSON.parse(timeSlots);
            arr = Array.isArray(parsed) ? parsed : timeSlots.split(",").map((s) => s.trim());
          } catch {
            arr = timeSlots.split(",").map((s) => s.trim());
          }
        }
        tutor.timeSlots = arr;
      }

      /* ===== Update Files ONLY if New Uploaded ===== */
      if (req.files?.profilePhoto) {
        tutor.profilePhoto = req.files.profilePhoto[0].path;
      }

      if (req.files?.idProof) {
        tutor.idProof = req.files.idProof[0].path;
      }

      if (req.files?.qualificationDoc) {
        tutor.qualificationDoc = req.files.qualificationDoc[0].path;
      }

      await tutor.save();

      res.json(tutor);

    } catch (err) {
      console.error("Error updating tutor profile:", err);
      res.status(500).json({ message: "Error updating tutor profile" });
    }
  }
);


module.exports = router;
