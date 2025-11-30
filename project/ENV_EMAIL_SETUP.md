# 📧 Email Verification - .env File Setup

## Required Variables for Email Verification

Add these **3 lines** to your `.env` file:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_APP_PASSWORD=your-16-character-app-password
FRONTEND_URL=http://localhost:5173
```

---

## 📋 Complete .env File Example

Here's what your complete `.env` file should look like:

```env
# Server Configuration
PORT=3000

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/crewconnect

# JWT Secret Key
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-12345

# Email Configuration (for email verification)
EMAIL_USER=your-email@gmail.com
EMAIL_APP_PASSWORD=abcd efgh ijkl mnop
FRONTEND_URL=http://localhost:5173
```

---

## 🔍 What Each Variable Does

### 1. EMAIL_USER
- **What it is**: Your Gmail address
- **Example**: `EMAIL_USER=john.doe@gmail.com`
- **Required**: Yes
- **Note**: Must be a Gmail address (for Gmail setup)

### 2. EMAIL_APP_PASSWORD
- **What it is**: Gmail App Password (16 characters)
- **Example**: `EMAIL_APP_PASSWORD=abcd efgh ijkl mnop`
- **Required**: Yes
- **Note**: 
  - NOT your regular Gmail password
  - Must generate from Google Account settings
  - Can have spaces or not (both work)
  - See `GMAIL_SETUP_STEPS.md` for how to get this

### 3. FRONTEND_URL
- **What it is**: Your frontend application URL
- **Example**: `FRONTEND_URL=http://localhost:5173`
- **Required**: Yes (but has default)
- **Note**: 
  - Default is `http://localhost:5173` (Vite default)
  - Change if your frontend runs on different port
  - Used in verification email links

---

## ✅ Step-by-Step Setup

### Step 1: Open/Create .env File
- Location: `project/.env`
- If it doesn't exist, copy `env.template` and rename to `.env`

### Step 2: Add Email Configuration
Add these lines to your `.env` file:

```env
EMAIL_USER=your-email@gmail.com
EMAIL_APP_PASSWORD=your-app-password
FRONTEND_URL=http://localhost:5173
```

### Step 3: Replace Values

**For EMAIL_USER:**
- Replace `your-email@gmail.com` with your actual Gmail address
- Example: `EMAIL_USER=john.doe@gmail.com`

**For EMAIL_APP_PASSWORD:**
- Replace `your-app-password` with your Gmail App Password
- Get it from: https://myaccount.google.com/apppasswords
- Example: `EMAIL_APP_PASSWORD=abcd efgh ijkl mnop`

**For FRONTEND_URL:**
- Usually keep as `http://localhost:5173` (Vite default)
- Only change if your frontend runs on different port

### Step 4: Save and Restart
- Save the `.env` file
- Restart your server: `npm run server`

---

## ⚠️ Important Formatting Rules

### ✅ CORRECT Format:
```env
EMAIL_USER=john.doe@gmail.com
EMAIL_APP_PASSWORD=abcd efgh ijkl mnop
FRONTEND_URL=http://localhost:5173
```

### ❌ WRONG Format:
```env
EMAIL_USER="john.doe@gmail.com"     # ❌ No quotes
EMAIL_USER = john.doe@gmail.com     # ❌ No spaces around =
EMAIL_APP_PASSWORD='abcd efgh'      # ❌ No quotes
```

---

## 🧪 Verify Your Setup

After adding the variables, test it:

```bash
npm run check-email
```

This will show:
- ✅ What's configured correctly
- ❌ What's missing or wrong

---

## 📝 Quick Checklist

- [ ] `.env` file exists in `project/` folder
- [ ] `EMAIL_USER` added with your Gmail address
- [ ] `EMAIL_APP_PASSWORD` added with 16-character app password
- [ ] `FRONTEND_URL` added (or using default)
- [ ] No quotes around values
- [ ] No spaces around `=` sign
- [ ] Server restarted after changes

---

## 🔑 How to Get Gmail App Password

If you don't have the App Password yet:

1. **Enable 2-Step Verification**:
   - Go to: https://myaccount.google.com/security
   - Turn on "2-Step Verification"

2. **Generate App Password**:
   - Go to: https://myaccount.google.com/apppasswords
   - Select "Mail" → "Other (Custom name)" → Type "CrewConnect"
   - Click "Generate"
   - Copy the 16-character password

3. **Add to .env**:
   ```env
   EMAIL_APP_PASSWORD=abcd efgh ijkl mnop
   ```

---

## 💡 Example .env File

Here's a complete working example:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/crewconnect
JWT_SECRET=my-secret-key-12345-abcdef

EMAIL_USER=john.doe@gmail.com
EMAIL_APP_PASSWORD=abcd efgh ijkl mnop
FRONTEND_URL=http://localhost:5173
```

---

## 🆘 Troubleshooting

**"Email configuration missing" error?**
- Check `.env` file has all 3 variables
- Make sure file is in `project/` folder
- Restart server after changes

**"Invalid login" error?**
- Check `EMAIL_USER` is correct Gmail address
- Verify `EMAIL_APP_PASSWORD` is correct
- Make sure 2-Step Verification is enabled

**Email not sending?**
- Run `npm run check-email` to diagnose
- Check server console for error messages
- Verify Gmail App Password is valid

---

**That's it!** Just add those 3 lines to your `.env` file and you're good to go! 🚀








