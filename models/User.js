const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const UserSchema = new Schema(
  {
    fullName: {
      type: String,
      default: null,
    },

    uploadImage: {
      type: String,
      default: null,
    },

    phone: {
      type: Number,
      required: [true, 'Please Type your phone number'],
    },

    description: {
      type: String,
      default: null
    },

    mute: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    tokens: {
      type: [
        {
          type: String,
          // select:false,
          // default:''
        },
      ],
      select: false,
      default: [],
    },

    block: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },

    aboutPrivacy: {
      type: String,
      enum: ["everyone", "my_contacts", "my_contacts_excepts", "nobody"],
      default: "everyone",
    },

    profilePicPrivacy: {
      type: String,
      enum: ["everyone", "my_contacts", "my_contacts_excepts", "nobody"],
      default: "everyone",
    },

    // otpCode: {
    //   type: String,
    //   default: null,

    // }

  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
    },
    toObject: {
      virtuals: true,
    },
  }
);


module.exports = mongoose.models.User || mongoose.model("User", UserSchema);
