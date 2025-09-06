const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const StatusSchema = new Schema(
  {
    user: {
        type: mongoose.Schema.Types.ObjectId,
        required: "User is required!",
        ref: "User",
      },

    description: {
      type: String,
      default: null
    },

    fontFamily:{
        type:String,
        default:null
    },

    background: {
      type: String,
      default: null
    },

    isStatus: {
        type: Boolean,
        default: false,
      },
    
    isCustomStatus: {
        type: Boolean,
        default: false,
    },

    fileUpload: [
        {
            type: String,
            default: null
        }
        ],

    seenBy: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        }
      ],
      default: []
    },


    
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

StatusSchema.virtual("seenCount", {
  ref: "User",
  localField: "seenBy",
  foreignField: "_id",
  count: true
});

module.exports = mongoose.models.Status || mongoose.model("Status", StatusSchema);