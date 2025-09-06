const path = require("path");
const mime = require("mime-types");

let imageFormats = [".png", ".jpg", ".jpeg"];
exports.fileValidationImage = (req, res, next) => {
  const file = req.file;
  if(file){
    let ext = path.extname(file.originalname);
    if (!ext) {
      ext = "."+ mime.extension(file.mimetype);
    }
    // console.log(ext,file,'ext hai')
    if (!ext || !imageFormats.includes(ext)) {
      req.fileValidationError = "Forbidden extension";
      return res
        .status(200)
        .json({ success: false, message: "not valid format" });
    }

  }
  next();
};
