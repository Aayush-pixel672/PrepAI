const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    unique: [true, "Username already exists"],
    required: [true, "Username is required"],
  },

  email: {
    type: String,
    unique: [true, "Email already exists"],
    required: [true, "Email is required"],
    lowercase: true,
    trim: true,
  },

  password: {
    type: String,
    required: [true],
  },

  isEmailVerified: {
    type: Boolean,
    default: false,
  },

  otp: {
    type: String,
    default: null,
  },

  otpExpires: {
    type: Date,
    default: null,
  },
  otpAttempts: {
    type: Number,
    default: 0,
  },

  otpLastSentAt: {
    type: Date,
    default: null,
  },
});

const userModel = mongoose.model("users", userSchema);

module.exports = userModel;
