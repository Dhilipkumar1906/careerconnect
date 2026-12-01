
const nodemailer = require("nodemailer");

// Gmail SMTP transporter
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// Reusable email sending function
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      throw new Error("Email credentials are missing in .env");
    }

    const info = await transporter.sendMail({
      from: `"CareerConnect" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });

    console.log("Email sent successfully:", info.messageId);

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error("Email sending failed:", error.message);

    return {
      success: false,
      error: error.message,
    };
  }
};

// Verify Gmail SMTP connection
const verifyEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log("CareerConnect email service connected successfully!");
    return true;
  } catch (error) {
    console.error("Email connection failed:", error.message);
    return false;
  }
};

module.exports = {
  sendEmail,
  verifyEmailConnection,
};
