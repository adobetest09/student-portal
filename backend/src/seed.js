// Optional: adds the original demo photos/videos (external links) so the
// gallery is not empty on first run.  Run once with:  npm run seed
import 'dotenv/config';
import mongoose from 'mongoose';
import { connectDB } from './config/db.js';
import Media from './models/Media.js';

const u = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=1200&q=80`;

const DEMO = [
  { type: 'image', title: 'Main Academic Building', url: u('photo-1562774053-701939374585') },
  { type: 'image', title: 'Sunset Friendship Memories', url: u('photo-1529156069898-49953e39b3ac') },
  { type: 'image', title: 'Graduation Cap & Diploma', url: u('photo-1523050854058-8df90110c9f1') },
  { type: 'image', title: 'Dream • Learn • Achieve Classroom', url: u('photo-1509062522246-3755977927d7') },
  { type: 'image', title: 'Campus Sports Ground', url: u('photo-1574629810360-7efbbe195018') },
  { type: 'image', title: 'Spring Blossoms on Campus', url: u('photo-1522383225653-ed111181a951') },
  { type: 'image', title: 'Library Study Session', url: u('photo-1521587760476-6c12a4b040da') },
  {
    type: 'video',
    title: 'Campus Highlights & Farewell Reel',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
    posterUrl: u('photo-1523240795612-9a054b0db644'),
  },
  {
    type: 'video',
    title: 'Annual Cultural Fest Montage',
    url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
    posterUrl: u('photo-1511632765486-a01980e01a18'),
  },
];

await connectDB();
const existing = await Media.countDocuments({ source: 'url' });
if (existing) {
  console.log(`Demo media already present (${existing} link items). Nothing added.`);
} else {
  await Media.insertMany(
    DEMO.map((d) => ({
      ...d,
      source: 'url',
      thumbUrl: d.type === 'image' ? d.url : d.posterUrl,
    }))
  );
  console.log(`✅ Added ${DEMO.length} demo media items.`);
}
await mongoose.disconnect();
