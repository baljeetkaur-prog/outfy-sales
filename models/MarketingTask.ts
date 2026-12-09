
import { Schema, models, model } from "mongoose";

const MarketingTaskSchema = new Schema(
  {
    taskTitle: {
      type: String,
      required: true,
    },
    platform: {
      type: String,
      enum: ["Instagram", "Facebook", "Both", "Other"],
      default: "Instagram",
    },
    status: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending",
    },
    dueDate: {
      type: Date,
      default: null,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const MarketingTask =
  models.MarketingTask ||
  model("MarketingTask", MarketingTaskSchema);

export default MarketingTask;
