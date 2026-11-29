import { Schema, model, Types } from "mongoose";

export interface TemplateFieldDocument {
  key: string;
  label: string;
  type: "TEXT" | "DATE" | "NUMBER" | "EMAIL" | "CHOICE";
  required: boolean;
  options: string[];
}
export interface TemplateSectionDocument {
  heading: string;
  content: string;
  clauseId?: Types.ObjectId;
  clauseVersion?: number;
  optional: boolean;
}
export interface ContractTemplateDocument {
  tenantId: Types.ObjectId;
  name: string;
  description?: string;
  contractType: "NDA" | "MSA" | "SOW" | "SUPPLIER" | "EMPLOYMENT" | "LEASE" | "DPA" | "OTHER";
  version: number;
  status: "DRAFT" | "PENDING_APPROVAL" | "APPROVED" | "RETIRED";
  fields: TemplateFieldDocument[];
  sections: TemplateSectionDocument[];
  createdBy: Types.ObjectId;
  updatedBy: Types.ObjectId;
  submittedAt?: Date;
  approvedAt?: Date;
  approvedBy?: Types.ObjectId;
  basedOnTemplateId?: Types.ObjectId;
}

const fieldSchema = new Schema<TemplateFieldDocument>({
  key: { type: String, required: true, match: /^[a-z][a-zA-Z0-9_]{1,39}$/ },
  label: { type: String, required: true, maxlength: 100 },
  type: { type: String, enum: ["TEXT", "DATE", "NUMBER", "EMAIL", "CHOICE"], required: true },
  required: { type: Boolean, default: true },
  options: { type: [String], default: [] }
}, { _id: false });
const sectionSchema = new Schema<TemplateSectionDocument>({
  heading: { type: String, required: true, maxlength: 160 },
  content: { type: String, required: true, maxlength: 20000 },
  clauseId: { type: Schema.Types.ObjectId, ref: "Clause" },
  clauseVersion: { type: Number, min: 1 },
  optional: { type: Boolean, default: false }
}, { _id: false });
const templateSchema = new Schema<ContractTemplateDocument>({
  tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
  name: { type: String, required: true, trim: true, maxlength: 160 },
  description: { type: String, trim: true, maxlength: 1000 },
  contractType: { type: String, enum: ["NDA", "MSA", "SOW", "SUPPLIER", "EMPLOYMENT", "LEASE", "DPA", "OTHER"], required: true },
  version: { type: Number, required: true, default: 1 },
  status: { type: String, enum: ["DRAFT", "PENDING_APPROVAL", "APPROVED", "RETIRED"], default: "DRAFT", required: true },
  fields: { type: [fieldSchema], default: [] },
  sections: { type: [sectionSchema], default: [] },
  createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  updatedBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
  submittedAt: Date,
  approvedAt: Date,
  approvedBy: { type: Schema.Types.ObjectId, ref: "User" },
  basedOnTemplateId: { type: Schema.Types.ObjectId, ref: "ContractTemplate" }
}, { timestamps: true, versionKey: "__v" });
templateSchema.index({ tenantId: 1, status: 1, updatedAt: -1 });
templateSchema.index({ tenantId: 1, name: 1, version: 1 }, { unique: true });
export const ContractTemplate = model<ContractTemplateDocument>("ContractTemplate", templateSchema);
