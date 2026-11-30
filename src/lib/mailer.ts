
import nodemailer from "nodemailer";

const GMAIL_SMTP_HOST = "smtp.gmail.com";
const DEFAULT_RECEIVER = "info@wttgroup.in";

export async function sendContactEnquiryEmail(enquiry: {
  name: string;
  mobile: string;
  email?: string;
  message: string;
  enquiryId?: string;
}) {
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPassword = process.env.SMTP_PASSWORD;
  const configuredHost = process.env.SMTP_HOST?.trim();
  const smtpPort = Number(process.env.SMTP_PORT || 465);

  if (!smtpUser || !smtpPassword) {
    throw new Error("Gmail SMTP credentials are not configured.");
  }

  if (configuredHost && configuredHost !== GMAIL_SMTP_HOST) {
    throw new Error("Contact mail must use the Gmail SMTP host.");
  }

  if (smtpPort !== 465 && smtpPort !== 587) {
    throw new Error("Gmail SMTP must use port 465 or 587.");
  }

  const transporter = nodemailer.createTransport({
    host: GMAIL_SMTP_HOST,
    port: smtpPort,
    secure: smtpPort === 465,
    requireTLS: smtpPort === 587,
    tls: { minVersion: "TLSv1.2", servername: GMAIL_SMTP_HOST },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
    disableFileAccess: true,
    disableUrlAccess: true,
    auth: {
      user: smtpUser,
      pass: smtpPassword,
    },
  });

  const recipient = process.env.CONTACT_RECEIVER_EMAIL?.trim() || DEFAULT_RECEIVER;
  const replyTo = enquiry.email?.trim() || smtpUser;

  await transporter.sendMail({
    from: `"WTT Group Website" <${smtpUser}>`,
    to: recipient,
    replyTo,
    subject: `New Website Enquiry - ${enquiry.name.replace(/[\r\n]+/g, " ")}`,
    text: [
      "A new enquiry has been submitted through the WTT Group website.",
      "",
      `Name: ${enquiry.name}`,
      `Mobile: ${enquiry.mobile}`,
      `Email: ${enquiry.email || "Not provided"}`,
      `Message: ${enquiry.message}`,
      `Enquiry ID: ${enquiry.enquiryId ?? "Not available"}`,
    ].join("\n"),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;color:#222">
        <h2 style="color:#007aff">New WTT Group Enquiry</h2>
        <p>A visitor has submitted an enquiry through your website.</p>
        <table style="width:100%;border-collapse:collapse">
          <tr><td style="padding:10px;border:1px solid #ddd"><b>Name</b></td><td style="padding:10px;border:1px solid #ddd">${escapeHtml(enquiry.name)}</td></tr>
          <tr><td style="padding:10px;border:1px solid #ddd"><b>Mobile</b></td><td style="padding:10px;border:1px solid #ddd">${escapeHtml(enquiry.mobile)}</td></tr>
          <tr><td style="padding:10px;border:1px solid #ddd"><b>Email</b></td><td style="padding:10px;border:1px solid #ddd">${escapeHtml(enquiry.email || "Not provided")}</td></tr>
          <tr><td style="padding:10px;border:1px solid #ddd"><b>Message</b></td><td style="padding:10px;border:1px solid #ddd">${escapeHtml(enquiry.message).replace(/\n/g, "<br>")}</td></tr>
          <tr><td style="padding:10px;border:1px solid #ddd"><b>Enquiry ID</b></td><td style="padding:10px;border:1px solid #ddd">${escapeHtml(enquiry.enquiryId ?? "Not available")}</td></tr>
        </table>
        <p style="margin-top:24px;color:#777;font-size:12px">Sent automatically by the WTT Group website.</p>
      </div>
    `,
  });
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };

    return entities[char];
  });
}
