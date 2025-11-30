import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

// Create reusable transporter object using Gmail SMTP
const createTransporter = () => {
  // Validate environment variables
  if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
    throw new Error('Email configuration missing. Please set EMAIL_USER and EMAIL_APP_PASSWORD in your .env file.');
  }

  return nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER.trim(), // Your Gmail address
      pass: process.env.EMAIL_APP_PASSWORD.trim().replace(/\s/g, ''), // Gmail App Password (remove spaces)
    },
  });
};

// Send verification email
export const sendVerificationEmail = async (email, name, verificationToken) => {
  try {
    // Check if email is configured
    if (!process.env.EMAIL_USER || !process.env.EMAIL_APP_PASSWORD) {
      const error = new Error('Email service not configured. Please set EMAIL_USER and EMAIL_APP_PASSWORD in .env file.');
      console.error('❌ Email configuration error:', error.message);
      throw error;
    }

    const transporter = createTransporter();
    
    // Verify connection
    await transporter.verify();
    console.log('✅ Email server connection verified');
    
    // Frontend URL (adjust this to your frontend URL)
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    const verificationLink = `${frontendUrl}/verify-email?token=${verificationToken}`;

    const mailOptions = {
      from: `"CrewConnect" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verify Your CrewConnect Account',
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              max-width: 600px;
              margin: 0 auto;
              padding: 20px;
            }
            .container {
              background: linear-gradient(135deg, #0a0f1f 0%, #1a1f3a 100%);
              padding: 30px;
              border-radius: 10px;
              border: 1px solid #00eaff;
            }
            .header {
              text-align: center;
              color: #00eaff;
              font-size: 28px;
              margin-bottom: 20px;
              text-shadow: 0 0 10px rgba(0, 234, 255, 0.5);
            }
            .content {
              background: rgba(255, 255, 255, 0.05);
              padding: 20px;
              border-radius: 8px;
              margin: 20px 0;
            }
            .button {
              display: inline-block;
              padding: 12px 30px;
              background: #00eaff;
              color: #0a0f1f;
              text-decoration: none;
              border-radius: 5px;
              font-weight: bold;
              margin: 20px 0;
              text-align: center;
            }
            .button:hover {
              background: #00c4d6;
            }
            .footer {
              text-align: center;
              color: #888;
              font-size: 12px;
              margin-top: 30px;
            }
            .link {
              color: #00eaff;
              word-break: break-all;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <h1 class="header">CREWCONNECT</h1>
            <div class="content">
              <h2 style="color: #fff;">Welcome, ${name}!</h2>
              <p style="color: #ccc;">
                Thank you for signing up for CrewConnect. To complete your registration and start collaborating, 
                please verify your email address by clicking the button below:
              </p>
              <div style="text-align: center;">
                <a href="${verificationLink}" class="button">Verify Email Address</a>
              </div>
              <p style="color: #888; font-size: 12px; margin-top: 20px;">
                Or copy and paste this link into your browser:
              </p>
              <p class="link" style="font-size: 11px;">${verificationLink}</p>
              <p style="color: #888; font-size: 12px; margin-top: 20px;">
                This verification link will expire in 24 hours.
              </p>
            </div>
            <div class="footer">
              <p>If you didn't create an account with CrewConnect, please ignore this email.</p>
              <p>&copy; 2024 CrewConnect. All rights reserved.</p>
            </div>
          </div>
        </body>
        </html>
      `,
      text: `
        Welcome to CrewConnect, ${name}!
        
        Please verify your email by clicking this link:
        ${verificationLink}
        
        This link will expire in 24 hours.
        
        If you didn't create an account, please ignore this email.
      `,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Verification email sent:', info.messageId);
    console.log('📧 Email sent to:', email);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('❌ Error sending verification email:', error);
    
    // Provide more helpful error messages
    if (error.message.includes('Invalid login') || error.message.includes('authentication')) {
      throw new Error('Invalid email credentials. Please check EMAIL_USER and EMAIL_APP_PASSWORD in .env file.');
    } else if (error.message.includes('Email configuration missing')) {
      throw error; // Already has a good message
    } else if (error.code === 'EAUTH') {
      throw new Error('Email authentication failed. Check your Gmail App Password.');
    } else if (error.code === 'ECONNECTION' || error.code === 'ETIMEDOUT') {
      throw new Error('Cannot connect to email server. Check your internet connection.');
    } else {
      throw new Error(`Failed to send email: ${error.message}`);
    }
  }
};

// Send password reset email (for future use)
export const sendPasswordResetEmail = async (email, name, resetToken) => {
  try {
    const transporter = createTransporter();
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const resetLink = `${frontendUrl}?resetToken=${resetToken}`;

    const mailOptions = {
      from: `"CrewConnect" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Reset Your CrewConnect Password',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Hello ${name},</h2>
          <p>You requested to reset your password. Click the link below to reset it:</p>
          <a href="${resetLink}" style="display: inline-block; padding: 10px 20px; background: #00eaff; color: #0a0f1f; text-decoration: none; border-radius: 5px;">Reset Password</a>
          <p>This link will expire in 1 hour.</p>
          <p>If you didn't request this, please ignore this email.</p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw error;
  }
};

