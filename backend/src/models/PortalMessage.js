import mongoose from 'mongoose';

// The original message is kept intact. Its three parts are only for the timeline.
const messageSchema = new mongoose.Schema({
  kind: { type: String, enum: ['original', 'letter', 'reply'], required: true },
  title: { type: String, maxlength: 120 },
  message: { type: String, required: true, maxlength: 20000 },
  sentAt: { type: Date, required: true },
  parts: {
    type: [{ message: String, sentAt: Date }],
    default: undefined,
  },
});

messageSchema.index({ sentAt: -1, _id: -1 });
export default mongoose.model('PortalMessage', messageSchema);
