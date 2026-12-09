
import { Schema, models, model } from "mongoose";

const StockPurchaseSchema = new Schema(
  {
    purchaseDate: {
      type: Date,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const StockPurchase =
  models.StockPurchase ||
  model("StockPurchase", StockPurchaseSchema);

export default StockPurchase;
