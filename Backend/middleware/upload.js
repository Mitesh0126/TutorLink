const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    let uploadPath = "uploads";

    // decide folder based on field name
    if (file.fieldname === "profilePhoto") {
      uploadPath = "uploads/profilephotos";
    } else if (file.fieldname === "idProof") {
      uploadPath = "uploads/idProofs";
    } else if (file.fieldname === "qualificationDoc") {
      uploadPath = "uploads/qualifications";
    }

    // create folder if not exists
    if (!fs.existsSync(uploadPath)) {
      fs.mkdirSync(uploadPath, { recursive: true });
    }

    cb(null, uploadPath);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname);

    cb(null, uniqueName);
  },
});

const fileFilter = (req, file, cb) => {
  const allowed = /\.(jpeg|jpg|png|pdf)$/i;
  const ext = path.extname(file.originalname).toLowerCase();

  if (allowed.test(ext)) {
    cb(null, true);
  } else {
    cb(new Error("Only images or PDFs allowed"));
  }
};

module.exports = multer({
  storage,
  fileFilter,
});
