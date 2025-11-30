# Database Setup Guide for CrewConnect

This guide will walk you through connecting your login system to a database.

## 📋 Prerequisites

- Node.js installed (v14 or higher)
- MongoDB installed locally OR MongoDB Atlas account (cloud)

## 🚀 Step-by-Step Setup

### Step 1: Install Dependencies

Open your terminal in the `project` directory and run:

```bash
npm install
```

This will install all required packages:
- Express.js (backend server)
- Mongoose (MongoDB ODM)
- bcryptjs (password hashing)
- jsonwebtoken (JWT authentication)
- cors (Cross-Origin Resource Sharing)
- dotenv (environment variables)

### Step 2: Set Up MongoDB

#### Option A: Local MongoDB

1. **Install MongoDB** (if not already installed):
   - Windows: Download from [MongoDB Download Center](https://www.mongodb.com/try/download/community)
   - Mac: `brew install mongodb-community`
   - Linux: Follow [MongoDB Installation Guide](https://docs.mongodb.com/manual/installation/)

2. **Start MongoDB Service**:
   - Windows: MongoDB should start automatically as a service
   - Mac/Linux: `brew services start mongodb-community` or `sudo systemctl start mongod`

3. **Verify MongoDB is running**:
   ```bash
   mongosh
   ```
   If it connects, you're good to go!

#### Option B: MongoDB Atlas (Cloud - Recommended for beginners)

1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a free account
3. Create a new cluster (free tier is fine)
4. Create a database user (Database Access → Add New User)
5. Whitelist your IP (Network Access → Add IP Address → Add Current IP Address)
6. Get your connection string (Clusters → Connect → Connect your application)
7. Copy the connection string (looks like: `mongodb+srv://username:password@cluster.mongodb.net/crewconnect`)

### Step 3: Configure Environment Variables

1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and update the values:
   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost:27017/crewconnect
   # OR for MongoDB Atlas:
   # MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/crewconnect
   JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
   ```

   **Important**: Replace `your-super-secret-jwt-key-change-this-in-production` with a random string for security!

### Step 4: Start the Backend Server

Run the server:

```bash
npm run server
```

Or for development with auto-reload:

```bash
npm run dev:server
```

You should see:
```
✅ Connected to MongoDB
🚀 Server running on http://localhost:3000
```

### Step 5: Start the Frontend (in a new terminal)

```bash
npm run dev
```

The frontend will typically run on `http://localhost:5173` (Vite default port).

## 🧪 Testing the Connection

1. Open your browser and go to your frontend URL (usually `http://localhost:5173`)
2. Try to **Sign Up** with a new account
3. Check your terminal - you should see the MongoDB connection message
4. Try to **Sign In** with the account you just created

## 📁 Project Structure

```
project/
├── server.js              # Backend Express server
├── models/
│   └── User.js            # User database model
├── app.js                 # Frontend JavaScript (updated to call API)
├── crewconnect.html       # Frontend HTML
├── .env                   # Environment variables (create this)
├── .env.example           # Example environment file
└── package.json           # Dependencies
```

## 🔐 How It Works

1. **Sign Up Flow**:
   - User fills out signup form
   - Frontend sends POST request to `/api/auth/signup`
   - Backend hashes password with bcrypt
   - User saved to MongoDB
   - JWT token generated and sent back
   - Token stored in browser's localStorage

2. **Sign In Flow**:
   - User enters email/password
   - Frontend sends POST request to `/api/auth/signin`
   - Backend finds user in database
   - Password verified with bcrypt
   - JWT token generated and sent back
   - Token stored in browser's localStorage

3. **Authentication**:
   - Token stored in localStorage
   - Token sent with API requests in Authorization header
   - Backend verifies token on protected routes

## 🛠️ API Endpoints

- `POST /api/auth/signup` - Create new user account
- `POST /api/auth/signin` - Sign in existing user
- `GET /api/auth/me` - Get current user (requires authentication)

## 🐛 Troubleshooting

### "Cannot connect to MongoDB"
- Make sure MongoDB is running (for local setup)
- Check your `MONGODB_URI` in `.env` file
- For Atlas: Verify your IP is whitelisted and credentials are correct

### "Port 3000 already in use"
- Change `PORT` in `.env` file to a different port (e.g., 3001)
- Update `apiUrl` in `app.js` to match the new port

### "CORS error"
- Make sure the backend server is running
- Check that `cors()` middleware is enabled in `server.js`

### Frontend can't connect to backend
- Ensure backend is running on port 3000
- Check browser console for errors
- Verify `apiUrl` in `app.js` matches your backend URL

## 🔒 Security Notes

- Never commit `.env` file to git (it's in `.gitignore`)
- Use a strong, random `JWT_SECRET` in production
- Passwords are hashed with bcrypt (never stored in plain text)
- JWT tokens expire after 7 days

## 📚 Next Steps

- Add password reset functionality
- Add email verification
- Implement refresh tokens
- Add user profile management
- Connect other features (projects, teams, etc.) to database

