# 🔧 Email Troubleshooting Guide

If you're seeing "Failed to send verification" error, follow these steps:

## 🚨 Quick Fix Checklist

### Step 1: Check if .env file exists
- [ ] Go to `project` folder
- [ ] Look for `.env` file (it might be hidden)
- [ ] If it doesn't exist, copy `env.template` and rename to `.env`

### Step 2: Verify .env file has email settings
Open `.env` and check for these lines:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_APP_PASSWORD=your-16-character-password
FRONTEND_URL=http://localhost:5173
```

### Step 3: Check your server console
When you start the server (`npm run server`), look for:
- ✅ `✅ Connected to MongoDB` - Good!
- ❌ Any email-related errors - Check below

### Step 4: Run email check script
```bash
npm run check-email
```

This will tell you what's missing!

---

## 🔍 Common Errors & Solutions

### Error: "Email configuration missing"

**Problem**: `.env` file doesn't have `EMAIL_USER` or `EMAIL_APP_PASSWORD`

**Solution**:
1. Open `.env` file
2. Add these lines:
   ```env
   EMAIL_USER=your-email@gmail.com
   EMAIL_APP_PASSWORD=your-app-password
   ```
3. Restart server

---

### Error: "Invalid email credentials" or "EAUTH"

**Problem**: Wrong Gmail App Password or email address

**Solution**:
1. **Verify 2-Step Verification is enabled**:
   - Go to: https://myaccount.google.com/security
   - Check "2-Step Verification" is ON

2. **Generate new App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" → "Other (Custom name)" → Type "CrewConnect"
   - Copy the 16-character password

3. **Update .env file**:
   ```env
   EMAIL_USER=your-actual-email@gmail.com
   EMAIL_APP_PASSWORD=abcdefghijklmnop
   ```
   - Make sure no quotes around values
   - Remove spaces from app password (or keep them, both work)

4. **Restart server**

---

### Error: "Cannot connect to email server"

**Problem**: Network or firewall blocking

**Solution**:
1. Check internet connection
2. Try disabling firewall temporarily
3. Check if port 587 is blocked
4. Try different network

---

### Error: "Email service not configured"

**Problem**: Environment variables not loaded

**Solution**:
1. Make sure `.env` is in `project` folder (same as `server.js`)
2. Make sure file is named exactly `.env` (not `.env.txt`)
3. Restart server after creating/updating `.env`
4. Check server console for error messages

---

## ✅ Step-by-Step Fix

### 1. Create/Update .env File

**Location**: `project/.env`

**Content**:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/crewconnect
JWT_SECRET=your-secret-key-here

# Email Configuration
EMAIL_USER=your-email@gmail.com
EMAIL_APP_PASSWORD=abcd efgh ijkl mnop
FRONTEND_URL=http://localhost:5173
```

**Important**:
- Replace `your-email@gmail.com` with your actual Gmail
- Replace `abcd efgh ijkl mnop` with your Gmail App Password
- No quotes around values
- No spaces around `=` sign

### 2. Get Gmail App Password

If you don't have one:

1. **Enable 2-Step Verification**:
   - https://myaccount.google.com/security
   - Turn on "2-Step Verification"

2. **Generate App Password**:
   - https://myaccount.google.com/apppasswords
   - Select "Mail" → "Other" → "CrewConnect"
   - Copy the password

### 3. Test Configuration

```bash
npm run check-email
```

This will show what's configured and what's missing.

### 4. Restart Server

```bash
# Stop server (Ctrl + C)
npm run server
```

### 5. Test Sign Up

1. Sign up with a new account
2. Check server console for:
   - `✅ Email server connection verified`
   - `✅ Verification email sent to...`
3. Check your email inbox (and spam folder)

---

## 🧪 Testing Email Setup

### Method 1: Check Script
```bash
npm run check-email
```

### Method 2: Server Console
When you start server, you should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:3000
```

When someone signs up, you should see:
```
✅ Email server connection verified
✅ Verification email sent: <message-id>
📧 Email sent to: user@example.com
```

### Method 3: Sign Up Test
1. Sign up with your own email
2. Check inbox immediately
3. Also check spam folder

---

## 📋 Complete .env Example

Here's a complete working `.env` file:

```env
# Server
PORT=3000

# Database
MONGODB_URI=mongodb://localhost:27017/crewconnect

# Security
JWT_SECRET=my-super-secret-key-12345-abcdef

# Email (Gmail)
EMAIL_USER=john.doe@gmail.com
EMAIL_APP_PASSWORD=abcd efgh ijkl mnop
FRONTEND_URL=http://localhost:5173
```

---

## 🆘 Still Not Working?

### Check These:

1. **File Location**:
   - `.env` must be in `project/` folder
   - Same folder as `server.js`

2. **File Name**:
   - Must be exactly `.env`
   - Not `env`, not `.env.txt`, not `env.txt`

3. **Syntax**:
   - No quotes: `EMAIL_USER=email@gmail.com` ✅
   - Not: `EMAIL_USER="email@gmail.com"` ❌
   - No spaces: `EMAIL_USER=email@gmail.com` ✅
   - Not: `EMAIL_USER = email@gmail.com` ❌

4. **Server Restart**:
   - Always restart server after changing `.env`
   - Changes don't apply until restart

5. **Gmail Setup**:
   - 2-Step Verification must be ON
   - App Password must be for "Mail"
   - App Password must be 16 characters

---

## 💡 Quick Test

Run this to check your setup:

```bash
cd project
npm run check-email
```

It will tell you exactly what's wrong!

---

## 📞 Need More Help?

1. Check server console for specific error messages
2. Run `npm run check-email` to see what's missing
3. Verify `.env` file has correct format
4. Make sure Gmail App Password is correct
5. Check `GMAIL_SETUP_STEPS.md` for detailed Gmail setup

---

**Most Common Issue**: Missing or incorrect `.env` file. Make sure it exists and has the correct email configuration!

