import mongoose, { Schema, type Document } from "mongoose";

export const PROJECT_STATUSES = ["planned", "ongoing", "completed"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export interface IProject extends Document {
  projectName: string;
  customerName: string;
  location: string;
  contractAmount: number;
  status: ProjectStatus;
  createdAt: Date;
  updatedAt: Date;
}

const projectSchema = new Schema<IProject>(
  {
    projectName: {
      type: String,
      required: [true, "Project name is required"],
      trim: true,
    },
    customerName: {
      type: String,
      required: [true, "Customer name is required"],
      trim: true,
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    contractAmount: {
      type: Number,
      required: [true, "Contract amount is required"],
      min: [0, "Contract amount cannot be negative"],
    },
    status: {
      type: String,
      enum: {
        values: PROJECT_STATUSES,
        message: "Status must be one of: planned, ongoing, completed",
      },
      default: "planned",
    },
  },
  {
    timestamps: true,
  }
);

export const Project = mongoose.model<IProject>("Project", projectSchema);
