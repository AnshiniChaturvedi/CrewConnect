import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import { User } from './models/User.js';
import { Project } from './models/Project.js';
import { Activity } from './models/Activity.js';
import { sendVerificationEmail, sendPasswordResetEmail } from './services/emailService.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('.')); // Serve static files

// Database Connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/crewconnect', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('✅ Connected to MongoDB'))
.catch((err) => console.error('❌ MongoDB connection error:', err));

// Helper function to log activities to database
const logActivity = async (type, description, metadata = {}, userId = null, projectId = null, req = null) => {
  try {
    const activity = new Activity({
      type,
      description,
      metadata,
      userId: userId || null,
      projectId: projectId || null,
      ipAddress: req ? req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress : null,
      userAgent: req ? req.headers['user-agent'] : null,
    });
    await activity.save();
  } catch (error) {
    // Don't fail the main operation if activity logging fails
    console.error('Failed to log activity:', error);
  }
};

// Authentication Middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key', (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
};

// Routes

// Sign Up Route
app.post('/api/auth/signup', async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'User with this email already exists' });
    }

    // Store password in plain text (as requested)
    // NOTE: This is a security risk - passwords should be hashed in production

    // Generate verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpiry = new Date();
    verificationTokenExpiry.setHours(verificationTokenExpiry.getHours() + 24); // 24 hours expiry

    // Create user
    const user = new User({
      name,
      email,
      password: password, // Storing in plain text as requested
      verificationToken,
      verificationTokenExpiry,
    });

    await user.save();

    // Log user signup activity to database
    await logActivity(
      'user_signup',
      `New user registered: ${name} (${email})`,
      { email, name },
      user._id,
      null,
      req
    );

    // Send verification email
    try {
      await sendVerificationEmail(email, name, verificationToken);
      // Log email sent activity
      await logActivity(
        'email_sent',
        `Verification email sent to ${email}`,
        { email, emailType: 'verification' },
        user._id,
        null,
        req
      );
    } catch (emailError) {
      // Log email failure to database
      await logActivity(
        'email_failed',
        `Failed to send verification email to ${email}`,
        { 
          email, 
          emailType: 'verification',
          error: emailError.message 
        },
        user._id,
        null,
        req
      );
      
      // If email config is missing, provide helpful message
      if (emailError.message.includes('Email configuration missing') || 
          emailError.message.includes('Email service not configured')) {
        console.error('\n⚠️  EMAIL SETUP REQUIRED:');
        console.error('   1. Create a .env file in the project folder');
        console.error('   2. Add EMAIL_USER=your-email@gmail.com');
        console.error('   3. Add EMAIL_APP_PASSWORD=your-app-password');
        console.error('   4. See EMAIL_SETUP.md for detailed instructions\n');
      }
      
      // Don't fail signup if email fails, but log the error
      // User can still sign up and verify later
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Account created successfully. Please check your email to verify your account.',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
      },
    });
  } catch (error) {
    console.error('Signup error:', error);
    res.status(500).json({ error: 'Server error during signup' });
  }
});

// Sign In Route
app.post('/api/auth/signin', async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Verify password (comparing plain text as requested)
    if (password !== user.password) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '7d' }
    );

    // Log user signin activity to database
    await logActivity(
      'user_signin',
      `User signed in: ${user.name} (${user.email})`,
      { email: user.email },
      user._id,
      null,
      req
    );

    res.json({
      message: 'Sign in successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
      },
    });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ error: 'Server error during signin' });
  }
});

// Get Current User Route (Protected)
app.get('/api/auth/me', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
      },
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Email Verification Route
app.get('/api/auth/verify-email', async (req, res) => {
  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({ error: 'Verification token is required' });
    }

    // Find user with this verification token
    const user = await User.findOne({
      verificationToken: token,
      verificationTokenExpiry: { $gt: new Date() }, // Token not expired
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired verification token' });
    }

    // Mark email as verified and clear verification token
    user.emailVerified = true;
    user.verificationToken = null;
    user.verificationTokenExpiry = null;
    await user.save();

    // Log email verification activity to database
    await logActivity(
      'email_verification',
      `Email verified for user: ${user.name} (${user.email})`,
      { email: user.email },
      user._id,
      null,
      req
    );

    res.json({
      message: 'Email verified successfully!',
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        emailVerified: user.emailVerified,
      },
    });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ error: 'Server error during email verification' });
  }
});

// Resend Verification Email Route
app.post('/api/auth/resend-verification', authenticateToken, async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.emailVerified) {
      return res.status(400).json({ error: 'Email is already verified' });
    }

    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationTokenExpiry = new Date();
    verificationTokenExpiry.setHours(verificationTokenExpiry.getHours() + 24);

    user.verificationToken = verificationToken;
    user.verificationTokenExpiry = verificationTokenExpiry;
    await user.save();

    // Send verification email
    try {
      await sendVerificationEmail(user.email, user.name, verificationToken);
      // Log email sent activity
      await logActivity(
        'email_sent',
        `Verification email resent to ${user.email}`,
        { email: user.email, emailType: 'verification_resend' },
        user._id,
        null,
        req
      );
      res.json({ message: 'Verification email sent successfully' });
    } catch (emailError) {
      // Log email failure to database
      await logActivity(
        'email_failed',
        `Failed to resend verification email to ${user.email}`,
        { 
          email: user.email, 
          emailType: 'verification_resend',
          error: emailError.message 
        },
        user._id,
        null,
        req
      );
      console.error('Failed to send verification email:', emailError);
      res.status(500).json({ error: 'Failed to send verification email' });
    }
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Forgot Password Route
app.post('/api/auth/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      // Don't reveal if user exists or not for security
      return res.json({ 
        message: 'If an account with that email exists, a password reset link has been sent.' 
      });
    }

    // Generate password reset token
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date();
    resetTokenExpiry.setHours(resetTokenExpiry.getHours() + 1); // 1 hour expiry

    user.passwordResetToken = resetToken;
    user.passwordResetTokenExpiry = resetTokenExpiry;
    await user.save();

    // Log password reset request activity to database
    await logActivity(
      'password_reset_request',
      `Password reset requested for: ${user.email}`,
      { email: user.email },
      user._id,
      null,
      req
    );

    // Send password reset email
    try {
      await sendPasswordResetEmail(user.email, user.name, resetToken);
      // Log email sent activity
      await logActivity(
        'email_sent',
        `Password reset email sent to ${user.email}`,
        { email: user.email, emailType: 'password_reset' },
        user._id,
        null,
        req
      );
      res.json({ 
        message: 'If an account with that email exists, a password reset link has been sent.' 
      });
    } catch (emailError) {
      // Log email failure to database
      await logActivity(
        'email_failed',
        `Failed to send password reset email to ${user.email}`,
        { 
          email: user.email, 
          emailType: 'password_reset',
          error: emailError.message 
        },
        user._id,
        null,
        req
      );
      
      // If email config is missing, provide helpful message
      if (emailError.message.includes('Email configuration missing') || 
          emailError.message.includes('Email service not configured')) {
        console.error('\n⚠️  EMAIL SETUP REQUIRED:');
        console.error('   1. Create a .env file in the project folder');
        console.error('   2. Add EMAIL_USER=your-email@gmail.com');
        console.error('   3. Add EMAIL_APP_PASSWORD=your-app-password');
        console.error('   4. See EMAIL_SETUP.md for detailed instructions\n');
      }
      
      // Don't fail the request if email fails, but log the error
      res.json({ 
        message: 'If an account with that email exists, a password reset link has been sent.',
        warning: 'Email service may not be configured. Check server logs for details.'
      });
    }
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: 'Server error during password reset request' });
  }
});

// Reset Password Route
app.post('/api/auth/reset-password', async (req, res) => {
  try {
    const { token, password } = req.body;

    if (!token || !password) {
      return res.status(400).json({ error: 'Token and password are required' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    // Find user with valid reset token
    const user = await User.findOne({
      passwordResetToken: token,
      passwordResetTokenExpiry: { $gt: new Date() }, // Token not expired
    });

    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired reset token' });
    }

    // Update password (storing in plain text as requested)
    user.password = password;
    user.passwordResetToken = null;
    user.passwordResetTokenExpiry = null;
    await user.save();

    // Log password reset success activity to database
    await logActivity(
      'password_reset_success',
      `Password reset successful for: ${user.email}`,
      { email: user.email },
      user._id,
      null,
      req
    );

    res.json({ message: 'Password reset successfully. You can now sign in with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Server error during password reset' });
  }
});

// Project Routes

// Create Project Route (Protected)
app.post('/api/projects', authenticateToken, async (req, res) => {
  try {
    const { name, description, category, techStack, teamSizeNeeded, duration } = req.body;

    // Validation
    if (!name || !description || !category || !teamSizeNeeded || !duration) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }

    // Get user information
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Parse tech stack string into array
    const techStackArray = techStack
      ? techStack.split(',').map(tech => tech.trim()).filter(Boolean)
      : [];

    // Create project
    const project = new Project({
      name,
      description,
      category,
      techStack: techStackArray,
      teamSizeNeeded: parseInt(teamSizeNeeded),
      duration,
      creator: user._id,
      creatorName: user.name,
      members: [user._id], // Creator is automatically a member
    });

    await project.save();

    // Log project creation activity to database
    await logActivity(
      'project_created',
      `Project created: ${project.name} by ${user.name}`,
      {
        projectName: project.name,
        category: project.category,
        teamSizeNeeded: project.teamSizeNeeded,
        duration: project.duration,
        techStack: project.techStack,
      },
      user._id,
      project._id,
      req
    );

    res.status(201).json({
      message: 'Project created successfully!',
      project: {
        id: project._id,
        name: project.name,
        description: project.description,
        category: project.category,
        techStack: project.techStack,
        teamSizeNeeded: project.teamSizeNeeded,
        duration: project.duration,
        creator: project.creator,
        creatorName: project.creatorName,
        status: project.status,
        createdAt: project.createdAt,
      },
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({ error: 'Server error during project creation' });
  }
});

// Get All Projects Route
app.get('/api/projects', async (req, res) => {
  try {
    const { status, category, creator } = req.query;
    
    // Build query
    const query = {};
    if (status) {
      query.status = status;
    }
    if (category) {
      query.category = category;
    }
    if (creator) {
      query.creator = creator;
    }

    const projects = await Project.find(query)
      .populate('creator', 'name email')
      .populate('members', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      projects: projects.map(project => ({
        id: project._id,
        name: project.name,
        description: project.description,
        category: project.category,
        techStack: project.techStack,
        teamSizeNeeded: project.teamSizeNeeded,
        duration: project.duration,
        creator: {
          id: project.creator._id,
          name: project.creatorName,
        },
        status: project.status,
        membersCount: project.members.length,
        createdAt: project.createdAt,
      })),
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({ error: 'Server error fetching projects' });
  }
});

// Get Single Project Route
app.get('/api/projects/:id', async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('creator', 'name email')
      .populate('members', 'name email');

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    res.json({
      project: {
        id: project._id,
        name: project.name,
        description: project.description,
        category: project.category,
        techStack: project.techStack,
        teamSizeNeeded: project.teamSizeNeeded,
        duration: project.duration,
        creator: {
          id: project.creator._id,
          name: project.creatorName,
        },
        status: project.status,
        members: project.members.map(member => ({
          id: member._id,
          name: member.name,
          email: member.email,
        })),
        createdAt: project.createdAt,
        updatedAt: project.updatedAt,
      },
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({ error: 'Server error fetching project' });
  }
});

// Get User's Projects Route (Protected)
app.get('/api/projects/user/my-projects', authenticateToken, async (req, res) => {
  try {
    const projects = await Project.find({ creator: req.user.userId })
      .populate('members', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      projects: projects.map(project => ({
        id: project._id,
        name: project.name,
        description: project.description,
        category: project.category,
        techStack: project.techStack,
        teamSizeNeeded: project.teamSizeNeeded,
        duration: project.duration,
        status: project.status,
        membersCount: project.members.length,
        createdAt: project.createdAt,
      })),
    });
  } catch (error) {
    console.error('Get user projects error:', error);
    res.status(500).json({ error: 'Server error fetching user projects' });
  }
});

// Join Project Route (Protected)
app.post('/api/projects/:id/join', authenticateToken, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user is already a member
    if (project.members.includes(req.user.userId)) {
      return res.status(400).json({ error: 'You are already a member of this project' });
    }

    // Check if project has space
    if (project.members.length >= project.teamSizeNeeded) {
      return res.status(400).json({ error: 'Project team is full' });
    }

    // Add user to members
    project.members.push(req.user.userId);
    await project.save();

    // Get user info for logging
    const joiningUser = await User.findById(req.user.userId);

    // Log project join activity to database
    await logActivity(
      'project_joined',
      `${joiningUser ? joiningUser.name : 'User'} joined project: ${project.name}`,
      {
        projectName: project.name,
        membersCount: project.members.length,
        teamSizeNeeded: project.teamSizeNeeded,
      },
      req.user.userId,
      project._id,
      req
    );

    res.json({
      message: 'Successfully joined the project!',
      project: {
        id: project._id,
        name: project.name,
        membersCount: project.members.length,
      },
    });
  } catch (error) {
    console.error('Join project error:', error);
    res.status(500).json({ error: 'Server error joining project' });
  }
});

// Activity Routes

// Get User Activities Route (Protected)
app.get('/api/activities', authenticateToken, async (req, res) => {
  try {
    const { type, limit = 50, skip = 0 } = req.query;
    
    // Build query
    const query = { userId: req.user.userId };
    if (type) {
      query.type = type;
    }

    const activities = await Activity.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('projectId', 'name category')
      .select('-__v');

    const total = await Activity.countDocuments(query);

    res.json({
      activities: activities.map(activity => ({
        id: activity._id,
        type: activity.type,
        description: activity.description,
        metadata: activity.metadata,
        project: activity.projectId ? {
          id: activity.projectId._id,
          name: activity.projectId.name,
          category: activity.projectId.category,
        } : null,
        createdAt: activity.createdAt,
      })),
      total,
      limit: parseInt(limit),
      skip: parseInt(skip),
    });
  } catch (error) {
    console.error('Get activities error:', error);
    res.status(500).json({ error: 'Server error fetching activities' });
  }
});

// Get Project Activities Route (Protected - must be project member)
app.get('/api/projects/:id/activities', authenticateToken, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }

    // Check if user is a member of the project
    if (!project.members.includes(req.user.userId) && project.creator.toString() !== req.user.userId) {
      return res.status(403).json({ error: 'Access denied. You must be a member of this project.' });
    }

    const activities = await Activity.find({ projectId: project._id })
      .sort({ createdAt: -1 })
      .limit(100)
      .populate('userId', 'name email')
      .select('-__v');

    res.json({
      activities: activities.map(activity => ({
        id: activity._id,
        type: activity.type,
        description: activity.description,
        metadata: activity.metadata,
        user: activity.userId ? {
          id: activity.userId._id,
          name: activity.userId.name,
          email: activity.userId.email,
        } : null,
        createdAt: activity.createdAt,
      })),
    });
  } catch (error) {
    console.error('Get project activities error:', error);
    res.status(500).json({ error: 'Server error fetching project activities' });
  }
});

// Get All Activities (Admin/System Route - Optional)
app.get('/api/activities/all', authenticateToken, async (req, res) => {
  try {
    // Optional: Add admin check here
    // For now, any authenticated user can see all activities
    // You might want to restrict this to admins only
    
    const { type, userId, projectId, limit = 100, skip = 0 } = req.query;
    
    const query = {};
    if (type) query.type = type;
    if (userId) query.userId = userId;
    if (projectId) query.projectId = projectId;

    const activities = await Activity.find(query)
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip))
      .populate('userId', 'name email')
      .populate('projectId', 'name category')
      .select('-__v');

    const total = await Activity.countDocuments(query);

    res.json({
      activities: activities.map(activity => ({
        id: activity._id,
        type: activity.type,
        description: activity.description,
        metadata: activity.metadata,
        user: activity.userId ? {
          id: activity.userId._id,
          name: activity.userId.name,
          email: activity.userId.email,
        } : null,
        project: activity.projectId ? {
          id: activity.projectId._id,
          name: activity.projectId.name,
          category: activity.projectId.category,
        } : null,
        ipAddress: activity.ipAddress,
        userAgent: activity.userAgent,
        createdAt: activity.createdAt,
      })),
      total,
      limit: parseInt(limit),
      skip: parseInt(skip),
    });
  } catch (error) {
    console.error('Get all activities error:', error);
    res.status(500).json({ error: 'Server error fetching activities' });
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

