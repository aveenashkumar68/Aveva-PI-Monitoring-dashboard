import mongoose from 'mongoose';

const machineSchema = new mongoose.Schema(
  {
    machineId: { type: String, required: true, unique: true, trim: true },
    machineName: { type: String, required: true, trim: true },
    machineType: { type: String, required: true, trim: true },
    location: { type: String, required: true, trim: true },
    status: { type: String, default: 'Running' },
    healthState: { type: String, default: 'Healthy' },
    installationDate: { type: Date, default: Date.now },
    lastReadingAt: { type: Date, default: null },
    thresholds: {
      temperature: {
        warning: { type: Number, default: 75 },
        critical: { type: Number, default: 90 },
      },
      pressure: {
        minimum: { type: Number, default: 3 },
        maximum: { type: Number, default: 6 },
      },
      vibration: {
        warning: { type: Number, default: 4 },
        critical: { type: Number, default: 7 },
      },
    },
  },
  {
    collection: 'Machines',
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
      },
    },
  }
);

export default mongoose.model('Machine', machineSchema);
