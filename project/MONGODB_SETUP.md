# 🗄️ MongoDB Setup Guide - Step by Step

This guide will show you exactly how to set up MongoDB for your CrewConnect project.

## 🎯 Two Options: Choose One

1. **MongoDB Local** (Install on your computer) - Free, works offline
2. **MongoDB Atlas** (Cloud) - Free tier available, no installation needed

---

## Option 1: MongoDB Local Setup (Windows)

### Step 1: Download MongoDB

1. Go to: https://www.mongodb.com/try/download/community
2. Select:
   - **Version**: Latest (7.0 or newer)
   - **Platform**: Windows
   - **Package**: MSI
3. Click **Download**

### Step 2: Install MongoDB

1. Run the downloaded `.msi` file
2. Choose **Complete** installation
3. Check **"Install MongoDB as a Service"**
4. Check **"Install MongoDB Compass"** (GUI tool - optional but helpful)
5. Click **Install**
6. Wait for installation to complete

### Step 3: Verify MongoDB is Running

1. Open **Command Prompt** or **PowerShell** (as Administrator)
2. Type:
   ```bash
   mongosh
   ```
3. If you see something like:
   ```
   Current Mongosh Log ID: ...
   Connecting to: mongodb://127.0.0.1:27017
   ```
   **✅ MongoDB is running!**

4. Type `exit` to leave MongoDB shell

### Step 4: Create Your Database Connection String

For local MongoDB, use this connection string in your `.env` file:

```env
MONGODB_URI=mongodb://localhost:27017/crewconnect
```

**That's it!** MongoDB will automatically create the `crewconnect` database when you first save a user.

---

## Option 2: MongoDB Atlas Setup (Cloud - Recommended for Beginners)

### Step 1: Create MongoDB Atlas Account

1. Go to: https://www.mongodb.com/cloud/atlas/register
2. Fill in:
   - Email address
   - Password
   - First/Last name
3. Click **Sign Up**
4. Verify your email if prompted

### Step 2: Create a Free Cluster

1. After logging in, you'll see **"Create a deployment"**
2. Select **FREE** (M0) tier
3. Choose a **Cloud Provider** (AWS is fine)
4. Choose a **Region** closest to you (e.g., `N. Virginia (us-east-1)`)
5. Click **Create Deployment**

### Step 3: Create Database User

1. You'll see a security setup screen
2. **Username**: Enter a username (e.g., `crewconnect_user`)
3. **Password**: Click **Autogenerate Secure Password** or create your own
   - **⚠️ IMPORTANT**: Copy and save this password! You won't see it again.
4. Click **Create Database User**

### Step 4: Whitelist Your IP Address

1. On the same security screen, find **"Where would you like to connect from?"**
2. Click **"Add My Current IP Address"** (this allows your computer to connect)
3. Or click **"Allow Access from Anywhere"** (for development only - less secure)
4. Click **Finish and Close**

### Step 5: Get Your Connection String

1. Click **"Connect"** button on your cluster
2. Choose **"Connect your application"**
3. Select **"Node.js"** as driver
4. Copy the connection string (looks like this):
   ```
   mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
   ```

### Step 6: Update Connection String

Replace `<username>` and `<password>` in the connection string:

**Before:**
```
mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/?retryWrites=true&w=majority
```

**After (example):**
```
mongodb+srv://crewconnect_user:MyPassword123@cluster0.xxxxx.mongodb.net/crewconnect?retryWrites=true&w=majority
```

**Important**: Add `/crewconnect` before the `?` to specify your database name!

### Step 7: Add to Your .env File

In your `project/.env` file, add:

```env
MONGODB_URI=mongodb+srv://crewconnect_user:MyPassword123@cluster0.xxxxx.mongodb.net/crewconnect?retryWrites=true&w=majority
```

---

## ✅ Testing Your Connection

### Test with Your Server

1. Make sure your `.env` file has the correct `MONGODB_URI`
2. Start your server:
   ```bash
   npm run server
   ```
3. Look for this message:
   ```
   ✅ Connected to MongoDB
   ```
   If you see this, **you're connected!** 🎉

### Test by Creating a User

1. Start your frontend: `npm run dev`
2. Go to Sign Up page
3. Fill in the form and submit
4. Check your server terminal - you should see no errors
5. If successful, the user is now saved in MongoDB!

---

## 🔍 Viewing Your Data

### Option A: MongoDB Compass (Local MongoDB)

1. Open **MongoDB Compass** (installed with MongoDB)
2. Connect to: `mongodb://localhost:27017`
3. You'll see your `crewconnect` database
4. Click on it → `users` collection → See your users!

### Option B: MongoDB Atlas Web Interface

1. Go to your MongoDB Atlas dashboard
2. Click **"Browse Collections"**
3. You'll see your `crewconnect` database
4. Click on `users` collection → See your users!

---

## 🐛 Troubleshooting

### "Cannot connect to MongoDB" (Local)

**Problem**: MongoDB service not running

**Solution**:
1. Open **Services** (Windows: Win+R → `services.msc`)
2. Find **MongoDB** service
3. Right-click → **Start**
4. Or restart your computer

### "Authentication failed" (Atlas)

**Problem**: Wrong username/password in connection string

**Solution**:
1. Go to Atlas → Database Access
2. Check your username
3. If you forgot password, create a new user
4. Update your `.env` file with correct credentials

### "IP not whitelisted" (Atlas)

**Problem**: Your IP address isn't allowed

**Solution**:
1. Go to Atlas → Network Access
2. Click **"Add IP Address"**
3. Click **"Add Current IP Address"**
4. Wait 1-2 minutes for changes to take effect

### "Connection timeout"

**Problem**: Firewall or network blocking connection

**Solution**:
- For Atlas: Make sure you clicked "Allow Access from Anywhere" or added your IP
- For Local: Make sure MongoDB service is running
- Check if port 27017 is blocked by firewall

---

## 📝 Quick Reference

### Local MongoDB Connection String
```env
MONGODB_URI=mongodb://localhost:27017/crewconnect
```

### Atlas MongoDB Connection String Format
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/crewconnect?retryWrites=true&w=majority
```

### Test MongoDB Connection (Command Line)
```bash
mongosh
# or
mongosh "mongodb://localhost:27017/crewconnect"
```

---

## 🎓 What Happens When You Connect?

1. **First User Sign Up**:
   - MongoDB creates `crewconnect` database (if it doesn't exist)
   - Creates `users` collection (like a table)
   - Saves your user with hashed password

2. **User Sign In**:
   - Server queries `users` collection
   - Finds user by email
   - Compares password hash
   - Returns JWT token if valid

3. **Data Storage**:
   - Each user document looks like:
     ```json
     {
       "_id": "507f1f77bcf86cd799439011",
       "name": "John Doe",
       "email": "john@example.com",
       "password": "$2a$10$hashedpassword...",
       "createdAt": "2024-01-15T10:30:00.000Z"
     }
     ```

---

## 💡 Pro Tips

1. **For Development**: Use MongoDB Atlas (easier, no installation)
2. **For Production**: Use MongoDB Atlas (scalable, managed)
3. **For Learning**: Use Local MongoDB (see how it works)
4. **Always**: Keep your `.env` file secret (never commit to git)

---

## 🆘 Still Having Issues?

1. Check your `.env` file has correct `MONGODB_URI`
2. Make sure MongoDB is running (local) or cluster is active (Atlas)
3. Check server terminal for error messages
4. Verify your connection string format is correct
5. Try connecting with MongoDB Compass or `mongosh` first

---

**Need more help?** Check the error message in your server terminal - it usually tells you exactly what's wrong!

