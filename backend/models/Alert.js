import mongoose from 'mongoose';

const alertSchema = new mongoose.Schema(
  {
    machineId: { type: String, required: true },
    parameter: { type: String, required: true },
    observedValue: { type: Number, required: true },
    thresholdValue: { type: Number, required: true },
    severity: { type: String, required: true },
    message: { type: String, required: true },
    acknowledged: { type: Boolean, default: false },
    acknowledgedAt: { type: Date, default: null },
    timestamp: { type: Date, default: Date.now },
  },
  {
    collection: 'Alerts',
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

alertSchema.index({ machineId: 1, timestamp: -1, acknowledged: 1 });

export default mongoose.model('Alert', alertSchema);
