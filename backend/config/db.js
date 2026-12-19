import dns from 'dns';
import mongoose from 'mongoose';

export default async function connectDB() {
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/IndustrialEquipmentMonitoring';

  // Use public DNS for mongodb+srv:// when local/ISP DNS refuses SRV lookups
  if (uri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB');
}
