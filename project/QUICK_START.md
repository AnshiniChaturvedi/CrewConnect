# 🚀 Quick Start Guide - Connect Login to Database

## Quick Setup (5 Steps)

### 1. Install Dependencies
```bash
cd project
npm install
```

### 2. Set Up MongoDB

**Option A: Local MongoDB**
- Install MongoDB from [mongodb.com](https://www.mongodb.com/try/download/community)
- Start MongoDB service
- Use connection string: `mongodb://localhost:27017/crewconnect`

**Option B: MongoDB Atlas (Cloud - Free)**
- Sign up at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
- Create a free cluster
- Get your connection string (looks like: `mongodb+srv://user:pass@cluster.mongodb.net/crewconnect`)

### 3. Create `.env` File

Create a file named `.env` in the `project` folder with:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/crewconnect
JWT_SECRET=your-random-secret-key-here
```

Replace:
- `MONGODB_URI` with your MongoDB connection string
- `JWT_SECRET` with a random string (e.g., use a password generator)

### 4. Start Backend Server

Open terminal 1:
```bash
npm run server
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:3000
```

### 5. Start Frontend

Open terminal 2:
```bash
npm run dev
```

Visit the URL shown (usually `http://localhost:5173`)

## ✅ Test It!

1. Click "Sign Up"
2. Fill in the form
3. Submit - you should see "Account created successfully!"
4. Try signing in with the same credentials

## 📁 Files Created

- `server.js` - Backend Express server
- `models/User.js` - Database user model
- `app.js` - Updated frontend (now calls API)
- `.env` - Your configuration (create this)
- `DATABASE_SETUP.md` - Detailed setup guide

## 🐛 Common Issues

**"Cannot connect to MongoDB"**
- Make sure MongoDB is running
- Check your `MONGODB_URI` in `.env`

**"Port 3000 already in use"**
- Change `PORT=3001` in `.env`
- Update `apiUrl` in `app.js` to `http://localhost:3001/api`

**"CORS error"**
- Make sure backend server is running
- Check browser console for details

## 📚 Full Documentation

See `DATABASE_SETUP.md` for detailed instructions and troubleshooting.

