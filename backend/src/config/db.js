import dns from 'node:dns';
import mongoose from 'mongoose';

// Some ISPs / routers (common in India) refuse the SRV DNS lookup that
// "mongodb+srv://" needs -> "querySrv ECONNREFUSED". Using public DNS fixes it.
try {
  dns.setServers(['8.8.8.8', '1.1.1.1', '8.8.4.4']);
} catch {
  /* ignore - fall back to system DNS */
}

export async function connectDB() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 15000,
  });
  console.log(`✅ MongoDB connected (db: ${mongoose.connection.name})`);
}