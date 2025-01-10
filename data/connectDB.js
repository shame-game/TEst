import mongoose from 'mongoose';

let isConnected = false;
export default async function connectDB() {
  if (isConnected) return;
  if (mongoose.connections[0].readyState) { isConnected = true; return }
  try {
    const db = await mongoose.connect(process.env.MongoDB_URI);
    isConnected = db.connections[0].readyState === 1;
  } catch (error) { throw new Error('Failed to connect to MongoDB' + error) }
}