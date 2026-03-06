const express = require("express");
const router = express.Router();

const Tutor = require("../models/Tutor");
const User = require("../models/user");
const upload = require("../middleware/upload");
const auth = require("../middleware/auth");

/* =========================================
   COMPLETE TUTOR PROFILE
========================================= */
router.post(
  "/complete",
  auth,
  upload.fields([
    { name: "profilePhoto", maxCount: 1 },
    { name: "idProof", maxCount: 1 },
    { name: "qualificationDoc", maxCount: 1 },
  ]),
  async (req, res) => {
    try {

      // ⭐ Prevent Duplicate Profile Creation
      const existingTutor = await Tutor.findOne({ userId: req.user._id });
      if (existingTutor) {
        return res.status(400).json({ message: "Tutor profile already exists" });
      }

      /* ===== VALIDATION ===== */

      const required = [
        "name",
        "email",
        "phone",
        "address",
        "qualification",
        "subjects",
        "price",
        "bio",
      ];

      for (const field of required) {
        if (!req.body[field] || req.body[field].toString().trim() === "") {
          return res.status(400).json({ message: `${field} is required` });
        }
      }

      if (
        !req.files ||
        !req.files.profilePhoto ||
        !req.files.idProof ||
        !req.files.qualificationDoc
      ) {
        return res.status(400).json({
          message: "All files are required",
        });
      }

      /* ===== CREATE TUTOR ===== */

      const tutor = await Tutor.create({
        userId: req.user._id,
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone,
        address: req.body.address,
        qualification: req.body.qualification,

        subjects: Array.isArray(req.body.subjects)
          ? req.body.subjects
          : req.body.subjects.split(",").map((s) => s.trim()),

        subSubjects: Array.isArray(req.body.subSubjects)
          ? req.body.subSubjects
          : req.body.subSubjects?.split(",").map((s) => s.trim()) || [],

        price: req.body.price,
        bio: req.body.bio,

        profilePhoto: req.files.profilePhoto[0].path,
        idProof: req.files.idProof[0].path,
        qualificationDoc: req.files.qualificationDoc[0].path,

        isApproved: false,
      });

      /* ===== MARK USER PROFILE COMPLETE ===== */

      const updatedUser = await User.findByIdAndUpdate(
        req.user._id,
        { profileCompleted: true },
        { new: true }
      ).select("-password");

      res.json({
        message: "Profile submitted successfully",
        tutor,
        user: updatedUser,
      });

    } catch (err) {
      console.error(err);
      res.status(500).json({ message: "Upload failed" });
    }
  }
);

/* =========================================
   GET ALL APPROVED TUTORS
========================================= */
router.get("/", async (req, res) => {
  try {

    const baseUrl = `${req.protocol}://${req.get("host")}`;

    const tutors = await Tutor.find({ isApproved: true })
      .populate("userId")
      .select("-idProof -qualificationDoc");

    const transformedTutors = tutors.map((tutor) => {
      const tutorObj = tutor.toObject();

      if (tutorObj.profilePhoto) {
        const cleanPath = tutorObj.profilePhoto.replace(/\\/g, "/");
        tutorObj.profilePhotoUrl = `${baseUrl}/${cleanPath}`;
      }

      return tutorObj;
    });

    res.json(transformedTutors);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Failed to fetch tutors" });
  }
});

/* =========================================
   GET SINGLE TUTOR
========================================= */
router.get("/:id", async (req, res) => {
  try {

    const baseUrl = `${req.protocol}://${req.get("host")}`;

    const tutor = await Tutor.findById(req.params.id)
      .populate("userId")
      .select("-idProof -qualificationDoc");

    if (!tutor || !tutor.isApproved) {
      return res.status(404).json({ message: "Tutor not available" });
    }

    const tutorObj = tutor.toObject();

    if (tutorObj.profilePhoto) {
      const cleanPath = tutorObj.profilePhoto.replace(/\\/g, "/");
      tutorObj.profilePhotoUrl = `${baseUrl}/${cleanPath}`;
    }

    res.json(tutorObj);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Error fetching tutor details" });
  }
});

module.exports = router;
