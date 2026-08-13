const mongoose = require ("mongoose");
const bcrypt = require("bcryptjs")


const userSchema = new mongoose.Schema({
    fullName:{
        type: String,
        required:true,
        trim: true,
    },
    email:{
        type: String,
        unique:true,
        required: true,
     lowercase: true,
        trim:true,
    },
    phoneNumber:{
        type: String,
        trim: true,
    },
    password: {
        type: String,
        required: true,
        select: false,
       
    },

     createdAt: {
    type: Date,
    default: Date.now,
  },
  resetPasswordToken: {
  type: String,
  default: null,
},

resetPasswordExpires: {
  type: Date,
  default: null,
},
emailVerified: {
  type: Boolean,
  default: false,
},

emailVerificationToken: {
  type: String,
  default: null,
},

emailVerificationExpires: {
  type: Date,
  default: null,
},

});

userSchema.pre("save", async function () {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});
userSchema.methods.comparePassword = async function (candidatePassword) {
 return await bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model("User", userSchema);
module.exports = User;




