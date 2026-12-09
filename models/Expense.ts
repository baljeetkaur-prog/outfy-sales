
import { Schema, models, model } from "mongoose";

const ExpenseSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      enum: [
        "Packaging",
        "Shipping",
        "Marketing",
        "Rent",
        "Utilities",
        "Other",
      ],
      default: "Other",
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    expenseDate: {
      type: Date,
      required: true,
    },
    notes: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

const Expense =
  models.Expense || model("Expense", ExpenseSchema);

export default Expense;
