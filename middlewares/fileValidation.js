const path = require("path");

const mime = require("mime-types");
let imageFormats = [".png", ".jpg", ".jpeg"];
let videoFormats = [
  ".mp4",
  ".mov",
  ".3gp",
  ".avi",
  ".wmv",
  ".flv",
  ".mkv",
  ".mp2t",
];
let mp3Formats = [".mp3"];

exports.fileValidation = (req, res, next) => {
  const file = req.file;
  const files = req.files;
  if (file) {
    let ext = path.extname(file.originalname);
    if (!ext) {
      ext = "."+ mime.extension(file.mimetype);
    }
    console.log(ext, "file name");
    if (!ext||(!imageFormats.includes(ext)&&!videoFormats.includes(ext)&&!mp3Formats.includes(ext))) {
      req.fileValidationError = "Forbidden extension";
      return res
        .status(200)
        .json({ success: false, message: "not valid format" });
    }
  } else if (files) {
    for (let i = 0; i < files.length; i++) {
      let ext = path.extname(files[i].originalname);
      if (!ext) {
        ext = "."+ mime.extension(files[i].mimetype);
      }
      console.log(ext, "file name");

      if (!ext||(!imageFormats.includes(ext)&&!videoFormats.includes(ext)&&!mp3Formats.includes(ext))) {
        req.fileValidationError = "Forbidden extension";
        return res
          .status(200)
          .json({ success: false, message: "not valid format" });
      }
    }
  }

  next();
};
