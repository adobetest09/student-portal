import mongoose from 'mongoose';

const mediaSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['image', 'video'], required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 150 },
    url: { type: String, required: true },
    thumbUrl: { type: String },
    posterUrl: { type: String },
    source: { type: String, enum: ['cloudinary', 'url'], default: 'cloudinary' },
    publicId: { type: String },
    sizeBytes: { type: Number },
    width: { type: Number },
    height: { type: Number },
    duration: { type: Number },
  },
  { timestamps: true }
);

mediaSchema.index({ type: 1, createdAt: -1 });

export default mongoose.model('Media', mediaSchema);
