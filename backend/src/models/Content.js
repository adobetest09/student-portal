import mongoose from 'mongoose';

export const DEFAULT_CONTENT = {
  letterTitle: 'Our Message',
  letterBody:
    "Welcome to the Student Portal!\n\nThis platform is designed to keep you connected, informed, and inspired. Here, you can explore important updates, access resources, and stay engaged with your academic journey. We believe in your potential and are committed to supporting you every step of the way.\n\nWhether you are revisiting cherished campus memories in our Image Gallery, watching highlights in the Video section, or sharing your thoughts below, know that every step you take shapes a brighter tomorrow.\n\nTogether, let's learn, grow, and achieve greater heights!",
  gallerySubtitle: 'A glimpse into our journey together...',
  videoSubtitle: 'Relive our favorite moments in motion...',
  homeMotto: 'Dream • Learn • Achieve',
  galleryMotto: 'Together Towards a Brighter Future',
};

const contentSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'main', unique: true },
    // Only an explicit reply can set this pointer. Home letter edits never touch it.
    latestReplyId: { type: mongoose.Schema.Types.ObjectId, ref: 'PortalMessage', select: false },
    letterTitle: { type: String, default: DEFAULT_CONTENT.letterTitle, maxlength: 120 },
    letterBody: { type: String, default: DEFAULT_CONTENT.letterBody, maxlength: 20000 },
    gallerySubtitle: { type: String, default: DEFAULT_CONTENT.gallerySubtitle, maxlength: 200 },
    videoSubtitle: { type: String, default: DEFAULT_CONTENT.videoSubtitle, maxlength: 200 },
    homeMotto: { type: String, default: DEFAULT_CONTENT.homeMotto, maxlength: 80 },
    galleryMotto: { type: String, default: DEFAULT_CONTENT.galleryMotto, maxlength: 80 },
  },
  { timestamps: true }
);

export default mongoose.model('Content', contentSchema);
