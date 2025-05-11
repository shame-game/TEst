import mongoose from 'mongoose';

if (!global.mongooseConns) {
  global.mongooseConns = {};       
}

export async function getDb(name) {
  if (global.mongooseConns[name]) return global.mongooseConns[name];
  const uri =
    name === 'dm'
      ? process.env.MongoDB_URI
      : 'mongodb://192.168.1.55:27017/checkin_service';

  if (!uri) {
    throw new Error(`Missing connection string for ${name}`);
  }
  console.log(uri);
  
  const conn = await mongoose
    .createConnection(uri, { bufferCommands: false })
    .asPromise();         
  global.mongooseConns[name] = conn;
  return conn;
}
