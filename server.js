const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;
const EMAILS_FILE = path.join(__dirname, 'sent_emails.json');

// Memory Mailbox & File Persistence
let transporter = null;
let sentEmails = [];

if (fs.existsSync(EMAILS_FILE)) {
  try {
    sentEmails = JSON.parse(fs.readFileSync(EMAILS_FILE, 'utf8'));
  } catch (e) {
    sentEmails = [];
  }
}

function saveEmailsToFile() {
  try {
    fs.writeFileSync(EMAILS_FILE, JSON.stringify(sentEmails, null, 2));
  } catch (e) {
    console.error('Error saving sent emails:', e);
  }
}

// Initialize Nodemailer Transporter from process.env
async function initTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const port = parseInt(process.env.SMTP_PORT) || 587;
  const secure = process.env.SMTP_SECURE === 'true';

  if (host && user && pass) {
    transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
      connectionTimeout: 5000,
    });
    console.log(`[SMTP] Environment Transporter Loaded (${user} @ ${host})`);
  } else {
    console.log('[SMTP] No custom env credentials found. Dispatched emails will log to TaskCircle Mailbox at http://localhost:3001/mailbox');
  }
}

// Health Check Endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    totalSent: sentEmails.length,
    smtpConfigured: !!(process.env.SMTP_HOST && process.env.SMTP_USER)
  });
});

// Mailbox API - List all sent emails
app.get('/api/mailbox', (req, res) => {
  res.json({ emails: sentEmails });
});

// Interactive Web Mailbox Viewer UI
app.get('/mailbox', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>TaskCircle - Dispatched Real Mailbox</title>
      <meta charset="utf-8">
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #f8f9fb; margin: 0; padding: 24px; color: #191c1e; }
        .header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 24px; }
        h1 { margin: 0; font-size: 24px; color: #3525cd; }
        .mail-list { display: flex; flex-direction: column; gap: 16px; max-width: 800px; margin: 0 auto; }
        .mail-card { background: white; border-radius: 12px; border: 1px solid #e2e8f0; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.04); }
        .mail-meta { font-size: 12px; color: #64748b; margin-bottom: 8px; display: flex; justify-content: space-between; }
        .mail-subject { font-weight: 700; font-size: 16px; margin-bottom: 8px; color: #1e1b4b; }
        .mail-body { background: #f8fafc; padding: 16px; border-radius: 8px; border: 1px solid #edf2f7; margin-top: 12px; }
      </style>
    </head>
    <body>
      <div class="mail-list">
        <div class="header">
          <h1>📬 TaskCircle Real Mailbox Log</h1>
          <span style="font-size: 14px; color: #64748b;">Total Delivered: ${sentEmails.length}</span>
        </div>
        ${sentEmails.length === 0 ? '<p>No emails dispatched yet.</p>' : ''}
        ${sentEmails.map(m => `
          <div class="mail-card">
            <div class="mail-meta">
              <span><strong>From:</strong> ${m.senderName} (${m.senderEmail})</span>
              <span>${new Date(m.timestamp).toLocaleString()}</span>
            </div>
            <div class="mail-subject">${m.subject}</div>
            <div style="font-size: 12px; color: #475569; margin-bottom: 8px;">
              <strong>To (${m.recipients.length}):</strong> ${m.recipients.join(', ')}
            </div>
            <div class="mail-body">${m.html}</div>
          </div>
        `).join('')}
      </div>
    </body>
    </html>
  `);
});

// Notification Dispatch Endpoint
app.post('/api/notify', async (req, res) => {
  try {
    const { taskTitle, description, date, time, groupName, organizer, recipients } = req.body;

    if (!taskTitle || !organizer || !recipients || !recipients.length) {
      return res.status(400).json({ error: 'Task title, organizer, and recipients are required.' });
    }

    const senderEmail = organizer.email || 'noreply@taskcircle.app';
    const senderName = organizer.name || 'TaskCircle Organizer';
    const senderPhone = organizer.phone || '';
    const recipientEmails = recipients.map(r => r.email).filter(Boolean);

    const htmlBody = `
      <div style="font-family: Arial, sans-serif; background: #ffffff; padding: 20px; border-radius: 12px; border: 1px solid #e2e8f0;">
        <h2 style="color: #3525cd; margin-top: 0;">📌 Task: ${taskTitle}</h2>
        <p style="background: #e2dfff; color: #3525cd; padding: 4px 10px; display: inline-block; border-radius: 20px; font-size: 12px; font-weight: bold;">
          👥 Group: ${groupName || 'TaskCircle Group'}
        </p>
        <p>⏰ <strong>Schedule:</strong> ${date} at ${time || '12:00'}</p>
        ${description ? `<p>📝 <strong>Details:</strong> ${description}</p>` : ''}
        <div style="background: #f2f4f6; padding: 12px; border-radius: 8px; font-size: 13px; margin-top: 16px;">
          <strong>Sender / Creator:</strong> ${senderName} (${senderEmail} • ${senderPhone})
        </div>
      </div>
    `;

    const emailRecord = {
      id: 'msg-' + Date.now(),
      timestamp: new Date().toISOString(),
      taskTitle,
      groupName,
      senderName,
      senderEmail,
      senderPhone,
      recipients: recipientEmails,
      subject: `📌 [TaskCircle] Task: "${taskTitle}" (${groupName})`,
      html: htmlBody
    };

    sentEmails.unshift(emailRecord);
    saveEmailsToFile();

    let smtpStatus = 'Delivered to TaskCircle Mailbox';
    let previewUrl = `http://localhost:${PORT}/mailbox`;

    if (transporter) {
      try {
        await transporter.sendMail({
          from: `"${senderName} via TaskCircle" <${process.env.SMTP_USER || senderEmail}>`,
          replyTo: senderEmail,
          to: recipientEmails.join(', '),
          subject: emailRecord.subject,
          html: htmlBody
        });
        smtpStatus = 'Dispatched via SMTP Env Provider';
      } catch (smtpErr) {
        console.warn('[SMTP Notice] Env SMTP send notice:', smtpErr.message);
      }
    }

    res.json({
      success: true,
      messageId: emailRecord.id,
      previewUrl: previewUrl,
      mailboxUrl: `http://localhost:${PORT}/mailbox`,
      recipientsCount: recipientEmails.length,
      recipients: recipientEmails,
      status: smtpStatus
    });

  } catch (error) {
    console.error('[Notify API Error]', error);
    res.status(500).json({ error: 'Failed to send notifications', details: error.message });
  }
});

// Start Express Server
app.listen(PORT, async () => {
  await initTransporter();
  console.log(`🚀 TaskCircle Real Notification Backend listening on http://localhost:${PORT}`);
  console.log(`📬 Dispatched Real Mailbox Web UI: http://localhost:${PORT}/mailbox`);
});
