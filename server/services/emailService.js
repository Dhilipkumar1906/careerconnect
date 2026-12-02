
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;

    if (!apiKey || !from) {
      throw new Error("Resend environment variables are missing");
    }

    if (!to || !subject || (!html && !text)) {
      throw new Error("Missing required email fields");
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
        text,
      }),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.message || JSON.stringify(result)
      );
    }

    console.log("Email sent successfully:", result.id);

    return {
      success: true,
      messageId: result.id,
    };
  } catch (error) {
    console.error("Email sending failed:", error.message);

    return {
      success: false,
      error: error.message,
    };
  }
};

const verifyEmailConnection = async () => {
  const configured = Boolean(
    process.env.RESEND_API_KEY && process.env.EMAIL_FROM
  );

  console.log(
    configured
      ? "CareerConnect Resend email configuration loaded!"
      : "Resend email configuration missing!"
  );

  return configured;
};

module.exports = {
  sendEmail,
  verifyEmailConnection,
};
