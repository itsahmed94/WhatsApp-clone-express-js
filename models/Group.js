const mongoose = require("mongoose");
const validator = require("validator");
const Schema = mongoose.Schema;

const GroupSchema = new Schema(
  {
    groupMembers: {
      type: [
        {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },
      ],
    },

    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    
   
    

  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }

  }
);


const Group = new mongoose.model("Group", GroupSchema);

module.exports = Group;
