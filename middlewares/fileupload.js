const path = require("path");
const multer = require("multer");
const mime = require("mime-types");
var storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, "uploads");
  },
  filename: function (req, file, cb) {
    let ext = path.extname(file.originalname);
    console.log(ext, "ext");
    if (!ext) {
      ext = "."+ mime.extension(file.mimetype);
    }
    cb(null, Date.now() + ext);
  },
});
let videoFormats = [
  "video/mp4",
  "video/quicktime",
  "video/x-msvideo",
  "video/x-ms-wmv",
  "video/3gpp",
  "video/x-flv",
  "video/MP2T",
  "video/x-matroska",
];
let imageFormats = ["image/jpeg", "image/png", "image/gif", "image/bmp"];

let mp3Formats = ["audio/mpeg"];

var upload = multer({
  storage: storage,
  fileFilter: function (req, file, callback) {
    if (
      imageFormats.includes(file.mimetype) ||
      videoFormats.includes(file.mimetype) || mp3Formats.includes(file.mimetype)
    ) {
      callback(null, true);
    } else {
      console.log("only jpg,png,mp4 file supported");
      callback(null, false);
    }
  },
  limits: {
    fileSize: 1024 * 1024 * 50,
  },
});

module.exports = upload;
