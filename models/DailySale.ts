
import mongoose, { Schema, models, model } from "mongoose";

const DailySaleSchema = new Schema(
  {
    saleDate: { type: Date, required: true },
    totalAmount: { type: Number, required: true, min: 0 },
    piecesSold: { type: Number, required: true, min: 0 },

    costOfStockSold: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },

    notes: { type: String, default: "" },
  },
  { timestamps: true }
);

const DailySale =
  models.DailySale || model("DailySale", DailySaleSchema);

export default DailySale;
