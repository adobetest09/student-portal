import mongoose from 'mongoose';

const feedbackSchema = new mongoose.Schema(
  {
    studentName: { type: String, default: 'Student', trim: true, maxlength: 60 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
  },
  { timestamps: true }
);

export default mongoose.model('Feedback', feedbackSchema);
