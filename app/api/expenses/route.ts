
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Expense from "@/models/Expense";

// GET: Fetch expenses
export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");
    const year = searchParams.get("year");

    const filter: Record<string, unknown> = {};

    if (month && year) {
      const startDate = new Date(Number(year), Number(month) - 1, 1);
      const endDate = new Date(Number(year), Number(month), 1);

      filter.expenseDate = {
        $gte: startDate,
        $lt: endDate,
      };
    }

    const expenses = await Expense.find(filter).sort({
      expenseDate: -1,
    });

    const totalSpent = expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    return NextResponse.json({
      success: true,
      expenses,
      totalSpent,
    });
  } catch (error) {
    console.error("Fetch expenses error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch expenses" },
      { status: 500 }
    );
  }
}

// POST: Add expense
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const { title, category, amount, expenseDate, notes } = body;

    if (
      !title?.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !expenseDate ||
      Number.isNaN(new Date(expenseDate).getTime())
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter valid expense details" },
        { status: 400 }
      );
    }

    const expense = await Expense.create({
      title: title.trim(),
      category: category || "Other",
      amount,
      expenseDate: new Date(expenseDate),
      notes: notes || "",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Expense added successfully",
        expense,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add expense error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to add expense" },
      { status: 500 }
    );
  }
}

// DELETE: Delete expense
export async function DELETE(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Expense ID is required" },
        { status: 400 }
      );
    }

    const deletedExpense = await Expense.findByIdAndDelete(id);

    if (!deletedExpense) {
      return NextResponse.json(
        { success: false, message: "Expense not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Expense deleted successfully",
    });
  } catch (error) {
    console.error("Delete expense error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete expense" },
      { status: 500 }
    );
  }
}
