
const nodemailer = require("nodemailer");

const createTransporter = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error("EMAIL_USER or EMAIL_PASS is missing");
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS.replace(/\s/g, ""),
    },
    connectionTimeout: 20000,
    greetingTimeout: 20000,
    socketTimeout: 30000,
  });
};

let transporter;

const getTransporter = () => {
  if (!transporter) {
    transporter = createTransporter();
  }
  return transporter;
};

// Send email
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    if (!to || !subject || (!html && !text)) {
      throw new Error("Recipient, subject and email content are required");
    }

    const mailer = getTransporter();

    const info = await mailer.sendMail({
      from: `"CareerConnect" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });

    console.log("Email sent successfully:", {
      messageId: info.messageId,
      accepted: info.accepted,
      rejected: info.rejected,
    });

    return {
      success: true,
      messageId: info.messageId,
    };
  } catch (error) {
    console.error("Email sending failed:", {
      message: error.message,
      code: error.code,
      command: error.command,
      responseCode: error.responseCode,
    });

    return {
      success: false,
      error: error.message,
    };
  }
};

// Verify Gmail SMTP connection
const verifyEmailConnection = async () => {
  try {
    const mailer = getTransporter();

    await mailer.verify();

    console.log("CareerConnect email service connected successfully!");

    return true;
  } catch (error) {
    console.error("Email connection failed:", {
      message: error.message,
      code: error.code,
      responseCode: error.responseCode,
    });

    return false;
  }
};

module.exports = {
  sendEmail,
  verifyEmailConnection,
};
