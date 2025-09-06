const express = require ('express')
const router = express.Router()
const {createGroup,getGroup} = require ('../controllers/group')
const upload = require('../middlewares/fileupload')
const {fileValidationImage} = require('../middlewares/uploadImageValidation')
const { protect} = require('../middlewares/auth')


router.route("/").put(protect,createGroup).get(protect,getGroup)










module.exports = router;
