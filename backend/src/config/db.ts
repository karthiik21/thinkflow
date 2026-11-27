import mongoose from 'mongoose';

export async function connectDatabase() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes('<db_password>')) {
    throw new Error('MONGODB_URI is missing or contains the <db_password> placeholder');
  }
  await mongoose.connect(uri, { dbName: 'thinkflow_db' });
  console.log('MongoDB Atlas connected');
}
