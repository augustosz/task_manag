import mongoose, { Schema, model } from 'mongoose';

type ActivityLogDoc = {
  userId?: number | string;
  type?: string;
  ip?: string;
  userAgent?: string;
  metadata?: any;
  ts?: Date;
};

const activityLogSchema = new Schema<ActivityLogDoc>({
  userId: { type: Schema.Types.Mixed },
  type: { type: String },
  ip: { type: String },
  userAgent: { type: String },
  metadata: { type: Schema.Types.Mixed },
  ts: { type: Date, default: () => new Date() },
}, { collection: 'activity_logs', versionKey: false, strict: false });

activityLogSchema.index({ userId: 1, ts: -1 });
activityLogSchema.index({ type: 1, ts: -1 });
// TTL ~90 días sobre campo ts
activityLogSchema.index({ ts: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

const ActivityLogModel = model<ActivityLogDoc>('ActivityLog', activityLogSchema);

export async function insertLog(doc: ActivityLogDoc) {
  await ActivityLogModel.create(doc);
}

export async function findByUserId(userId: number | string, opts?: { from?: Date; to?: Date; type?: string; limit?: number; }) {
  const { from, to, type, limit = 50 } = opts || {};
  const query: any = { userId };
  if (type) query.type = type;
  if (from || to) query.ts = { ...(from ? { $gte: from } : {}), ...(to ? { $lte: to } : {}) };
  return ActivityLogModel.find(query).sort({ ts: -1 }).limit(limit).lean();
}
