import { Schema, model } from 'mongoose';

type AuthEventDoc = {
  userId?: number | string;
  event: 'LOGIN_ATTEMPT' | 'LOGIN_SUCCESS' | 'LOGIN_FAIL' | 'MFA_CHALLENGE' | 'LOCKOUT' | string;
  result?: 'SUCCESS' | 'FAIL' | string;
  context?: any;
  ts?: Date;
};

const authEventSchema = new Schema<AuthEventDoc>({
  userId: { type: Schema.Types.Mixed },
  event: { type: String, required: true },
  result: { type: String },
  context: { type: Schema.Types.Mixed },
  ts: { type: Date, default: () => new Date() },
}, { collection: 'auth_events', versionKey: false, strict: false });

authEventSchema.index({ userId: 1, ts: -1 });
authEventSchema.index({ event: 1, ts: -1 });
// TTL ~30 días
authEventSchema.index({ ts: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 30 });

const AuthEventModel = model<AuthEventDoc>('AuthEvent', authEventSchema);

export async function recordEvent(doc: AuthEventDoc) {
  await AuthEventModel.create(doc);
}

export async function getUserEvents(userId: number | string, opts?: { from?: Date; to?: Date; event?: string; limit?: number; }) {
  const { from, to, event, limit = 50 } = opts || {};
  const query: any = { userId };
  if (event) query.event = event;
  if (from || to) query.ts = { ...(from ? { $gte: from } : {}), ...(to ? { $lte: to } : {}) };
  return AuthEventModel.find(query).sort({ ts: -1 }).limit(limit).lean();
}
