# 📧 How to Receive Verification Emails in Gmail - Step by Step

Follow these steps to configure Gmail to send verification emails to your users.

## 🎯 Step-by-Step Guide

### Step 1: Enable 2-Step Verification on Your Gmail Account

1. **Go to Google Account Settings**:
   - Visit: https://myaccount.google.com/
   - Or go to: https://myaccount.google.com/security

2. **Enable 2-Step Verification**:
   - Click on **Security** in the left sidebar
   - Scroll down to **"How you sign in to Google"**
   - Find **"2-Step Verification"**
   - Click **Get Started** (or **Turn On** if you see it)
   - Follow the prompts:
     - Enter your password
     - Add your phone number
     - Verify with a code sent to your phone
   - Click **Turn On**

   ✅ **Why?** Gmail requires 2-Step Verification to generate App Passwords (more secure than regular passwords)

---

### Step 2: Generate Gmail App Password

1. **Go Back to Security Settings**:
   - Still at: https://myaccount.google.com/security
   - Scroll to **"How you sign in to Google"** section

2. **Find App Passwords**:
   - Look for **"App passwords"** (it should appear after enabling 2-Step Verification)
   - Click on **App passwords**

3. **Sign In Again** (if prompted):
   - Google may ask you to sign in again for security

4. **Generate New App Password**:
   - At the top, click the dropdown: **"Select app"**
   - Choose **"Mail"**
   - Click the dropdown: **"Select device"**
   - Choose **"Other (Custom name)"**
   - Type: **"CrewConnect"** (or any name you want)
   - Click **Generate**

5. **Copy the Password**:
   - You'll see a 16-character password like: `abcd efgh ijkl mnop`
   - **⚠️ IMPORTANT**: Copy this password NOW - you won't see it again!
   - You can copy it with spaces or without (both work)

---

### Step 3: Create/Update Your .env File

1. **Open your `.env` file** in the `project` folder
   - If it doesn't exist, copy `env.template` and rename it to `.env`

2. **Add these lines** (or update existing ones):

```env
EMAIL_USER=your-actual-email@gmail.com
EMAIL_APP_PASSWORD=abcdefghijklmnop
FRONTEND_URL=http://localhost:5173
```

**Replace:**
- `your-actual-email@gmail.com` → Your actual Gmail address (the one you used to create the app password)
- `abcdefghijklmnop` → The 16-character app password you just copied (remove spaces if any)
- `http://localhost:5173` → Your frontend URL (usually this is correct for Vite)

**Example:**
```env
EMAIL_USER=john.doe@gmail.com
EMAIL_APP_PASSWORD=abcd efgh ijkl mnop
FRONTEND_URL=http://localhost:5173
```

**Note**: You can keep spaces in the app password or remove them - both work!

---

### Step 4: Restart Your Server

1. **Stop your server** (if running):
   - Press `Ctrl + C` in the terminal where server is running

2. **Start server again**:
   ```bash
   npm run server
   ```

3. **Check for success**:
   - You should see: `✅ Connected to MongoDB`
   - You should see: `🚀 Server running on http://localhost:3000`
   - No email-related errors

---

### Step 5: Test Email Sending

1. **Start your frontend** (in a new terminal):
   ```bash
   npm run dev
   ```

2. **Sign Up with a Test Account**:
   - Go to your app (usually http://localhost:5173)
   - Click "Sign Up"
   - Fill in the form with:
     - Name: Test User
     - Email: **Your Gmail address** (to test receiving)
     - Password: (any password, 6+ characters)
   - Click "Create Account"

3. **Check Server Console**:
   - You should see: `✅ Verification email sent to your-email@gmail.com`

4. **Check Your Gmail**:
   - Open your Gmail inbox
   - Look for email from: **"CrewConnect"** or your email address
   - Subject: **"Verify Your CrewConnect Account"**
   - **Also check Spam/Junk folder** if you don't see it!

5. **Click the Verification Link**:
   - The email will have a button: "Verify Email Address"
   - Click it, or copy the link and paste in browser
   - You should see: "Email verified successfully!"

---

## ✅ Verification Checklist

- [ ] 2-Step Verification enabled on Gmail
- [ ] App Password generated and copied
- [ ] `.env` file has `EMAIL_USER` with your Gmail address
- [ ] `.env` file has `EMAIL_APP_PASSWORD` with the 16-character password
- [ ] `.env` file has `FRONTEND_URL` set correctly
- [ ] Server restarted after updating `.env`
- [ ] Test signup completed
- [ ] Email received in inbox (or spam folder)
- [ ] Verification link works

---

## 🐛 Troubleshooting

### ❌ "Invalid login" or "Authentication failed"

**Problem**: Wrong email or app password

**Solutions**:
1. Double-check `EMAIL_USER` is your **full Gmail address** (e.g., `john@gmail.com`)
2. Make sure `EMAIL_APP_PASSWORD` is the **16-character app password** (not your regular Gmail password)
3. Verify 2-Step Verification is enabled
4. Try generating a new app password

### ❌ "Email not sending" or no email received

**Problem**: Email service not working

**Solutions**:
1. Check server console for error messages
2. Verify `.env` file is in the `project` folder (same folder as `server.js`)
3. Make sure there are **NO quotes** around values in `.env`:
   - ✅ Correct: `EMAIL_USER=john@gmail.com`
   - ❌ Wrong: `EMAIL_USER="john@gmail.com"`
4. Check if email went to **Spam/Junk folder**
5. Make sure you're using **App Password**, not regular password

### ❌ "Connection timeout" or "ECONNREFUSED"

**Problem**: Network or firewall blocking

**Solutions**:
1. Check your internet connection
2. Try disabling firewall temporarily to test
3. Make sure Gmail is not blocked by your network

### ❌ Email goes to Spam

**Problem**: Common with new email services

**Solutions**:
1. Check your **Spam/Junk folder**
2. Mark as "Not Spam" if found
3. For production, use a professional email service (SendGrid, Mailgun)

---

## 📝 Complete .env File Example

Here's what your complete `.env` file should look like:

```env
# Server Configuration
PORT=3000

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/crewconnect

# JWT Secret Key
JWT_SECRET=your-super-secret-jwt-key-12345

# Email Configuration
EMAIL_USER=yourname@gmail.com
EMAIL_APP_PASSWORD=abcd efgh ijkl mnop
FRONTEND_URL=http://localhost:5173
```

---

## 🎓 How It Works

1. **User Signs Up**:
   - Your server generates a verification token
   - Server uses your Gmail (via App Password) to send email
   - Email sent to user's email address

2. **User Receives Email**:
   - Email comes from your Gmail address
   - Contains verification link with token
   - Link points to your frontend URL

3. **User Clicks Link**:
   - Frontend calls backend API
   - Backend verifies token
   - Email marked as verified

---

## 🔒 Security Notes

- ✅ App Passwords are safer than regular passwords
- ✅ App Passwords can be revoked anytime
- ✅ Each app gets its own password
- ✅ Never share your App Password
- ✅ Never commit `.env` file to git

---

## 💡 Pro Tips

1. **Test with Your Own Email First**:
   - Sign up using your own Gmail to test
   - Make sure you receive the email

2. **Check Spam Folder**:
   - First emails often go to spam
   - Mark as "Not Spam" to improve delivery

3. **For Production**:
   - Consider using SendGrid or Mailgun
   - Better deliverability
   - More professional

4. **Multiple Environments**:
   - Use different emails for development/production
   - Keep separate `.env` files

---

## 🆘 Still Having Issues?

1. **Check Server Console**:
   - Look for error messages
   - Should see: `✅ Verification email sent to...`

2. **Verify .env File**:
   - Make sure it's in the correct location
   - Check for typos
   - No extra spaces or quotes

3. **Test App Password**:
   - Try generating a new app password
   - Make sure 2-Step Verification is enabled

4. **Check Gmail Settings**:
   - Make sure your Gmail account is active
   - Check if there are any security restrictions

---

**Need more help?** Check the `EMAIL_SETUP.md` file for additional details and alternative email services!

