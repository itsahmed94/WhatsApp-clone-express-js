const express = require ('express')
const router = express.Router()
const {createMessage, getMessages, deleteMessage, deleteAllMessage, messagePrivacy} = require ('../controllers/message.js')
const upload = require('../middlewares/fileupload')
const {fileValidation} = require('../middlewares/fileValidation')
const { protect,authorize } = require('../middlewares/auth')


router.route('/').post(upload.array('fileUpload[]'),fileValidation,protect,createMessage)

router.route('/:id').get(protect,getMessages)

router.route('/:id').delete(protect,deleteMessage)

router.route('/chat/:id').delete(protect,deleteAllMessage)

// router.route('/:id/setting').put(protect, messagePrivacy)








module.exports = router 