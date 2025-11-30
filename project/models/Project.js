import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
    trim: true,
  },
  category: {
    type: String,
    required: true,
    enum: ['Web Development', 'Mobile App', 'AI/ML', 'Blockchain', 'Game Development', 'IoT', 'Other'],
  },
  techStack: {
    type: [String],
    default: [],
  },
  teamSizeNeeded: {
    type: Number,
    required: true,
    min: 1,
    max: 20,
  },
  duration: {
    type: String,
    required: true,
    enum: ['1-2 weeks', '1 month', '2-3 months', 'Long term'],
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  creatorName: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'cancelled'],
    default: 'active',
  },
  members: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  createdAt: {
    type: Date,
    default: Date.now,
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

// Update the updatedAt field before saving
projectSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export const Project = mongoose.model('Project', projectSchema);

