import { Schema, model, Types } from "mongoose";

export interface ClauseVersionDocument {
  version: number;
  body: string;
  createdBy: Types.ObjectId;
  createdAt: Date;
}
export interface ClauseDocument {
  tenantId: Types.ObjectId;
  key: string;
  title: string;
  category: string;
  body: string;
  version: number;
  versions: ClauseVersionDocument[];
  status: "ACTIVE" | "ARCHIVED";
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
}

const clauseVersionSchema = new Schema<ClauseVersionDocument>({
  version: { type: Number, required: true },
  body: { type: String, required: true, maxlength: 20000 },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now, required: true }
}, { _id: false });
const clauseSchema = new Schema<ClauseDocument>({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
  key: { type: String, required: true, trim: true, lowercase: true, maxlength: 80 },
  title: { type: String, required: true, trim: true, maxlength: 160 },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  body: { type: String, required: true, maxlength: 20000 },
  version: { type: Number, required: true, default: 1 },
  versions: { type: [clauseVersionSchema], default: [] },
  status: { type: String, enum: ["ACTIVE", "ARCHIVED"], default: "ACTIVE", required: true },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: "User", required: true }
}, { timestamps: true, versionKey: "__v" });
clauseSchema.index({ tenantId: 1, key: 1 }, { unique: true });
clauseSchema.index({ tenantId: 1, status: 1, category: 1 });
export const Clause = model<ClauseDocument>("Clause", clauseSchema);
