
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

const sendOtpEmail = async (email, otp) => {
  try {
    const { data, error } = await resend.emails.send({
      from: "PrepAI <onboarding@resend.dev>",
      to: [email],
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

    if (error) {
      console.error("Resend email error:", error);
      throw new Error(error.message || "Failed to send OTP email");
    }

    console.log("OTP email sent successfully:", data?.id);
    return data;

  } catch (error) {
    console.error("Failed to send OTP email:", error);
    throw error;
  }
};

module.exports = { sendOtpEmail };
