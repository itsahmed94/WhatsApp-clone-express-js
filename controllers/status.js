const { AsyncHandler } = require("../middlewares/async");
const User = require("../models/User");
const jwt = require("jsonwebtoken");
const Status = require("../models/Status");
const { Types } = require("mongoose");
const moment = require("moment")
const ErrorResponse = require("../utils/errorResponse");
const { createIndexes } = require("../models/User");



//create status
exports.createStatus = AsyncHandler(async (req, res, next) => {
    const {fileUpload , description, background, fontFamily} = req.body;
    const {isCustomStatus} = req.where || {};
    let isStatus = true ;
    if(isCustomStatus){
        isStatus = false;
    }
    if(isCustomStatus === true){
        let status = new Status({
            user: req.user._id,
            description,
            isCustomStatus,
            background,
            fontFamily,
            tokens: [],
        });
        // console.log(status,"status")
        // const token = jwt.sign(
        //     {
        //       id: status._id,
        //     },
        //     process.env.JWT_SECRET,
        //     // {
        //     //   expiresIn: "24h",
        //     //             }
        //   );
        //   if (status.tokens) {
        //     if (!status.tokens.includes(token)) status.tokens = [...status.tokens, token];
        //   } else {
        //     status.tokens = [token];
        //   }
          await status.save();
          let data = { ...status._doc };
          // delete data.tokens;
          res.status(201).json({
              success: true,
              data: data,
              // token,
              message: `${isCustomStatus ? "CustomStatus" : "Status"} created successfully`
          });
    }
    else {
        let status = new Status({
            user: req.user._id,
            description,
            fileUpload,
            isStatus,
            tokens: [],
        });
        if (req.files.length > 0) {
            let path = [];
            req.files.forEach(function (files, index, arr) {
              path.push(files.path);
            });
            status.fileUpload = path;
            
          }
          // const token = jwt.sign(
          //   {
          //     id: status._id,
          //   },
          //   this.JWT_SECRET,
          //   // {
          //   //     expiresIn: "1h",
          //   // }
          // );
          // if (status.tokens) {
          //   if (!status.tokens.includes(token)) status.tokens = [...status.tokens, token];
          // } else {
          //   status.tokens = [token];
          // }
          await status.save();
          let data = { ...status._doc };
          // delete data.tokens;
          res.status(201).json({
              success: true,
              data: data,
              // token,
              message: `${isCustomStatus ? "CustomStatus" : "Status"} created successfully`
          });
    }
        

});

//get all status
exports.getAllStatus = AsyncHandler(async (req, res, next) => {
    // const statusList = await Status.find({$ne: {user: Types.ObjectId(req.user._id) }}).populate({path:"user", select: "fullName"});
    // res.status(200).json({
    //     success: true,
    //     data: statusList,
    //     message: "Status List fetched successfully" 
    // });
  const currentTime = moment().utc(false)
  .subtract(24,'hours' )
  const statusList = await Status.aggregate([

  {
    $match: {
      user: { $ne: Types.ObjectId(req.user._id) },
      createdAt: { $gte: currentTime.toDate() }
    }
  },
  {
    $lookup: {
      from: "users",
      let: {
        userId: "$user",
      },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                {
                  $eq: ["$_id", "$$userId"],
                },
              ],
            },
          },
        },
        {
            $project: {
                fullName: 1,
                uploadImage : 1,
        },
    },
    // {
    //   $group: {
    //     _id: "$_id",
    //     fullName: { $first: "$fullName" },
    //   },
      
    // },
      ],
      as: "user",
      
    },
    
  },
  {
    $unwind: "$user",
  },
  
]);

res.status(200).json({
  success: true,
  data: statusList,
  message: "Status List fetched successfully" 
});

});

//get status by id
exports.getStatusById = AsyncHandler(async (req, res, next) => {
    const user = req.user;
    let status;
    const currentTime = moment().utc(false)
    .subtract(24,'hours' )
    status = await Status.findOne({_id:Types.ObjectId(req.params.id) , createdAt: {$gte: currentTime.toDate()}})
    // console.log(currentTime,"status")
    if(!status) return next(new ErrorResponse(`Status not found with id of ${req.params.id}`, 404));
    if(status && !status.seenBy.includes(user._id) && status.user.toString() !== user._id.toString()){
        const seenStatus = await Status.updateOne({_id: Types.ObjectId(req.params.id)}, {$push : {seenBy: [user._id]}});
        status = await Status.findOne({_id: Types.ObjectId(req.params.id)}).populate([{path:"user", select: "fullName uploadImage"},{path:"seenBy", select: "fullName"},{path:"seenCount"}]);
        return res.status(200).json({
            data: status,
            success: true,
            message: "Status fetched successfully"
        });
    }
    else {
      status = await Status.findOne({_id: Types.ObjectId(req.params.id)}).populate([{path:"user", select: "fullName"},{path:"seenBy", select: "fullName"},{path:"seenCount"}]);
      return res.status(200).json({
          data: status,
          success: true,
          message: "Status fetched successfully"
      });
  }
});

//get user's status 
exports.getUserStatus = AsyncHandler(async (req, res, next) => {
    const user = req.user;
    const currentTime = moment().utc(false)
    .subtract(24,'hours' )
    const status = await Status.find({user: user._id, createdAt: {$gte: currentTime.toDate()}}).populate({path:"user", select: "fullName uploadImage"});
    if(status.length > 0){
        res.status(200).json({
            success: true,  
            data: status,
            message: "Status fetched successfully"
        });
    }
    else {
        res.status(200).json({
            success: true,
            message: "No status found"
        });
    }
  });

//delete status by id 
exports.deleteStatusById = AsyncHandler(async (req, res, next) => {
    const status = await Status.findOne({_id:Types.ObjectId(req.params.id), user: req.user._id});
    if(!status) return next(new ErrorResponse(`Status not found with id of ${req.params.id}`, 404));
    await Status.deleteOne({_id: Types.ObjectId(req.params.id)});
    res.status(200).json({
        success: true,
        message: "Status deleted successfully"
    });
});

