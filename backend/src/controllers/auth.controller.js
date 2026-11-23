const userModel = require("../models/user.model");
const bcrypt = require("bcryptjs");
const BlacklistModel = require("../models/Blacklist.model");
const jwt = require("jsonwebtoken");
const validator = require("validator");
const dns = require("dns").promises;
const crypto = require("crypto");
const { sendOtpEmail } = require("../services/email.service");
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
  maxAge: 24 * 60 * 60 * 1000,
};

async function isEmailDomainValid(email) {
  const domain = email.split("@")[1];
  try {
    const mxRecords = await dns.resolveMx(domain);
    if (mxRecords.length > 0) {
      return true;
    }
  } catch (err) {
    if (err.code !== "ENODATA") {
      return false;
    }
  }

  // MX record nahi hai toh A record check karenge
  try {
    const addresses = await dns.resolve4(domain);
    return addresses.length > 0;
  } catch (error) {
    try {
      const addresses = await dns.resolve6(domain);
      return addresses.length > 0;
    } catch {
      return false;
    }
  }
}
async function registerUserController(req, res) {
  const { username, email, password } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();
  if (!username?.trim() || !normalizedEmail || !password) {
    return res.status(400).json({
      message: "Please provide all required fields",
    });
  }
  if (!validator.isEmail(normalizedEmail)) {
    return res.status(400).json({
      message: "Please provide a valid email address",
    });
  }
  const isValidDomain = await isEmailDomainValid(normalizedEmail);

  if (!isValidDomain) {
    return res.status(400).json({
      message: "Email domain does not exist or cannot receive emails",
    });
  }
  const existingUser = await userModel.findOne({
    $or: [{ username }, { email: normalizedEmail }], // yaha pe har ek object ek condition ko batata hai
  });
  if (existingUser) {
    return res.status(400).json({ message: "User already exists" });
  }
  const hashedpassword = await bcrypt.hash(password, 10);
  const otp = crypto.randomInt(100000, 1000000).toString();

  const hashedOtp = await bcrypt.hash(otp, 10);

  const otpExpires = new Date(Date.now() + 5 * 60 * 1000);
  // iske baad ab hum ek user create karenge aur fir us user ke liye ek token
  const user = await userModel.create({
    username,
    email: normalizedEmail,
    password: hashedpassword,
    otp: hashedOtp,
    otpExpires,
    otpLastSentAt: new Date(),
  });
  await sendOtpEmail(normalizedEmail, otp);

  res.status(201).json({
    message: "OTP sent successfully. Please verify your email.",
    email: user.email,
  });
}

async function verifyEmailOtp(req, res) {
  const { email, otp } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!normalizedEmail || !otp) {
    return res.status(400).json({
      message: "Email and OTP are required",
    });
  }

  const user = await userModel.findOne({ email: normalizedEmail });

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  if (user.isEmailVerified) {
    return res.status(400).json({
      message: "Email is already verified",
    });
  }

  if (!user.otp || !user.otpExpires) {
    return res.status(400).json({
      message: "No active OTP found. Please request a new OTP.",
    });
  }

  if (user.otpExpires < new Date()) {
    return res.status(400).json({
      message: "OTP has expired. Please request a new OTP.",
    });
  }

  if (user.otpAttempts >= 5) {
    return res.status(429).json({
      message: "Maximum OTP attempts reached. Please request a new OTP.",
    });
  }

  const isOtpValid = await bcrypt.compare(otp.toString(), user.otp);

  if (!isOtpValid) {
    user.otpAttempts += 1;
    await user.save();

    return res.status(400).json({
      message: "Invalid OTP",
      attemptsLeft: 5 - user.otpAttempts,
    });
  }

  user.isEmailVerified = true;
  user.otp = null;
  user.otpExpires = null;
  user.otpAttempts = 0;
  user.otpLastSentAt = null;

  await user.save();

  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,{expiresIn: "1d"}
  );

  res.cookie("token", token, cookieOptions);

  return res.status(200).json({
    message: "Email verified successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

async function resendOtpController(req, res) {
  const { email } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  if (!normalizedEmail) {
    return res.status(400).json({
      message: "Email is required",
    });
  }

  const user = await userModel.findOne({ email: normalizedEmail });

  if (!user) {
    return res.status(404).json({
      message: "User not found",
    });
  }

  if (user.isEmailVerified) {
    return res.status(400).json({
      message: "Email is already verified",
    });
  }

  const cooldown = 60 * 1000;

  if (
    user.otpLastSentAt &&
    Date.now() - user.otpLastSentAt.getTime() < cooldown
  ) {
    const remainingTime = Math.ceil(
      (cooldown - (Date.now() - user.otpLastSentAt.getTime())) / 1000,
    );

    return res.status(429).json({
      message: `Please wait ${remainingTime} seconds before requesting another OTP`,
    });
  }

  const otp = crypto.randomInt(100000, 1000000).toString();
  const hashedOtp = await bcrypt.hash(otp, 10);

  user.otp = hashedOtp;
  user.otpExpires = new Date(Date.now() + 5 * 60 * 1000);
  user.otpAttempts = 0;
  user.otpLastSentAt = new Date();

  await user.save();

  await sendOtpEmail(normalizedEmail, otp);

  return res.status(200).json({
    message: "New OTP sent successfully",
  });
}

async function loginUser(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Please provide all required fields" });
  }
  const user = await userModel.findOne({ email });
  if (!user) {
    return res.status(400).json({ message: "User does not exist" });
  }
  if (!user.isEmailVerified) {
    return res.status(403).json({
      message: "Please verify your email before logging in",
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    return res.status(400).json({ message: "Invalid credentials" });
  }
  const token = jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,{expiresIn: "1d"}
  );
  res.cookie("token", token, cookieOptions);
  res.status(200).json({
    message: "User logged in successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

// now i am making logout user
async function logoutUser(req, res) {
  const token = req.cookies.token;
  if (token) {
    await BlacklistModel.create({ token });
  }
  const { maxAge, ...clearCookieOptions } = cookieOptions;
  res.clearCookie("token", clearCookieOptions);
  res.status(200).json({ message: "User logged out successfully" });
}

async function getMeController(req, res) {
  const user = await userModel.findById(req.user.id);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }
  res.status(200).json({
    message: "User fetched successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

module.exports = {
  registerUserController,
  verifyEmailOtp,
  loginUser,
  logoutUser,
  getMeController,
  isEmailDomainValid,
  resendOtpController,
};
