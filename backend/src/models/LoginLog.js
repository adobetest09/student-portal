import mongoose from 'mongoose';

const loginLogSchema = new mongoose.Schema(
  {
    name: { type: String, default: 'Student', trim: true, maxlength: 60 },
    role: { type: String, enum: ['student', 'admin'], default: 'student' },
    success: { type: Boolean, default: true },
    ip: { type: String },
    userAgent: { type: String },
  },
  { timestamps: true }
);

loginLogSchema.index({ createdAt: -1 });

export default mongoose.model('LoginLog', loginLogSchema);
