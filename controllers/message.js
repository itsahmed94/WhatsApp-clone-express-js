const { AsyncHandler } = require("../middlewares/async");
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Message = require("../models/Message");
const Chatroom = require("../models/Chatroom");
const Group = require("../models/Group");
const ErrorResponse = require("../utils/errorResponse");
const { chatroomVariable } = require("./chatroom");
// const { createNotification } = require("./notification");
const { Types } = require("mongoose");
const { remove, keys } = require("lodash");

//create message
exports.createMessage = AsyncHandler(async (req, res, next) => {
  const { chatroom, users, message, fileUpload, lastMessageAt } = req.body;
  const isUser = req.user._id;
  let usersIds = users.split(",");
  let chatRoom;
  // let otherUser;
  if (usersIds.length === 1) {
    let otherUserId = usersIds[0];
    const otherUser = await User.findOne({ _id: otherUserId });
    if (!otherUser) {
      return next(
        new ErrorResponse(`User with id ${otherUserId} not found`, 404)
      );
    }
    chatRoom = await Chatroom.findOne({
      $and: [
        { members: { $in: [isUser] } },
        { members: { $in: [otherUserId] } },
        { "members.2": { $exists: false } },
      ],
    });
  } else {
    const otherUsers = await User.find({ _id: { $in: usersIds } });
    if (otherUsers.length !== usersIds.length) {
      const findUserIds = otherUsers.map((e) => e._id.toString());
      let notFoundUsers = usersIds.filter((d) => !findUserIds.includes(d));
      return next(
        new ErrorResponse(
          `Some Users with id ${notFoundUsers.join(",")} not found`,
          404
        )
      );
    }
    chatRoom = await Chatroom.findOne({
      $and: [
        { members: { $in: [isUser] } },
        { members: { $in: usersIds } },
        { "members.2": { $exists: true } },
      ],
    });
  }
  if (!chatRoom) {
    chatRoom = new Chatroom({
      members: [isUser, ...usersIds],
    });
    await chatRoom.save();
  }
  if (chatRoom) {
    if (Object.keys(chatRoom.delete).length > 0) {
      const updatedChat = await Chatroom.updateOne(
        { _id: chatRoom._id },
        { $set: { delete: {} } },
        { new: true }
      );
    }
  }
  if(chatRoom.messagePrivacy === "onlyAdmins" && (chatRoom.admin.toString() === isUser._id.toString() || chatRoom.subAdmins.includes(isUser._id))){
  const messages = new Message({
    chatroom: chatRoom._id,
    users: isUser,
    message,
    fileUpload,
  });

  if (req.files.length > 0) {
    let path = [];
    req.files.forEach(function (files, index, arr) {
      path.push(files.path);
    });
    messages.fileUpload = path;
    chatRoom.lastMessage = "file: ";
  } else chatRoom.lastMessage = "text: ";

  chatRoom.lastMessage += message ? message.slice(0, 10) + "..." : "";
  chatRoom.lastMessageBy = isUser;
  chatRoom.lastMessageAt = lastMessageAt;

  // let obj = {
  //   title: "Notification",
  //   description: `${req.user.fullName} sent you a message`,
  //   notifyBy: req.user,
  //   notifyTo: [otherUserID],
  //   create:false
  // };
  // createNotification(obj);
  const chatroomMemb = chatRoom.members;
  if (chatRoom["readCount"]) {
    let obj = {};
    chatroomMemb.map((id) => {
      id = id.toString();
      let userCount = chatRoom.readCount[id] ? chatRoom.readCount[id] : 0;
      // console.log(userCount, 'id')
      if (isUser.toString() !== id) obj[id] = 1 + userCount;
      else obj[id] = userCount;
    });
    chatRoom.readCount = obj;
  } else {
    let obj = {};
    chatroomMemb.map((id) => {
      // console.log(id.toString(), 'id')
      if (isUser.toString() !== id.toString()) obj[id.toString()] = 1;
      else obj[id.toString()] = 0;
    });
    chatRoom.readCount = obj;
    // chatroom.readCount[user._id] = 0
    // chat
  }
  await chatRoom.save();
  await messages.save();
  if (socket) {
    chatRoom = await Chatroom.findById(chatRoom._id).populate([
      { path: "members", select: "fullName uploadImage" },
      { path: "lastMessageBy", select: "fullName" },
    ]);
    let currentMessage = await Message.findOne({ _id: messages._id }).populate({
      path: "users",
      select: "fullName uploadImage",
    });
    chatroomMemb.map((uid) => {
      socket.emit(`message/${uid}`, { message: currentMessage, chatRoom });
    });
  }
  res
  .status(201)
  .json({ data: messages, message: "Message sent", success: true });
}
else {
  const messages = new Message({
    chatroom: chatRoom._id,
    users: isUser,
    message,
    fileUpload,
  });

  if (req.files.length > 0) {
    let path = [];
    req.files.forEach(function (files, index, arr) {
      path.push(files.path);
    });
    messages.fileUpload = path;
    chatRoom.lastMessage = "file: ";
  } else chatRoom.lastMessage = "text: ";

  chatRoom.lastMessage += message ? message.slice(0, 10) + "..." : "";
  chatRoom.lastMessageBy = isUser;
  chatRoom.lastMessageAt = lastMessageAt;

  // let obj = {
  //   title: "Notification",
  //   description: `${req.user.fullName} sent you a message`,
  //   notifyBy: req.user,
  //   notifyTo: [otherUserID],
  //   create:false
  // };
  // createNotification(obj);
  const chatroomMemb = chatRoom.members;
  if (chatRoom["readCount"]) {
    let obj = {};
    chatroomMemb.map((id) => {
      id = id.toString();
      let userCount = chatRoom.readCount[id] ? chatRoom.readCount[id] : 0;
      // console.log(userCount, 'id')
      if (isUser.toString() !== id) obj[id] = 1 + userCount;
      else obj[id] = userCount;
    });
    chatRoom.readCount = obj;
  } else {
    let obj = {};
    chatroomMemb.map((id) => {
      // console.log(id.toString(), 'id')
      if (isUser.toString() !== id.toString()) obj[id.toString()] = 1;
      else obj[id.toString()] = 0;
    });
    chatRoom.readCount = obj;
    // chatroom.readCount[user._id] = 0
    // chat
  }
  await chatRoom.save();
  await messages.save();
  if (socket) {
    chatRoom = await Chatroom.findById(chatRoom._id).populate([
      { path: "members", select: "fullName uploadImage" },
      { path: "lastMessageBy", select: "fullName" },
    ]);
    let currentMessage = await Message.findOne({ _id: messages._id }).populate({
      path: "users",
      select: "fullName uploadImage",
    });
    chatroomMemb.map((uid) => {
      socket.emit(`message/${uid}`, { message: currentMessage, chatRoom });
    });
  }
  res
  .status(201)
  .json({ data: messages, message: "Message sent", success: true });
  }

});


//get all messages
exports.getMessages = AsyncHandler(async (req, res, next) => {
  let user = req.user;
  const chatroom = req.params.id;
  // const isUser = await Chatroom.find({ $in: { members: user._id } });
  const messages = await Message.find({ chatroom: chatroom }).populate({
    path: "users",
    select: "fullName uploadImage",
  });
  if (messages.length)
    return res
      .status(200)
      .json({ data: messages, message: "All messages ", success: true });
  else
    return res
      .status(200)
      .json({ message: "Messages Not Found ", success: false });
});

//delete message by id
exports.deleteMessage = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  let removeMessage = await Message.findOne({
    _id: Types.ObjectId(req.params.id),
  }).populate({ path: "chatroom" });
  // const chatId = await Chatroom.findOne({ $in: { members: user._id } });
  if (!removeMessage)
    return next(
      new ErrorResponse("Message not found by id " + req.params.id, 404)
    );
  // await removeMessage.remove();

  let deletes = { ...removeMessage.delete };
  deletes[user._id] = true;
  // removeMessage = await Message.updateOne(
  //   { _id: removeMessage._id },
  //   { $set: { delete: deletes } },
  //   { new: true }
  // );
    await removeMessage.updateOne({ $set: { delete: deletes } });
  console.log(removeMessage);
  if (
    Object.keys(deletes).length === removeMessage.chatroom.members.length
  ) {
    await removeMessage.remove();
  }
  if (socket) {
    socket.emit(`msgDelete/${removeMessage.chatroom._id}`, removeMessage);
  }
  res
    .status(200)
    .json({ data: removeMessage, message: "Message Deleted", success: true });
});

//delete All messages
exports.deleteAllMessage = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const isChat = await Chatroom.findOne({ _id: Types.ObjectId(req.params.id) });
  // console.log(isChat);
  if (isChat) {
    let otherId = isChat.members.find(
      (v) => v.toString() !== user._id.toString()
    );
    await Message.deleteMany({
      chatroom: req.params.id,
      delete: { [otherId]: true },
    });
    await Message.updateMany(
      { chatroom: req.params.id },
      { $set: { delete: { [user._id]: true } } }
    );
    const chat = await Message.find({
      chatroom: Types.ObjectId(req.params.id),
    });
    // if (Object.keys(isChat.delete).length > 1) {
    //   await isChat.remove();
    // }
    res.status(200).json({
      data: chat,
      message: "All Messages Deleted ",
      success: true,
    });
  } else {
    res.status(200).json({
      message: "No Chat Found To Delete the Messages ",
      success: false,
    });
  }
});
