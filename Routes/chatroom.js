const express = require ('express')
const router = express.Router()
const {createChatRoom, getChatRooms, deleteChatroom, leaveChatRoom, updateChatroomDescription, updateChatroomName, updateChatroomIcon, addUserToChatroom, makeAdmin, removeAdmin, updateGroupInfo, messagePrivacy, pinChatroom, archiveChatroom, getArchivedChat} = require ('../controllers/chatroom.js')
const { protect, authorize } = require('../middlewares/auth')
const upload = require('../middlewares/fileupload')
const {fileValidationImage} = require('../middlewares/uploadImageValidation.js')
const { whereWith } = require("../middlewares/whereWith");


router.route('/').post(upload.single("groupIcon"),fileValidationImage,protect,createChatRoom).get(protect,getChatRooms)


router.route('/:id').post(protect,leaveChatRoom)


router.route('/:id').put(protect,deleteChatroom)


router.route('/:id/description').put(protect,updateChatroomDescription)


router.route('/:id/name').put(protect,updateChatroomName)


router.route('/:id/icon').put(protect,upload.single("groupIcon"),fileValidationImage,updateChatroomIcon)


router.route('/:id/user').put(protect,addUserToChatroom)


router.route('/:id/admin').put(protect,makeAdmin)


router.route('/:id/remove').put(protect,removeAdmin)


router.route('/:id/groupInfo').put(protect,updateGroupInfo)


router.route('/:id/message').put(protect,messagePrivacy)


router.route('/:id/pin').put(protect, pinChatroom)


router.route('/:id/archive').put(protect, archiveChatroom)


router.route('/archive').get(protect,getArchivedChat)








module.exports = router