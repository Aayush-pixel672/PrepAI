
const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Verify Gmail SMTP connection when the service loads
transporter.verify((error, success) => {
  if (error) {
    console.error("Email server connection failed:", error);
  } else {
    console.log("Email server is ready to send messages");
  }
});

// Send OTP email
const sendOtpEmail = async (email, otp) => {
  try {
    await transporter.sendMail({
      from: `"PrepAI" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: "Verify Your PrepAI Account",
      html: `
        <div style="font-family: Arial, sans-serif; padding: 20px;">
          <h2>Welcome to PrepAI!</h2>
          <p>Your email verification OTP is:</p>
          <h1 style="letter-spacing: 8px;">${otp}</h1>
          <p>This OTP is valid for 5 minutes.</p>
          <p>If you didn't request this, please ignore this email.</p>
        </div>
      `,
    });

    console.log("OTP email sent successfully");
  } catch (error) {
    console.error("Failed to send OTP email:", error);
    throw error;
  }
};

module.exports = { transporter, sendOtpEmail };
