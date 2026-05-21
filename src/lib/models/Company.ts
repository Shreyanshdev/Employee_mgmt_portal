import mongoose, { Document, Schema } from "mongoose";

export interface IWorkingHoursPolicy {
  name: string;
  officeStartTime: string;
  officeEndTime: string;
  workingDays: string[];
  weeklyOff: string[];
  totalDailyHours: number;
}

export interface IHoliday {
  date: Date;
  name: string;
}

export interface ICompany extends Document {
  name: string;
  address?: string;
  logo?: string;
  contactNumber?: string;
  email?: string;
  gstNumber?: string;
  website?: string;

  // Payroll settings
  overtimeMultiplier: number;
  pfPercentage: number;
  taxPercentage: number;
  maxLeavesPerMonth: number;

  // Working hours
  workingHoursPolicy: IWorkingHoursPolicy;

  // Company holidays
  holidays: IHoliday[];

  createdAt: Date;
  updatedAt: Date;
}

const WorkingHoursPolicySchema = new Schema<IWorkingHoursPolicy>({
  name: { type: String, default: "Standard" },
  officeStartTime: { type: String, default: "09:00" },
  officeEndTime: { type: String, default: "18:00" },
  workingDays: { type: [String], default: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] },
  weeklyOff: { type: [String], default: ["Sunday"] },
  totalDailyHours: { type: Number, default: 9 },
}, { _id: false });

const HolidaySchema = new Schema<IHoliday>({
  date: { type: Date, required: true },
  name: { type: String, required: true },
}, { _id: false });

const CompanySchema = new Schema<ICompany>(
  {
    name: { type: String, required: true },
    address: { type: String },
    logo: { type: String },
    contactNumber: { type: String },
    email: { type: String },
    gstNumber: { type: String },
    website: { type: String },

    overtimeMultiplier: { type: Number, default: 1.5 },
    pfPercentage: { type: Number, default: 12 },
    taxPercentage: { type: Number, default: 10 },
    maxLeavesPerMonth: { type: Number, default: 2 },

    workingHoursPolicy: { type: WorkingHoursPolicySchema, default: () => ({}) },
    holidays: { type: [HolidaySchema], default: [] },
  },
  { timestamps: true }
);

export const Company = mongoose.models.Company ?? mongoose.model<ICompany>("Company", CompanySchema);
