const {AsyncHandler} = require ('../middlewares/async');
const Group = require ('../models/Group');
const User = require("../models/User");
const ErrorResponse = require("../utils/errorResponse");


// create group
exports.createGroup = AsyncHandler(async (req, res, next) => {
    const { groupMembers} = req.body;
    const currUser = req.user;
    const allMem = stringToObj(groupMembers); 
    // console.log(allMem, 'allMem')
    if (!allMem || (typeof allMem === 'object' && allMem.length === 1)) {
      return res.status(200).json({ success: false, error: 'Please select at least 1 member for group' }) 
    }
        groupMem = new Group({
        groupMembers: allMem,
        admin: currUser._id.toString(),
         });
      
    await groupMem.save();
    res.status(201).json({ data: groupMem, message: "Request Submitted", success: true });
  });
  
  //get group
  exports.getGroup = AsyncHandler(async (req, res, next) => {
    const user = req.user;
    if (user) {
      const groups = await Group.find({ groupMembers: { $in: [user._id] },
      }).populate([
        { path: "groupMembers", select: "fullName uploadImage" },
        { path: "admin", select: "fullName" },
      ]);
      if (groups.length > 0) {
        return res
          .status(200)
          .json({ data: groups, message: "All Groups Found Successfully", success: true });
      } else {
        return res
          .status(200)
          .json({ message: "No group Found", success: false });
      }
    } else {
      return res.status(400).json({
        success: false,
        message: "no user found",
      });
    }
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