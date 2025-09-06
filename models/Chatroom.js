const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const ChatroomSchema = new Schema(
    {
        name: {
            type: String,
            default: null,
        },
        
        members: {
        type: [
          {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
          },
        ],
        default: []
        },

        readCount: {
          type: mongoose.Schema.Types.Mixed,
          default: {}
        },

        lastMessage: {
          type: String,
          default: null,
        },

        lastMessageBy: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          default: null
        },

        lastMessageAt: {
          type: Date,
          default: Date.now,
        },

        delete: {
          type: mongoose.Schema.Types.Mixed,
          default: {},
        },

        groupIcon: {
          type: String,
          default: null,
        },

        admin: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'User',
          default: null
        },

        subAdmins: {
          type: [
            {
              type: mongoose.Schema.Types.ObjectId,
              ref: "User",
            },
          ],
          default: []
        },

        groupInfo: {
          type: String,
          enum: ["allParticipants", "onlyAdmins"],
          default: "allParticipants",
        },
        
        messagePrivacy: {
          type: String,
          enum: ["onlyAdmins", "allParticipants"],
          default: "allParticipants",
        },

        description: {
          type: String,
          default: null
        },

        pin: {
          type: Boolean,
          default: false
        },

        archive : {
          type: Boolean,
          default: false
        }

  },
  { 
    timestamps: true ,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  }
);


ChatroomSchema.pre("remove", async function (next) {
  await mongoose.models.Message.deleteMany({ chatroom: this._id});
  // console.log("pre delete", this._id);
  
  next();
  // next(new ErrorResponse("not found "));
});

module.exports = mongoose.models.Chatroom || mongoose.model("Chatroom", ChatroomSchema);
  
// const Chatroom = mongoose.model("Chatroom", ChatroomSchema);

// module.exports = Chatroom;
