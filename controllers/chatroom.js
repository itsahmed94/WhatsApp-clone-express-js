const { AsyncHandler } = require("../middlewares/async");
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const Chatroom = require("../models/Chatroom");
const Message = require("../models/Message");
const Group = require("../models/Group");
const {Types} = require("mongoose");

//create chatroom
exports.createChatRoom = AsyncHandler(async (req, res, next) => {
  const { members,name, groupIcon, description,admin  } = req.body;
  const user = req.user;
  const Mem = stringToObj(members); 
    const chatroom = new Chatroom({ 
      members: Mem,
      name,
      description,
      admin: user._id,
      groupIcon: req.file ? req.file.path : null
    });
    await chatroom.save();
    return res
      .status(200)
      .json({ data: chatroom, message: "Chatroom Created", success: true });
  
});

//get all chatroom
exports.getChatRooms = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  // console.log(user._id, 'user id')
  if (user) {
    const chats = await Chatroom.find({ members: { $in: [user._id]}
    }).populate([
      { path: "members", select: "fullName uploadImage" },
      { path: "lastMessageBy", select: "fullName" }, {path: "admin", select: "fullName uploadImage"}, {path: "subAdmins", select: "fullName uploadImage"}
    ]).sort({pin : -1});
    // console.log(chats, 'chats')
    if (chats.length > 0) {
      return res
        .status(200)
        .json({ data: chats, message: "All ChatRooms", success: true });
    } else {
      return res
        .status(200)
        .json({ message: "No chatroom Found", success: false });
    }
  } else {
    return res.status(200).json({
      success: false,
      message: "no user found",
    });
  }
});

//leave chatroom by user 
exports.leaveChatRoom = AsyncHandler(async (req, res, next) => { 
  const user = req.user;
  const chatroom = req.params.id;
  const chat = await Chatroom.findOne({chatroom});
  // console.log(chat, 'chat')
  if (chat) {
    const index = chat.members.indexOf(user._id);
    if (index > -1) {
      chat.members.splice(index, 1);
      await chat.save();
      return res
        .status(200)
        .json({ data: chat, message: `${user.fullName} left `, success: true });
    } else {
      return res
        .status(200)
        .json({ message: "User not found", success: false });
    }
  } else {
    return res
      .status(200)
      .json({ message: "Chatroom not found", success: false });
  }

});

//update group info (allParticipants, admin, subAdmins) 
exports.updateGroupInfo = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const chatroom = req.params.id;
  const {groupInfo} = req.body;
  let chat; 
  chat = await Chatroom.findOne({chatroom, members: { $in: [user._id]}});
  if (chat) {
    if(chat.admin.toString() === user._id.toString() || chat.subAdmins.includes(user._id)){
    const updatePrivacy = await Chatroom.updateOne({_id: chatroom}, {groupInfo}, {new: true});
    chat = await Chatroom.findOne({chatroom});
    return res
      .status(200)
      .json({ data: chat, message: "Group Info Updated", success: true });
    }
    else  {
      return res
        .status(200)
        .json({ message: "You are not authorized to update group info", success: false });
    }
  }
  else {
    return res
      .status(200)
      .json({ message: "Chatroom not found", success: false });
  }

 });

//update chatroom description by (allParticipants, admin, subAdmins)
exports.updateChatroomDescription = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const chatroom = req.params.id;
  const {description} = req.body;
  let chat;
  chat = await Chatroom.findOne({chatroom, members: { $in: [user._id]}});   //check if user is part of chatroom
  if(chat.groupInfo === 'onlyAdmins'){
  if (chat.admin.toString() === user._id.toString() || chat.subAdmins.includes(user._id) ) {
    const updateDescription = await Chatroom.updateOne({_id: chatroom}, {description}, {new: true});
    chat = await Chatroom.findOne({chatroom});
    return res
      .status(200)
      .json({ data: chat, message: "Chatroom Description Updated", success: true });
  }
  else {
    return res
      .status(200)
      .json({ message: "You are not authorized to update this chatroom", success: false });
  }
}
else {
  const updateDescription = await Chatroom.updateOne({_id: chatroom}, {description}, {new: true});
  chat = await Chatroom.findOne({chatroom});
  return res
    .status(200)
    .json({ data: chat, message: "Chatroom Description Updated", success: true });
}
});

//update chatroom name
exports.updateChatroomName = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const {name} = req.body;
  const chatroom = req.params.id;
  let chat;
  chat = await Chatroom.findOne({chatroom, members: { $in: [user._id]}});   //check if user is part of chatroom
  if(chat.groupInfo === 'onlyAdmins'){
  if (chat.admin.toString() === user._id.toString() || chat.subAdmins.includes(user._id) ) {
    const updateDescription = await Chatroom.updateOne({_id: chatroom}, {name}, {new: true});
    chat = await Chatroom.findOne({chatroom});
    return res
      .status(200)
      .json({ data: chat, message: "Chatroom Description Updated", success: true });
  }
  else {
    return res
      .status(200)
      .json({ message: "You are not authorized to update this chatroom", success: false });
  }
}
else {
  const updateDescription = await Chatroom.updateOne({_id: chatroom}, {name}, {new: true});
  chat = await Chatroom.findOne({chatroom});
  return res
    .status(200)
    .json({ data: chat, message: "Chatroom Description Updated", success: true });
}
});

//update chatroom icon
exports.updateChatroomIcon = AsyncHandler(async (req, res, next) => { 
  const user = req.user;
  const chatroom = req.params.id;
  let chat;
  chat = await Chatroom.findOne({chatroom, members: { $in: [user._id]}});   //check if user is part of chatroom
  if(chat.groupInfo === 'onlyAdmins'){
  if (chat.admin.toString() === user._id.toString() || chat.subAdmins.includes(user._id) ) {
    const updateDescription = await Chatroom.updateOne({_id: chatroom}, {groupIcon: req.file.path}, {new: true});
    chat = await Chatroom.findOne({chatroom});
    return res
      .status(200)
      .json({ data: chat, message: "Chatroom Description Updated", success: true });
  }
  else {
    return res
      .status(200)
      .json({ message: "You are not authorized to update this chatroom", success: false });
  }
}
else {
  const updateDescription = await Chatroom.updateOne({_id: chatroom}, {groupIcon: req.file.path}, {new: true});
  chat = await Chatroom.findOne({chatroom});
  return res
    .status(200)
    .json({ data: chat, message: "Chatroom Description Updated", success: true });
}
});

//update message privacy (allParticipants,onlyAdmin)
exports.messagePrivacy = AsyncHandler(async (req, res, next) => {
  const {messagePrivacy} = req.body;
  const user = req.user;
  let chat;
  chat = await Chatroom.findOne({_id:req.params.id,members: { $in: [user._id]} });
  if (!chat) {
    return next(
      new ErrorResponse(`Chatroom with id ${chat} not found`, 404)
    );
  }
  if(chat.admin.toString() === user._id.toString() || chat.subAdmins.includes(user._id)){
  const updatePrivacy = await Chatroom.updateOne({ _id: req.params.id }, { $set: { messagePrivacy }, new: true });
  chat = await Chatroom.findOne({_id: req.params.id});
  res.status(200).json({data: chat , message: "Privacy updated", success: true });
  }
  else {
    return res
      .status(200)
      .json({ message: "You are not authorized to update this chatroom", success: false });
  }
})

//add another user to chatroom 
exports.addUserToChatroom = AsyncHandler(async (req, res, next) => { 
  const user = req.user;
  const {members} = req.body;
  const otherUser = stringToObj(members);
  const chatroom = req.params.id;
  let chat ;
  chat = await Chatroom.findOne({chatroom , members: { $in: [user._id]}});  
  // console.log(chat, 'chat')
  if(chat){
    const isUser = chat.members.find(member => member.toString() === otherUser.toString());
    if(!isUser){
      chat.members.push(otherUser);
      await chat.save();
      return res
        .status(200)
        .json({ data: chat, message: "user added to chatroom", success: true });
    }
    else {
      return res
        .status(200)
        .json({ message: "user already added to chatroom", success: false });
    }
  }
  else {
    return res
      .status(200)
      .json({ message: "Chatroom not found", success: false });
  }
});

//make admin in chatroom
exports.makeAdmin = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const {subAdmins} = req.body;
  const chatroom = req.params.id;
  let chat ;
  chat = await Chatroom.findOne({chatroom , members: { $in: [user._id]}});
  // console.log(chat,chat.admin, 'chat')
  if(Object.toString(chat.admin) === Object.toString(user._id) || Object.toString(chat.subAdmins) === Object.toString(user._id)){
    const Mem = stringToObj(subAdmins); 
    chat.subAdmins.push(...Mem);
    await chat.save();
    chat = await Chatroom.findOne({chatroom , members: { $in: [user._id]}});
    return res
      .status(200)
      .json({ data: chat, message: "Admin has been made", success: true });
  }
  else {
    return res
      .status(200)
      .json({ message: "You are not authorized to make admin", success: false });
  }
});

//remove admin from chatroom
exports.removeAdmin = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const {subAdmins, admin} = req.body;
  const chatroom = req.params.id;
  let chat ;
  chat = await Chatroom.findOne({chatroom , members: { $in: [user._id]}});
  if (chat){
    if (subAdmins){
      if(Object.toString(chat.admin) === Object.toString(user._id) || Object.toString(chat.subAdmins) === Object.toString(user._id)){
        const Mem = stringToObj(subAdmins);
        // console.log(Mem, 'members1')
        chat.subAdmins.pull(...Mem);
        await chat.save();
        chat = await Chatroom.findOne({chatroom , members: { $in: [user._id]}});
        return res
          .status(200)
          .json({ data: chat, message: "User has been removed as an admin", success: true });
      }
      else {
        return res
          .status(200)
          .json({ message: "You are not authorized to remove admin", success: false });
      }
    }
    else if (admin){
      if(Object.toString(chat.subAdmins) === Object.toString(user._id)){
        const remove = await Chatroom.updateOne({$unset: {admin: ""}});
        await chat.save();
        chat = await Chatroom.findOne({chatroom , members: { $in: [user._id]}});
        return res
          .status(200)
          .json({ data: chat, message: "User has been removed as an admin", success: true });
      }
      else {
        return res
          .status(200)
          .json({ message: "You are not authorized to remove admin", success: false });
      }
    }
  }
  else {
    return res
      .status(200)
      .json({ message: "Chatroom not found", success: false });
  }
});

//delete chatRoom by id
exports.deleteChatroom = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  let isChat = await Chatroom.findOne({ _id: req.params.id});
  // return res.json({ prev });
  if(!isChat) return res.status(400).json({ message: "Chatroom not found", success: false });
  if (isChat.members.length > 2) {
    // const deleteChats = await Chatroom.deleteOne();
    // isChat.delete[user._id] = true;
    // await isChat.save();
    const deleteChat = await Chatroom.updateOne(
      { _id: req.params.id },
      { $set: { delete: { ...isChat.delete, [user._id]: true } } }
    );
    if (deleteChat) {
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
    }
    isChat = await Chatroom.findOne({ _id: req.params.id });
    // console.log(isChat.members.length, "isChat");
    if (isChat.members.length === 0) {
      await isChat.remove();
    }
    isChat.members.map((id) => {
      socket.emit(`chatDelete/${id}`, isChat);
    });
    return res
      .status(200)
      .json({ data: isChat, message: "ChatRoom Deleted", success: true });
  } else {
    const deleteChat = await Chatroom.updateOne(
      { _id: req.params.id },
      { $set: { delete: { ...isChat.delete, [user._id]: true } } }
    );
    if (deleteChat) {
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
    }
    isChat = await Chatroom.findOne({ _id: req.params.id });
    // console.log(isChat.members.length, "isChat");
    if (Object.keys(isChat.delete).length > 1) {
      await isChat.remove();
    }
    isChat.members.map((id) => {
      socket.emit(`chatDelete/${id}`, isChat);
    });
    return res
      .status(200)
      .json({ data: isChat, message: "ChatRoom Deleted", success: true });

  }
});

// pin or unpinned chatroom by id
exports.pinChatroom = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  let chat ;
  chat = await Chatroom.findOne({_id:Types.ObjectId(req.params.id) , members: { $in: [user._id]}});
  if (chat){
   if (chat.pin === false){
    chat.pin = true;
    await chat.save();
    chat = await Chatroom.findOne({_id:Types.ObjectId(req.params.id) , members: { $in: [user._id]}});
    return res
      .status(200)
      .json({ data: chat, message: "ChatRoom has been pinned", success: true });
   }
    else {
      chat.pin = false;
      await chat.save();
      chat = await Chatroom.findOne({_id:Types.ObjectId(req.params.id) , members: { $in: [user._id]}});
      return res
        .status(200)
        .json({ data: chat, message: "ChatRoom has been unpinned", success: true });
    }
  }
  else {
    return res
      .status(200)
      .json({ message: "Chatroom not found", success: false });
  }
});

//archive or unarchive chatroom by id 
exports.archiveChatroom = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  let chat ;
  chat = await Chatroom.findOne({_id:Types.ObjectId(req.params.id) , members: { $in: [user._id]}});
  if (chat){
   if (chat.archive === false){
    chat.archive = true;
    await chat.save();
    chat = await Chatroom.findOne({_id:Types.ObjectId(req.params.id) , members: { $in: [user._id]}});
    return res
      .status(200)
      .json({ data: chat, message: "Chatroom has been archived", success: true });
   }
    else {
      chat.archive = false;
      await chat.save();
      chat = await Chatroom.findOne({_id:Types.ObjectId(req.params.id) , members: { $in: [user._id]}});
      return res
        .status(200)
        .json({ data: chat, message: "Chatroom has been unarchived", success: true });
    }
  }
  else {
    return res
      .status(200)
      .json({ message: "Chatroom not found", success: false });
  }
});

//get archived chat
exports.getArchivedChat = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const chat = await Chatroom.find({members: { $in: [user._id]}, archive: true});
  return res
    .status(200)
    .json({ data: chat, message: "Found Successfully", success: true });

});


exports.getChatRoomsByUser = AsyncHandler(async (user) => {
  const chats = await Chatroom.find({ members: { $in: [user._id] } }).populate([
    { path: "members", select: "fullName uploadImage" },
    { path: "lastMessageBy", select: "fullName" },
  ]);
  return chats;
});

exports.getMessagesByUser = AsyncHandler(async (id) => {
  const chatroom = id;
  const messages = await Message.find({ chatroom: chatroom }).populate({
    path: "user",
    select: "fullName uploadImage",
  });
  return messages;
});

exports.readMessage = AsyncHandler(async (data) => {
  const { chatroomId, userId } = data;
  if (!chatroomId && userId) {
    return "missing credentials";
  } else {
    const chatroom = await Chatroom.findOne({ _id: chatroomId });
    if (chatroom.readCount && Object.keys(chatroom.readCount).length > 0) {
      // chatroom.readCount[userId] = 0
      let reads = { ...chatroom.readCount };
      delete reads[userId];
      // await chatroom.save();
      let updated = await Chatroom.updateOne(
        { _id: chatroomId },
        { readCount: JSON.parse(JSON.stringify(reads)) },
        { new: true, upsert: true }
      );
      const mychat = await Chatroom.findOne({ _id: chatroomId }).populate([
        { path: "members", select: "fullName uploadImage" },
        { path: "lastMessageBy", select: "fullName" },
      ]);
      // console.log(chatroom, 'mychat hai')
      return mychat;
    }
  }
});

exports.getNotification = AsyncHandler(async (user) => {
  const notifications = await Notification.find({ notifyTo: user._id });
  if (notifications.length) return notifications;
  else "No Notifications";
});


function stringToObj(data) {
  try {
    if( typeof data === 'string')
     return JSON.parse(data)
     else return data
  } catch (error) {
    throw new Error("Pass a valid string ")
  }

}