const express = require('express')
const { userRegister } = require('../controllers/user')
const router = express.Router()
const chatroomRoute = require('./chatroom')
const messageRoute = require('./message')
const userRoute = require('./user')
const groupRoute = require('./group')
const statusRoute = require('./status')

router.get('/', (req, res) => {
  res.render('chat', { title: 'chat' })
})

router.get('/about', (req, res) => {
  res.render('about', { title: 'about' })
})

router.use('/user', (req, res, next) => {
  req.type = 'user'
  next()
}, userRoute)

router.use('/chatroom', chatroomRoute)

router.use('/message', messageRoute)

router.use('/group', groupRoute)

router.use('/status', statusRoute)



module.exports = router 