const express = require ('express')
const router = express.Router()
const upload = require('../middlewares/fileupload')
const {fileValidation} = require('../middlewares/fileValidation')
const { protect,authorize } = require('../middlewares/auth')
const { whereWith } = require("../middlewares/whereWith");
const { createStatus, getAllStatus, getStatusById, deleteStatusById, getUserStatus } = require('../controllers/status.js')


router.route('/').post(upload.array('fileUpload[]'),fileValidation,protect,createStatus).get(protect,getAllStatus)

router.route('/user').get(protect,getUserStatus)

router.route('/customStatus').post(whereWith({ isCustomStatus: true }),protect,createStatus)

router.route('/:id').get(protect,getStatusById).delete(protect, deleteStatusById)








module.exports = router;