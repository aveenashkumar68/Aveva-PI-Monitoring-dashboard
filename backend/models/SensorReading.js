import mongoose from 'mongoose';

const sensorReadingSchema = new mongoose.Schema(
  {
    machineId: { type: String, required: true, index: true },
    temperature: { type: Number, required: true },
    pressure: { type: Number, required: true },
    vibration: { type: Number, required: true },
    machineStatus: { type: String, default: 'Running' },
    source: { type: String, default: 'Simulator' },
    timestamp: { type: Date, default: Date.now },
  },
  {
    collection: 'SensorReadings',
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

sensorReadingSchema.index({ machineId: 1, timestamp: -1 });

export default mongoose.model('SensorReading', sensorReadingSchema);
