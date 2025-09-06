const express = require("express");
const router = express.Router();
const { userRegister,getUserProfileList,userProfile,updateProfilePhoto,updateUserName, updateUserDescription, updateUserPhone, muteUser, register, blockUser, updateUserAboutPrivacy, updateUserProfilePhotoPrivacy} = require("../controllers/user");
const { protect, authorize } = require("../middlewares/auth");
const upload = require("../middlewares/fileupload");
const { fileValidationImage } = require("../middlewares/uploadImageValidation.js")


router.route("/register").post(upload.single("uploadImage"),fileValidationImage, userRegister);

router.route("/profile").get(getUserProfileList)

router.route("/profile/:id").get(protect,userProfile)

router.route("/profile/photo").put(upload.single("uploadImage"), fileValidationImage, protect,updateProfilePhoto);

router.route("/profile/name").put(protect,updateUserName);

router.route("/profile/description").put(protect,updateUserDescription);

router.route("/profile/phone").put(protect,updateUserPhone);

router.route("/status/:id").put(protect, muteUser);

router.route("/:id").put(protect, blockUser);

router.route("/profile/about").put(protect, updateUserAboutPrivacy);


router.route("/profile/photoPrivacy").put(protect, updateUserProfilePhotoPrivacy)










module.exports = router;
