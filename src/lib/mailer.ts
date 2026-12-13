
import nodemailer from "nodemailer";

const GMAIL_SMTP_HOST = "smtp.gmail.com";
const DEFAULT_RECEIVER = "hello@wttgroup.in";

interface ContactEnquiry {
  name: string;
  mobile: string;
  email?: string;
  message: string;
  enquiryId?: string;
}

export async function sendContactEnquiryEmail(
  enquiry: ContactEnquiry
) {
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPassword = process.env.SMTP_PASSWORD?.trim();
  const configuredHost =
    process.env.SMTP_HOST?.trim() || GMAIL_SMTP_HOST;

  // Handle missing, empty and invalid SMTP_PORT values.
  const rawPort = process.env.SMTP_PORT?.trim();
  const smtpPort = rawPort ? Number(rawPort) : 465;

  if (!smtpUser || !smtpPassword) {
    throw new Error(
      "Gmail SMTP credentials are not configured."
    );
  }

  if (configuredHost !== GMAIL_SMTP_HOST) {
    throw new Error(
      `Invalid SMTP host: ${configuredHost}`
    );
  }

  if (
    !Number.isInteger(smtpPort) ||
    ![465, 587].includes(smtpPort)
  ) {
    throw new Error(
      `Invalid SMTP port: "${rawPort}". Expected 465 or 587.`
    );
  }

  const recipient =
    process.env.CONTACT_RECEIVER_EMAIL?.trim() ||
    DEFAULT_RECEIVER;

  const transporter = nodemailer.createTransport({
    host: GMAIL_SMTP_HOST,
    port: smtpPort,
    secure: smtpPort === 465,
    requireTLS: smtpPort === 587,
    tls: {
      minVersion: "TLSv1.2",
      servername: GMAIL_SMTP_HOST,
    },
    connectionTimeout: 15000,
    greetingTimeout: 15000,
    socketTimeout: 20000,
    disableFileAccess: true,
    disableUrlAccess: true,
    auth: {
      user: smtpUser,
      pass: smtpPassword,
    },
  });

  try {
    const result = await transporter.sendMail({
      from: `"WTT Group Website" <${smtpUser}>`,
      to: recipient,
      replyTo: enquiry.email?.trim() || smtpUser,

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
            <tr>
              <td style="padding:10px;border:1px solid #ddd"><b>Name</b></td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(enquiry.name)}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd"><b>Mobile</b></td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(enquiry.mobile)}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd"><b>Email</b></td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(enquiry.email || "Not provided")}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd"><b>Message</b></td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(enquiry.message).replace(/\n/g, "<br>")}</td>
            </tr>
            <tr>
              <td style="padding:10px;border:1px solid #ddd"><b>Enquiry ID</b></td>
              <td style="padding:10px;border:1px solid #ddd">${escapeHtml(enquiry.enquiryId ?? "Not available")}</td>
            </tr>
          </table>

          <p style="margin-top:24px;color:#777;font-size:12px">
            Sent automatically by the WTT Group website.
          </p>
        </div>
      `,
    });

    console.log("WTT ENQUIRY EMAIL RESULT:", {
      messageId: result.messageId,
      accepted: result.accepted,
      rejected: result.rejected,
      response: result.response,
      port: smtpPort,
    });

    if (
      result.accepted.length === 0 ||
      result.rejected.length > 0
    ) {
      throw new Error(
        "Gmail did not accept all contact notification recipients."
      );
    }

    return result;
  } finally {
    transporter.close();
  }
}

function escapeHtml(value: string): string {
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
