const nodemailer = require('nodemailer');

let transporter = null;

const initTransporter = () => {
  if (transporter) return transporter;

  const host = process.env.SMTP_HOST || 'smtp.ethereal.email';
  const port = parseInt(process.env.SMTP_PORT || '587', 10);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass }
    });
    console.log(`[Email Service]: Configured SMTP transporter (${host}:${port})`);
  } else {
    // Development / mock fallback transporter
    transporter = {
      sendMail: async (mailOptions) => {
        console.log('\n--- [MOCK EMAIL DISPATCH] ---');
        console.log(`To: ${mailOptions.to}`);
        console.log(`Subject: ${mailOptions.subject}`);
        console.log(`Preview: ${mailOptions.text || '(HTML Content)'}`);
        console.log('-----------------------------\n');
        return { messageId: `mock-${Date.now()}`, response: 'Mock email logged' };
      }
    };
    console.log('[Email Service]: Running in development mock mode (no SMTP credentials specified). Emails logged to console.');
  }

  return transporter;
};

/**
 * Send emergency alert email to an eligible donor
 */
const sendEmergencyAlertEmail = async ({
  donorEmail,
  donorName,
  patientName,
  bloodGroup,
  unitsNeeded,
  hospital,
  city,
  urgency,
  requestId
}) => {
  const mail = initTransporter();
  const urgencyColors = {
    normal: '#2563eb',
    urgent: '#f97316',
    critical: '#dc2626'
  };
  const color = urgencyColors[urgency] || '#dc2626';

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background-color: ${color}; color: #ffffff; padding: 20px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px; letter-spacing: 1px;">LifeLink Emergency Alert</h1>
        <p style="margin: 5px 0 0 0; text-transform: uppercase; font-weight: bold; font-size: 14px;">
          ${urgency.toUpperCase()} BLOOD REQUEST
        </p>
      </div>
      <div style="padding: 24px; color: #1f2937;">
        <p>Dear <strong>${donorName}</strong>,</p>
        <p>An emergency blood request matching your blood group (<strong>${bloodGroup}</strong>) has just been posted in <strong>${city}</strong>.</p>
        
        <div style="background-color: #f9fafb; border-left: 4px solid ${color}; padding: 15px; margin: 20px 0;">
          <p style="margin: 4px 0;"><strong>Patient:</strong> ${patientName}</p>
          <p style="margin: 4px 0;"><strong>Blood Group Needed:</strong> <span style="color: #dc2626; font-size: 16px; font-weight: bold;">${bloodGroup}</span></p>
          <p style="margin: 4px 0;"><strong>Units Needed:</strong> ${unitsNeeded} Unit(s)</p>
          <p style="margin: 4px 0;"><strong>Hospital:</strong> ${hospital}, ${city}</p>
          <p style="margin: 4px 0;"><strong>Urgency:</strong> <span style="color: ${color}; font-weight: bold; text-transform: capitalize;">${urgency}</span></p>
        </div>

        <p>Your timely donation can save this patient's life. If you are able to help, please open LifeLink and accept this request.</p>

        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/requests/${requestId}"
             style="background-color: #dc2626; color: #ffffff; padding: 12px 28px; text-decoration: none; font-weight: bold; border-radius: 6px; display: inline-block;">
            Respond to Request
          </a>
        </div>

        <p style="font-size: 12px; color: #6b7280; text-align: center; margin-top: 30px;">
          You received this email because you are registered as an active blood donor on LifeLink.
        </p>
      </div>
    </div>
  `;

  return mail.sendMail({
    from: process.env.EMAIL_FROM || '"LifeLink Alerts" <alerts@lifelink.org>',
    to: donorEmail,
    subject: `🚨 [${urgency.toUpperCase()}] Urgent Blood Request for ${bloodGroup} in ${city}`,
    text: `Emergency blood request for ${bloodGroup} at ${hospital}, ${city}. Please visit LifeLink to respond.`,
    html
  });
};

/**
 * Notify requester that a donor has accepted the request (includes donor phone)
 */
const sendDonorAcceptedNotification = async ({
  requesterEmail,
  requesterName,
  donorName,
  donorPhone,
  donorBloodGroup,
  patientName,
  hospital
}) => {
  const mail = initTransporter();

  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e5e7eb; border-radius: 8px; overflow: hidden;">
      <div style="background-color: #16a34a; color: #ffffff; padding: 20px; text-align: center;">
        <h1 style="margin: 0; font-size: 24px;">Donor Found!</h1>
        <p style="margin: 5px 0 0 0; font-size: 14px;">A donor has agreed to help with your request</p>
      </div>
      <div style="padding: 24px; color: #1f2937;">
        <p>Dear <strong>${requesterName}</strong>,</p>
        <p>Good news! A verified donor has accepted your blood request for <strong>${patientName}</strong> at <strong>${hospital}</strong>.</p>
        
        <div style="background-color: #f0fdf4; border-left: 4px solid #16a34a; padding: 16px; margin: 20px 0;">
          <h3 style="margin-top: 0; color: #15803d;">Donor Contact Details</h3>
          <p style="margin: 6px 0;"><strong>Name:</strong> ${donorName}</p>
          <p style="margin: 6px 0;"><strong>Blood Group:</strong> ${donorBloodGroup}</p>
          <p style="margin: 6px 0;"><strong>Direct Phone:</strong> <a href="tel:${donorPhone}" style="color: #15803d; font-size: 18px; font-weight: bold;">${donorPhone}</a></p>
        </div>

        <p>Please contact the donor directly to coordinate hospital arrival and donation logistics.</p>
      </div>
    </div>
  `;

  return mail.sendMail({
    from: process.env.EMAIL_FROM || '"LifeLink Alerts" <alerts@lifelink.org>',
    to: requesterEmail,
    subject: `✅ Donor Accepted: Contact details for ${patientName}'s blood request`,
    text: `Donor ${donorName} (${donorPhone}) has accepted your request.`,
    html
  });
};

module.exports = {
  sendEmergencyAlertEmail,
  sendDonorAcceptedNotification
};
