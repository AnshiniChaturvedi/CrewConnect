# 📝 How to Create Your .env File

## Quick Steps

### Option 1: Copy from Template (Easiest)

1. In your `project` folder, you'll see a file called `env.template`
2. Copy it and rename to `.env`
3. Open `.env` and update the values

### Option 2: Create Manually

1. Create a new file in the `project` folder
2. Name it exactly: `.env` (with the dot at the beginning)
3. Copy and paste this content:

```env
# Server Configuration
PORT=3000

# MongoDB Connection
# For local MongoDB: mongodb://localhost:27017/crewconnect
# For MongoDB Atlas: mongodb+srv://username:password@cluster.mongodb.net/crewconnect
MONGODB_URI=mongodb://localhost:27017/crewconnect

# JWT Secret Key (Change this to a random string for security)
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production-12345
```

4. Update the values (see below)

---

## What to Update in .env

### 1. MONGODB_URI

**If using Local MongoDB:**
```env
MONGODB_URI=mongodb://localhost:27017/crewconnect
```
(No changes needed if using local MongoDB)

**If using MongoDB Atlas:**
```env
MONGODB_URI=mongodb+srv://yourusername:yourpassword@cluster0.xxxxx.mongodb.net/crewconnect?retryWrites=true&w=majority
```
- Replace `yourusername` with your Atlas database username
- Replace `yourpassword` with your Atlas database password
- Replace `cluster0.xxxxx` with your actual cluster address
- Make sure `/crewconnect` is before the `?`

### 2. JWT_SECRET

**Important**: Change this to a random string!

**Option A: Use a random password generator**
- Generate a random string (at least 32 characters)
- Example: `MySuperSecretKey123!@#RandomString456`

**Option B: Use command line (if you have OpenSSL)**
```bash
openssl rand -base64 32
```
Copy the output and use it as your JWT_SECRET

**Option C: Just use a long random string**
```env
JWT_SECRET=crewconnect-secret-key-2024-random-12345-abcdef
```

### 3. PORT (Optional)

Only change if port 3000 is already in use:
```env
PORT=3001
```
If you change this, also update `apiUrl` in `app.js` to match.

---

## Complete Example .env File

### For Local MongoDB:
```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/crewconnect
JWT_SECRET=my-super-secret-key-12345-abcdef-xyz
```

### For MongoDB Atlas:
```env
PORT=3000
MONGODB_URI=mongodb+srv://crewconnect_user:MyPassword123@cluster0.abc123.mongodb.net/crewconnect?retryWrites=true&w=majority
JWT_SECRET=my-super-secret-key-12345-abcdef-xyz
```

---

## ✅ Verify Your .env File

1. Make sure the file is named exactly `.env` (with the dot)
2. Make sure it's in the `project` folder (same folder as `server.js`)
3. Make sure there are NO spaces around the `=` sign
4. Make sure there are NO quotes around values (unless the value itself needs quotes)

**Correct:**
```env
MONGODB_URI=mongodb://localhost:27017/crewconnect
```

**Wrong:**
```env
MONGODB_URI = mongodb://localhost:27017/crewconnect  # ❌ Spaces around =
MONGODB_URI="mongodb://localhost:27017/crewconnect"  # ❌ Quotes not needed
```

---

## 🧪 Test Your .env File

1. Start your server:
   ```bash
   npm run server
   ```

2. Look for these messages:
   ```
   ✅ Connected to MongoDB
   🚀 Server running on http://localhost:3000
   ```

3. If you see errors, check:
   - Is `.env` file in the correct location?
   - Are the values correct?
   - No typos in variable names?

---

## 🔒 Security Notes

- ✅ `.env` is already in `.gitignore` (won't be committed to git)
- ✅ Never share your `.env` file
- ✅ Never commit `.env` to version control
- ✅ Use a strong, random `JWT_SECRET` in production

---

## 🆘 Troubleshooting

### "Cannot find module 'dotenv'"
- Run: `npm install`

### "MongoDB connection error"
- Check your `MONGODB_URI` is correct
- Make sure MongoDB is running (local) or cluster is active (Atlas)

### "Port 3000 already in use"
- Change `PORT=3001` in `.env`
- Update `apiUrl` in `app.js` to `http://localhost:3001/api`

### File not found errors
- Make sure `.env` is in the `project` folder
- Make sure it's named exactly `.env` (not `env.txt` or `.env.txt`)

---

## 📍 File Location

Your `.env` file should be here:
```
project/
├── .env          ← Here!
├── server.js
├── app.js
├── package.json
└── ...
```

