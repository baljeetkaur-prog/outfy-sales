
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import StockPurchase from "@/models/StockPurchase";

// GET: Fetch stock purchases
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

      filter.purchaseDate = {
        $gte: startDate,
        $lt: endDate,
      };
    }

    const purchases = await StockPurchase.find(filter).sort({
      purchaseDate: -1,
    });

    const totalSpent = purchases.reduce(
      (sum, purchase) => sum + purchase.amount,
      0
    );

    return NextResponse.json({
      success: true,
      purchases,
      totalSpent,
    });
  } catch (error) {
    console.error("Fetch stock purchases error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch stock purchases" },
      { status: 500 }
    );
  }
}

// POST: Add stock purchase
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const { purchaseDate, amount, notes } = body;

    if (
      !purchaseDate ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      Number.isNaN(new Date(purchaseDate).getTime())
    ) {
      return NextResponse.json(
        { success: false, message: "Please enter valid purchase details" },
        { status: 400 }
      );
    }

    const purchase = await StockPurchase.create({
      purchaseDate: new Date(purchaseDate),
      amount,
      notes: notes || "",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Stock purchase added successfully",
        purchase,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add stock purchase error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to add stock purchase" },
      { status: 500 }
    );
  }
}

// DELETE: Delete stock purchase
export async function DELETE(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Purchase ID is required" },
        { status: 400 }
      );
    }

    const deletedPurchase = await StockPurchase.findByIdAndDelete(id);

    if (!deletedPurchase) {
      return NextResponse.json(
        { success: false, message: "Stock purchase not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Stock purchase deleted successfully",
    });
  } catch (error) {
    console.error("Delete stock purchase error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete stock purchase" },
      { status: 500 }
    );
  }
}
