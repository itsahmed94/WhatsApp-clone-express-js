const { AsyncHandler } = require("../middlewares/async");
const User = require("../models/User");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const formData = require("form-data");
const ErrorResponse = require("../utils/errorResponse");
const _ = require("lodash");
const messageBird = require("messagebird")( process.env.MESSAGE_BIRD_API_KEY);  
const { Types } = require("mongoose");
const {generateOTP, message_Bird} = require("../middlewares/otp");

//register user
exports.userRegister = AsyncHandler(async (req, res, next) => {
  const {
    fullName,
    phone,
    uploadImage,
    description,
  } = req.body;

  const userAccount = await User.findOne({ phone })
  if (!userAccount) {
    const user = new User({
      fullName,
      phone,
      uploadImage,
      description,
      
    });
    //for single file upload
    if (req.file) {
      user.uploadImage = req.file.path;
    }
    // messageBird.messages.create(
    //   {
    //     originator: "MessageBird",
    //     recipients: [
    //       {
    //         phoneNumber: phone,
    //       },
    //     ],
    //     body: "Welcome to MessageBird",
    //   },
    // ).then(message => {
    //   console.log(message);

    // }).catch(err => {
    //   console.log(err);
    // })
    const token = jwt.sign(
      {
        id: user._id,
      },
      process.env.JWT_SECRET,
      // {
      //   expiresIn: "7d",
      // }
    );
    if (user.tokens) {
      if (!user.tokens.includes(token)) user.tokens = [...user.tokens, token];
    } else {
      user.tokens = [token];
    }
    // await message_Bird ({contactNumber: user.phone}, next);
    let result = await user.save();
    let data = { ...user._doc };
    delete data.tokens;
    return res.status(201).json({
      data: data,
      token,
      message: "Registered Successfully",
      success: true,
    });
    
  } 

  // messageBird.verify.create(phone, { template : "Your verification code is %token" }, (err, response) => {
  //   if (err) {
  //     return res.status(200).json({
  //       success: false,
  //       error: "Something went wrong please try again later",
  //     });
  //   } 
  else {
    const userAcc = await User.findOne({ phone }).select("+tokens");
    const token = userAcc.tokens[0];
    const data = { ...userAcc._doc };
    delete data.tokens;
    return res.status(201).json({
      data: data,
      token,
      message: "Registered Successfully",
      success: true,
    });
  }
});     

//user profile by Id
exports.userProfile = AsyncHandler(async (req, res, next) => {
  const user = await User.findOne({ _id: req.params.id});
  if (!user) {
    return next(new ErrorResponse("User not found", 404));
  }
      const data = { ...user._doc };
      return res.status(200).json({
      data: data,
      message: "User Profile Found Successfully",
      success: true,
      });
  
});

//get all user profile list
exports.getUserProfileList = AsyncHandler(async (req, res, next) => {
  const users = await User.find({}).select("+tokens");
  res
    .status(200)
    .json({ data: users, message: "Users Profile List Found Successfully", success: true });
});

// update Profile Photo
exports.updateProfilePhoto = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const updatedProfile = await User.updateOne(
    { _id: user._id.toString() },
    { $set: { uploadImage: req.file.path } }
  );
  const findProfile = await User.findOne({ _id: user._id });
  return res.status(201).json({
    data: findProfile,
    message: "Profile image has been updated",
    success: true,
  });
});

//update user name
exports.updateUserName = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const updatedProfile = await User.updateOne(
    { _id: user._id.toString() },
    { $set: { fullName: req.body.fullName } }
  );
  const findProfile = await User.findOne({ _id: user._id });
  return res.status(201).json({
    data: findProfile,
    message: "User name has been updated",
    success: true,
  });
});

//update user about
exports.updateUserDescription = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const updatedProfile = await User.updateOne(
    { _id: user._id.toString() },
    { $set: { description: req.body.description } }
  );
  const findProfile = await User.findOne({ _id: user._id });
  return res.status(201).json({
    data: findProfile,
    message: "User description has been updated",
    success: true,
  });
});

//update user phone number
exports.updateUserPhone = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const updatedProfile = await User.updateOne(
    { _id: user._id.toString() },
    { $set: { phone: req.body.phone } }
  );
  const findProfile = await User.findOne({ _id: user._id });
  return res.status(201).json({
    data: findProfile,
    message: "User phone number has been updated",
    success: true,
  });
});

//mute user 
exports.muteUser = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const findUser = await User.findOne( { _id: Types.ObjectId(req.params.id) , $in: {mute: { [user._id] :true}}});
  if(Types.ObjectId(findUser._id).toString() !== user._id.toString()){
  if(findUser.mute[user._id] === true){
    await User.updateOne(
      {_id: Types.ObjectId(req.params.id)}, { $set : { mute: {...findUser.mute,[user._id]: false } }} );
      const result = await User.findOne({ _id:  Types.ObjectId(req.params.id) });
    return res.status(201).json({
      data: result,
      message: "User has been unmuted",
      success: true,
    });
  }
  else {
    await User.updateOne(
      {_id: req.params.id}, { $set: { mute: {...findUser.mute,[user._id]: true } } }); 
      const result = await User.findOne({ _id: Types.ObjectId(req.params.id)});
    return res.status(201).json({
      data: result, 
      message: "User has been muted",
      success: true,
    });
  }
}
  else {
    return res.status(200).json({
      message: "You can not mute yourself",
      success: false,
    });
  }
});

//block user 
exports.blockUser = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const findUser = await User.findOne({ _id:req.params.id.toString()});
  if(findUser._id.toString() !== user._id.toString()){
  if(findUser.block[user._id] === true){
    await User.updateOne(
      {_id: req.params.id.toString()}, { $set : { block: {...findUser.block,[user._id.toString()]: false } }} );
      const result = await User.findOne({ _id:  req.params.id.toString() });
    return res.status(201).json({
      data: result,
      message: "User has been unblocked",
      success: true,
    });
  }
  else {
    await User.updateOne(
      {_id: req.params.id.toString()}, { $set: { block: {...findUser.block,[user._id.toString()]: true } } }); 
      const result = await User.findOne({ _id: req.params.id.toString()});
    return res.status(201).json({
      data: result, 
      message: "User has been blocked",
      success: true,
    });
  }
}
  else {
    return res.status(200).json({
      message: "You can not block yourself",
      success: false,
    });
  }
});

//update user about privacy
exports.updateUserAboutPrivacy = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const {aboutPrivacy} = req.body;
  await User.updateOne({_id: user._id},{$set: {aboutPrivacy: aboutPrivacy},new: true});
  const userProfile = await User.findOne({_id: user._id});
  return res.status(201).json({
    data: userProfile,
    message: "User about privacy has been updated",
    success: true,    
  });
});

//update user profile photo privacy
exports.updateUserProfilePhotoPrivacy = AsyncHandler(async (req, res, next) => {
  const user = req.user;
  const {profilePicPrivacy} = req.body;
  await User.updateOne({_id: user._id},{$set: {profilePicPrivacy: profilePicPrivacy},new: true});
  const userProfile = await User.findOne({_id: user._id});    
  return res.status(201).json({
    data: userProfile,
    message: "User profile photo privacy has been updated",
    success: true,
  });
});



// //register with google or apple
// exports.registerWithGoogleOrApple = AsyncHandler(async (req, res, next) => {
//   const { fullName, email, loginBy } = req.body;
//   if (!email)
//     return res
//       .status(200)
//       .json({ success: false, message: "email is required" });
//   if (!fullName && email) {
//     const getIndex = email.indexOf("@");
//     fullName = email.slice(0, getIndex);
//   }
//   const isUser = await User.findOne({ email });
//   if (!isUser){
//     const user = await User({
//       email,
//       loginBy,
//       fullName,
//     });
//     const token = jwt.sign({id: user._id }, this.JWT_SECRET, {
    
//       expiresIn: user.role === "user" ? "7d" : "1d",
    
//   });
//   if (user.tokens) {
//     if (!user.tokens.includes(token)) user.tokens = [...user.tokens, token];
//   } else {
//     user.tokens = [token];
//   }
//     const result = await user.save();
//     const data = result._doc
//     delete data.tokens;
//     return res.status(200).json({ success: true, data: {...data},token, message: "Registered Successfully" });
//   }
//   else {
//     const token = jwt.sign({ email: isUser.email, id: isUser._id }, this.JWT_SECRET, {
    
//       expiresIn: isUser.role === "user" ? "7d" : "1d",
    
//   });
//   if (isUser.tokens) {
//     if (!isUser.tokens.includes(token)) isUser.tokens = [...isUser.tokens, token];
//   } else {
//     isUser.tokens = [token];
//   }
//     const result = await isUser.save();
//     const data = result._doc;
//     delete data.confirmPassword;
//     delete data.tokens;
//     return res
//       .status(200)
//       .json({data: {...data},token ,success: true, message: "Log in Successfully " });
//   }
// });

// //login users
// exports.loginUsers = AsyncHandler(async (req, res, next) => {
//   const { email, password } = req.body;
//   const loginUser = await User.findOne({ email })
//     .select("+password +tokens")
//     .populate([
//       {
//         path: "followers",match: {status: "accepted"}
//       },
//       { path: "followings", match: {status: "accepted"} },
//     ]);

//   if (!loginUser) {
//     return res.status(200).json({ success: false, error: "Invalid email" });
//   }
//   const isValid = await bcrypt.compare(password, loginUser.password);

//   if (!isValid) {
//     return res.status(200).json({ success: false, error: "Invalid password" });
//   }
//   if (loginUser.status === "active") {
//     // the username, password combination is successful
//     const token = jwt.sign(
//       {
//         id: loginUser._id,
//         email: loginUser.email,
//       },
//       this.JWT_SECRET,
//       {
//         expiresIn: loginUser.role === "user" ? "7d" : "1d",
//       }
//     );
//     // console.log(loginUser)
//     if (loginUser.tokens) {
//       if (!loginUser.tokens.includes(token))
//         loginUser.tokens = [...loginUser.tokens, token];
//     } else {
//       loginUser.tokens = [token];
//     }
//     const result = await loginUser.save();
//     const data = result._doc;
//     data.password = undefined;
//     delete data.tokens;
//     const pins = await Pin.aggregate([
//       {
//         $match: {
//           user: loginUser._id,
//           __t: { $eq: "main-pin" },
//         },
//       },
//       {
//         $lookup: {
//           from: "categories",
//           let: {
//             categoryId: "$category",
//           },
//           pipeline: [
//             {
//               $match: {
//                 $expr: {
//                   $and: [
//                     {
//                       $eq: ["$_id", "$$categoryId"],
//                     },
//                     {
//                       $eq: ["$isHide", false],
//                     },
//                   ],
//                 },
//               },
//             },
//           ],
//           as: "category",
//         },
//       },
//       {
//         $unwind: "$category",
//       },
//       {
//         $match: {
//           category: { $ne: "null" },
//         },
//       },
//     ]);
//     return res.status(200).json({
//       success: true,
//       data: {
//         ...data,
//         followings: result.followings,
//         followers: result.followers,
//         TotalPins: pins.length,
//       },
//       token,
//       message: "log-in-successfully",
//     });
//     // res.status(200).json({ data: loginUser, message: "log-in", success: true });
//   } else {
//     return res.status(200).json({
//       success: false,
//       message:
//         "You Can't Log-In Please Contact To Your Admin on this Email address: superadmin@gmail.com",
//     });
//   }
// });

// //logging out
// exports.logOut = AsyncHandler(async (req, res, next) => {
//   const currentUser = await User.findOne({ _id: req.user._id }).select(
//     "+tokens +fcmToken"
//   );
//   currentUser.tokens = [];
//   currentUser.fcmToken = [];
//   await currentUser.save();
//   res.status(200).json({ message: "Log-out", success: true });
// });

// //password change
// exports.changePassword = AsyncHandler(async (req, res, next) => {
//   const { password: prevPassword, newPassword } = req.body;
//   let userId = req.user._id;
//   const user = await User.findById(userId).select("+password");
//   const isMatched = await bcrypt.compare(prevPassword, user.password);
//   // console.log(isMatched, "matched");
//   if (!isMatched)
//     return res.status(200).json({
//       success: false,
//       message: "current password not match",
//     });

//   const password = await bcrypt.hash(newPassword, 10);
//   await User.updateOne({ _id: userId }, { $set: { password } });
//   res.status(201).json({ message: "password changed", success: true });
// });

// //user profile by id with privacy condition
// exports.getUserProfileById = AsyncHandler(async (req, res, next) => {
//   const user = req.user;
//   const findUserProfile = await User.findOne({
//     _id: req.params.id,
//     status: "active",
//   }).populate([
//     {
//       path: "followers", match: {status: "accepted"}
//     },
//     { path: "followings", match: {status: "accepted"} },
//     { path: "following", match: { follower: user._id } },
//     {path: "chatroom",match:{$and:[{members:user._id},{members:req.params.id}]}},
//   ]);

//   const self = user._id.toString() === req.params.id;
//   // console.log(self,'self' , user._id , findUserProfile._id)
//   const pins = await Pin.aggregate([
//     {
//       $match: {
//         user: findUserProfile._id,
//         __t: { $eq: "main-pin" },
//       },
//     },
//     {
//       $lookup: {
//         from: "categories",
//         let: {
//           categoryId: "$category",
//         },
//         pipeline: [
//           {
//             $match: {
//               $expr: {
//                 $and: [
//                   {
//                     $eq: ["$_id", "$$categoryId"],
//                   },
//                   !self ? { $eq: ["$isHide", false] }:{},
//                 ],
//               },
//             },
//           },
//         ],
//         as: "category",
//       },
//     },
//     {
//       $unwind: "$category",
//     },
//     {
//       $match: {
//         category: { $ne: "null" },
//       },
//     },
//     {
//       $lookup: {
//         from: "users",
//         let: {
//           userId: "$user",
//         },
//         pipeline: [
//           {
//             $match: {
//               $expr: {
//                 $eq: ["$_id", "$$userId"],
//               },
//             },
//           },
//         ],
//         as: "user",
//       },
//     },
//     {
//       $unwind: "$user",
//     },
//   ]);
//   const bucketPins = await AddPin.aggregate([
//     {
//       $match: {
//         user: findUserProfile._id,
//         __t: { $ne: "main-pin" },
//         isBucket: true,
//         isDraft: false,
//       },
//     },
//     {
//       $lookup: {
//         from: "categories",
//         let: {
//           categoryId: "$category",
//         },
//         pipeline: [
//           {
//             $match: {
//               $expr: {
//                 $and: [
//                   {
//                     $eq: ["$_id", "$$categoryId"],
//                   },
//                   !self ? { $eq: ["$isHide", false] }:{},
//                 ],
//               },
//             },
//           },
//         ],
//         as: "category",
//       },
//     },
//     {
//       $unwind: "$category",
//     },
//     {
//       $match: {
//         category: { $ne: "null" },
//       },
//     },
//     {
//       $sort: { createdAt: -1 },
//     },
//     {
//       $lookup: {
//         from: "users",
//         let: {
//           userId: "$user",
//         },
//         pipeline: [
//           {
//             $match: {
//               $expr: {
//                 $eq: ["$_id", "$$userId"],
//               },
//             },
//           },
//         ],
//         as: "user",
//       },
//     },
//     {
//       $unwind: "$user",
//     },
//   ]);

//   const totalPins = await Pin.aggregate([
//     {
//       $match: {
//         user: findUserProfile._id,
//         __t: { $eq: "main-pin" },
//       },
//     },
//     {
//       $lookup: {
//         from: "categories",
//         let: {
//           categoryId: "$category",
//         },
//         pipeline: [
//           {
//             $match: {
//               $expr: {
//                 $and: [
//                   {
//                     $eq: ["$_id", "$$categoryId"],
//                   },
//                   {
//                       $eq: ["$isHide", false],
//                     },
//                 ],
//               },
//             },
//           },
//         ],
//         as: "category",
//       },
//     },
//     {
//       $unwind: "$category",
//     },
//    {
//         $match: {
//           category: { $ne: "null" },
//         },
//       },
//   ]);

//   // const findUserProfile = await User.findOne({ _id: req.params.id , status: "active"}).populate([{
//   //   path:'followers'
//   // }, {path:'followings'},{path: 'following',match:{follower: user._id}}, {path: 'totalPins'},{path: 'Pins',match:{ "category": {$ne: null}}, populate:({path: 'category',match:{"isHide": false}, select: 'name'})}])
//   if (findUserProfile !== null) {
//     if (findUserProfile.profilePrivacy === "public") {
//       return res.status(200).json({
//         success: true,
//         data: {
//           ...findUserProfile._doc,
//           bucketPins,
//           pins,
//           followings: findUserProfile.followings,
//           followers: findUserProfile.followers,
//           following: findUserProfile.following,
//           chatroom: findUserProfile.chatroom,
//           TotalPins: totalPins.length,
//         },
//         // data: findUserProfile,
//         message: "profile found successfully",
//       });
//     }
//     if (findUserProfile.profilePrivacy === "only_followers") {
//       const checkFollow = await Following.findOne({
//         userId: findUserProfile._id.toString(),
//         follower: user._id,
//       });
//       if (checkFollow !== null) {
//         return res.status(200).json({
//           success: true,
//           data: {
//             ...findUserProfile._doc,
//             bucketPins,
//             pins,
//             followings: findUserProfile.followings,
//             followers: findUserProfile.followers,
//             following: findUserProfile.following,
//             chatroom: findUserProfile.chatroom,
//             TotalPins: totalPins.length,
//           },
//           message: "profile found successfully",
//         });
//       } else {
//         const userDetails = await User.findOne(findUserProfile)
//           .select("fullName uploadImage")
//           .populate([
//             {
//               path: "followers", match: {status: "accepted"}
//             },
//             { path: "followings", match: {status: "accepted"} },
//             { path: "following", match: { follower: user._id } },
//           ]);

//         return res.status(200).json({
//           data: {
//             ...userDetails._doc,
//             followings: userDetails.followings,
//             followers: userDetails.followers,
//             following: findUserProfile.following,
//             chatroom: findUserProfile.chatroom,
//             TotalPins: totalPins.length,
//           },
//           success: true,
//           message: "you are not follower of this profile",
//         });
//       }
//     }
//     if (findUserProfile.profilePrivacy === "private") {
//       const userDetails = await User.findOne(findUserProfile)
//         .select("fullName uploadImage ")
//         .populate([
//           {
//             path: "followers", match: {status: "accepted"}
//           },
//           { path: "followings" , match: {status: "accepted"}},
//           { path: "following", match: { follower: user._id } }
//         ]);
//       return res.status(200).json({
//         data: {
//           ...userDetails._doc,
//           followings: userDetails.followings,
//           followers: userDetails.followers,
//           following: findUserProfile.following,
//           chatroom: findUserProfile.chatroom,
//           TotalPins: totalPins.length,
//         },
//         success: true,
//         message: "user profile is private",
//       });
//     }
//   } else {
//     return res
//       .status(200)
//       .json({ success: false, message: "no profile found" });
//   }
// });

// //forgot password
// // exports.forgotPassword = AsyncHandler(async (req, res, next) => {
// //   const { email } = req.body;
// //   const user = req.user;
// //   const isEmail = await User.findOne({ email });
// //   if (!isEmail) {
// //     return res
// //       .status(200)
// //       .json({ success: false, message: "user with this email does not exist" });
// //   }
// //   const token = jwt.sign({ _id: user._id }, process.env.RESET_PASSWORD_KEY, {
// //     expiresIn: "20m",
// //   });
// //   const data = {
// //     from: "noreply@hello.com",
// //     to: email,
// //     subject: "Account Activation Link",
// //     html: `<h2>Please click on given link to reset to password</h2>
// //                <p>${process.env.CLIENT_URL}/resetpassword/${token}</p>`,
// //   };
// //   const resetPass = await user.updateOne({ resetLink: token });
// //   if (!resetPass) {
// //     return res
// //       .status(200)
// //       .json({ success: false, message: "reset password link error" });
// //   } else {
// //     // console.log(mg)
// //     try {
// //       const result = await sgMail.send(data);
// //       return res.status(200).json({
// //         data: result,
// //         success: true,
// //         message: "Email has been sent, kindly follow the instructions",
// //       });
// //     } catch (error) {
// //       console.log("errror ", error);
// //       return res.status(200).json({
// //         success: false,
// //         message: "reset password link error",
// //       });
// //     }
// //     //  function (error,body){
// //     //   if(error) {
// //     //     return res.status(200).json({
// //     //       success: false, message: "reset password link error"
// //     //     })
// //     //   }
// //     //   return res.status(200).json({data: result ,success: true, message: "Email has been sent, kindly follow the instructions" })
// //     // }
// //     // )
// //   }
// // });

// //forgot password
// exports.forgotPassword = (req, res) => {
//   const { email } = req.body;
//   User.findOne({ email }, (err, user) => {
//     if (err || !user) {
//       return res.status(200).json({
//         success: false,
//         message: "User with that email does not exist",
//       });
//     }
//     const token = jwt.sign({ _id: user._id }, process.env.JWT_RESET_PASSWORD, {
//       expiresIn: "1d",
//     });
//     const emailData = {
//       from: "ahmed94.shabbir@gmail.com",
//       to: email,
//       subject: `Password Reset Link`,
//       html: `<p>Please use the following link to reset your password,</p>
//         <a href="${process.env.CLIENT_URL}/forget-password/${token}">${process.env.CLIENT_URL}/forget-password/${token}</a>
//         <hr />
//         <p>This email contain sensitive information</p>
//         <p>${process.env.CLIENT_URL}</p>
//         `,
//     };
//     return user.updateOne({ resetLink: token }, (err, user) => {
//       if (err) {
//         console.log("RESET PASSWORD LINK ERROR", err);
//         return res.status(200).json({
//           success: false,
//           message: "Database connection error on user forgot password request",
//         });
//       } else {
//         sgMail
//           .send(emailData)
//           .then((sent) => {
//             console.log("Email has been sent", sent);
//             return res.status(200).json({
//               success: true,
//               message: `Email has been sent to ${email}. Follow the instructions to activate your account`,
//             });
//           })
//           .catch((err) => {
//             return res.status(200).json({
//               success: false,
//               message: "Invalid Email Address",
//             });
//           });
//       }
//     });
//   });
// };
// //reset password
// exports.resetPassword = (req, res) => { 
//   const {resetLink, resetPassword } = req.body;
//   if (resetLink) {
//     jwt.verify(resetLink, process.env.JWT_RESET_PASSWORD, (err, decoded) => {
//       if (err) {
//         return res.status(200).json({
//           success: false,
//           message: "Expired link. Try again",
//         });
//       } else {
//         User.findOne({ resetLink }, (err, user) => {
//           if (err) {
//             return res.status(200).json({
//               success: false,
//               message: "Error processing request",
//             });
//           }
//           if (!user) {
//             return res.status(200).json({
//               success: false,
//               message: "Account with that link does not exist",
//             });
//           }
//           bcrypt.genSalt(10, (err, salt) => {
//             bcrypt.hash(resetPassword, salt, (err, hash) => {
//               if (err) {
//                 return res.status(200).json({
//                   success: false,
//                   message: "Error processing request",
//                 });
//               }
//               user.password = hash;
//               user.resetLink = "";
//               user.save((err, user) => {
//                 if (err) {
//                   return res.status(200).json({
//                     success: false,
//                     message: "Error processing request",
//                   });
//                 }
//                 return res.status(200).json({
//                   success: true,
//                   message: "Password has been reset",
//                 });
//               });
//             });
//           });
//         });
//       }
//     });
//   } else {
//     return res.status(200).json({
//       success: false,
//       message: "Expired link. Try again",
//     });
//   }
// };

// // update Profile
// exports.updateProfile = AsyncHandler(async (req, res, next) => {
//   const user = req.user;

//   const updatedProfile = await User.updateOne(
//     { _id: user._id.toString() },
//     { $set: { uploadImage: req.file.path } }
//   );
//   const findProfile = await User.findOne({ _id: user._id });
//   return res.status(201).json({
//     data: findProfile,
//     message: "Profile image has been updated",
//     success: true,
//   });
// });

// //update receiving message only
// exports.updateMessagePrivacy = AsyncHandler(async (req, res, next) => {
//   const user = req.user;
//   const { receiveMessageOnly } = req.body;
//   const messageUpdate = await User.updateOne(
//     { _id: user._id.toString() },
//     { $set: { receiveMessageOnly } },
//     { runValidators: true }
//   );
//   const findProfile = await User.findOne({ _id: user._id });
//   return res.status(201).json({
//     data: findProfile,
//     message: "Message Privacy has been updated",
//     success: true,
//   });
// });

// //update profile privacy
// exports.updateProfilePrivacy = AsyncHandler(async (req, res, next) => {
//   const user = req.user;
//   const { profilePrivacy } = req.body;
//   const profileUpdate = await User.updateOne(
//     { _id: user._id.toString() },
//     { $set: { profilePrivacy } },
//     { runValidators: true }
//   );
//   const findProfile = await User.findOne({ _id: user._id });
//   return res.status(201).json({
//     data: findProfile,
//     message: "Profile Privacy has been updated",
//     success: true,
//   });
// });

// //update notification toggle
// exports.updateNotificationToggle = AsyncHandler(async (req, res, next) => {
//   const user = req.user;
//   const { isNotified } = req.body;
//   const profileUpdate = await User.updateOne(
//     { _id: user._id.toString() },
//     { $set: { isNotified } },
//     { runValidators: true }
//   );
//   const findProfile = await User.findOne({ _id: user._id });
//   return res.status(201).json({
//     data: findProfile,
//     message: "Notification Setting has been updated",
//     success: true,
//   });
// });

// //fcm token update
// exports.updateFcmToken = AsyncHandler(async (req, res, next) => {
//   const user = req.user;
//   const { fcmToken } = req.body;
//   const profileUpdate = await User.updateOne(
//     { _id: user._id.toString() },
//     { $set: { fcmToken } },
//     { runValidators: true }
//   );
//   const findProfile = await User.findOne({ _id: user._id });
//   return res.status(201).json({
//     data: {findProfile,fcmToken},
//     message: "FCM Token has been updated",
//     success: true,
//   });
// });


