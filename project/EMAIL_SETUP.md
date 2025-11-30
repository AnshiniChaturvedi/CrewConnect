# 📧 Email Verification Setup Guide

This guide will help you set up email verification for CrewConnect using Gmail.

## 🎯 Quick Setup (Gmail)

### Step 1: Enable 2-Step Verification

1. Go to your Google Account: https://myaccount.google.com/
2. Click **Security** in the left sidebar
3. Under "Signing in to Google", find **2-Step Verification**
4. Click **Get Started** and follow the prompts to enable it
5. You'll need to verify your phone number

### Step 2: Generate App Password

1. Still in **Security** settings
2. Under "Signing in to Google", find **App passwords**
3. Click **App passwords**
4. You may need to sign in again
5. Select **Mail** as the app
6. Select **Other (Custom name)** as the device
7. Type: "CrewConnect" (or any name you want)
8. Click **Generate**
9. **COPY THE 16-CHARACTER PASSWORD** (you'll see it only once!)
   - It looks like: `abcd efgh ijkl mnop`

### Step 3: Update Your .env File

Open your `.env` file and add:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_APP_PASSWORD=abcdefghijklmnop
FRONTEND_URL=http://localhost:5173
```

**Important:**
- Use your **actual Gmail address** for `EMAIL_USER`
- Use the **16-character app password** (remove spaces) for `EMAIL_APP_PASSWORD`
- Update `FRONTEND_URL` to match your frontend URL (default is Vite's port 5173)

### Step 4: Test It

1. Start your server: `npm run server`
2. Sign up with a new account
3. Check your email inbox (and spam folder)
4. You should receive a verification email!

---

## 🔧 Alternative Email Services

### Option 1: SendGrid (Recommended for Production)

1. Sign up at https://sendgrid.com/ (free tier available)
2. Create an API key
3. Update `emailService.js` to use SendGrid instead of Gmail

### Option 2: Mailgun

1. Sign up at https://www.mailgun.com/
2. Get your API key and domain
3. Update email service configuration

### Option 3: SMTP (Any Email Provider)

You can modify `emailService.js` to use any SMTP server:

```javascript
const transporter = nodemailer.createTransport({
  host: 'smtp.your-provider.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD,
  },
});
```

---

## 🐛 Troubleshooting

### "Invalid login" or "Authentication failed"

**Problem**: Wrong email or app password

**Solution**:
- Double-check `EMAIL_USER` is your full Gmail address
- Make sure `EMAIL_APP_PASSWORD` is the 16-character app password (no spaces)
- Verify 2-Step Verification is enabled

### "Email not sending"

**Problem**: Email service not configured correctly

**Solution**:
1. Check server console for error messages
2. Verify `.env` file has correct values
3. Make sure you're using App Password, not regular password
4. Check if "Less secure app access" is needed (usually not with App Passwords)

### "Email goes to spam"

**Problem**: Common with new email services

**Solution**:
- Check spam/junk folder
- Mark as "Not Spam" if found
- For production, use a professional email service (SendGrid, Mailgun)

### "Connection timeout"

**Problem**: Firewall or network blocking SMTP

**Solution**:
- Check if port 587 or 465 is blocked
- Try using a different network
- For production, use a cloud email service

---

## 📝 Complete .env Example

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/crewconnect
JWT_SECRET=your-super-secret-jwt-key-12345
EMAIL_USER=myemail@gmail.com
EMAIL_APP_PASSWORD=abcdefghijklmnop
FRONTEND_URL=http://localhost:5173
```

---

## ✅ How It Works

1. **User Signs Up**:
   - Account created with `emailVerified: false`
   - Verification token generated (expires in 24 hours)
   - Email sent with verification link

2. **User Clicks Link**:
   - Link contains verification token
   - Frontend calls `/api/auth/verify-email?token=...`
   - Backend verifies token and marks email as verified

3. **User Signs In**:
   - If email not verified, reminder shown
   - Can resend verification email

---

## 🔒 Security Notes

- ✅ App Passwords are more secure than regular passwords
- ✅ Verification tokens expire after 24 hours
- ✅ Tokens are unique and random (cryptographically secure)
- ✅ Never commit `.env` file to git

---

## 🚀 Production Recommendations

For production, consider:

1. **Use Professional Email Service**:
   - SendGrid (free tier: 100 emails/day)
   - Mailgun (free tier: 5,000 emails/month)
   - AWS SES (very cheap)

2. **Custom Email Domain**:
   - Use your own domain (e.g., `noreply@yourdomain.com`)
   - More professional and less likely to go to spam

3. **Email Templates**:
   - Use HTML templates for better design
   - Include your branding

4. **Rate Limiting**:
   - Limit resend verification requests
   - Prevent email spam

---

## 📚 Additional Resources

- [Gmail App Passwords Guide](https://support.google.com/accounts/answer/185833)
- [Nodemailer Documentation](https://nodemailer.com/about/)
- [SendGrid Setup Guide](https://docs.sendgrid.com/)

---

**Need Help?** Check the server console for detailed error messages!

