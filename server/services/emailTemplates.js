
const emailLayout = (content) => `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#f0fdf4;font-family:Arial,sans-serif;color:#1f2937;">
  <div style="max-width:600px;margin:30px auto;background:#ffffff;border-radius:14px;overflow:hidden;border:1px solid #dcfce7;">
    
    <div style="background:#166534;padding:25px;text-align:center;">
      <h1 style="margin:0;color:#ffffff;font-size:26px;">
        CareerConnect
      </h1>
      <p style="margin:8px 0 0;color:#dcfce7;font-size:13px;">
        Connecting Talent With Opportunity
      </p>
    </div>

    <div style="padding:30px 25px;">
      ${content}
    </div>

    <div style="background:#f0fdf4;padding:20px;text-align:center;">
      <p style="margin:0;color:#166534;font-size:13px;font-weight:bold;">
        CareerConnect
      </p>
      <p style="margin:7px 0 0;color:#64748b;font-size:11px;">
        This is an automated email. Please do not reply.
      </p>
    </div>

  </div>
</body>
</html>
`;

const escapeHtml = (value = "") =>
  String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[character];
  });

const emailTemplates = {
  newApplication: ({ employerName, employeeName, jobTitle, companyName }) => {
    const content = `
      <h2 style="color:#166534;">New Job Application Received!</h2>
      <p>Hello ${escapeHtml(employerName)},</p>
      <p>A new candidate has applied for one of your job openings.</p>

      <div style="background:#f0fdf4;padding:18px;border-radius:10px;margin:22px 0;">
        <p><strong>Job Position:</strong> ${escapeHtml(jobTitle)}</p>
        <p><strong>Company:</strong> ${escapeHtml(companyName)}</p>
        <p><strong>Candidate:</strong> ${escapeHtml(employeeName)}</p>
      </div>

      <p>Please log in to your CareerConnect employer dashboard to review the application and candidate's resume.</p>

      <p style="margin-top:25px;">Best regards,<br/><strong>CareerConnect Team</strong></p>
    `;

    return {
      subject: `New application received for ${jobTitle}`,
      html: emailLayout(content),
      text: `A new candidate, ${employeeName}, has applied for ${jobTitle} at ${companyName}.`,
    };
  },

  applicationStatus: ({
    employeeName,
    jobTitle,
    companyName,
    status,
    interviewDate,
  }) => {
    const statusMessages = {
      shortlisted: {
        heading: "Congratulations! You have been shortlisted.",
        message: "The employer has shortlisted your application. Please check your CareerConnect account for further updates.",
      },
      interview: {
        heading: "Your interview has been scheduled!",
        message: `Your interview is scheduled for ${interviewDate || "the date shared by the employer"}. Please check your application dashboard for details.`,
      },
      hired: {
        heading: "Congratulations! You have been selected!",
        message: "The employer has marked your application as hired. Congratulations on this achievement!",
      },
      rejected: {
        heading: "Your application status has been updated",
        message: "Thank you for your interest. The employer has decided not to proceed with your application at this time. Keep exploring other opportunities on CareerConnect.",
      },
    };

    const details = statusMessages[status];

    if (!details) {
      throw new Error("Unsupported application email status.");
    }

    const content = `
      <h2 style="color:#166534;">${details.heading}</h2>
      <p>Hello ${escapeHtml(employeeName)},</p>
      <p>${details.message}</p>

      <div style="background:#f0fdf4;padding:18px;border-radius:10px;margin:22px 0;">
        <p><strong>Job Position:</strong> ${escapeHtml(jobTitle)}</p>
        <p><strong>Company:</strong> ${escapeHtml(companyName)}</p>
        <p><strong>Application Status:</strong> ${escapeHtml(status.toUpperCase())}</p>
        ${
          interviewDate
            ? `<p><strong>Interview Date:</strong> ${escapeHtml(interviewDate)}</p>`
            : ""
        }
      </div>

      <p>Please log in to your CareerConnect account to view your application updates.</p>

      <p style="margin-top:25px;">Best wishes,<br/><strong>CareerConnect Team</strong></p>
    `;

    return {
      subject: `Application update: ${status.toUpperCase()} - ${jobTitle}`,
      html: emailLayout(content),
      text: `${details.heading} Job: ${jobTitle}. Company: ${companyName}.`,
    };
  },
};

module.exports = emailTemplates;
