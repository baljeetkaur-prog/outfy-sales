
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import DailySale from "@/models/DailySale";

export async function GET(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const month = searchParams.get("month");
    const year = searchParams.get("year");

    let filter = {};

    if (month && year) {
      const startDate = new Date(Number(year), Number(month) - 1, 1);
      const endDate = new Date(Number(year), Number(month), 1);

      filter = {
        saleDate: {
          $gte: startDate,
          $lt: endDate,
        },
      };
    }

    const sales = await DailySale.find(filter)
      .sort({ saleDate: -1 })
      .lean();

    return NextResponse.json({
      success: true,
      sales,
    });
  } catch (error) {
    console.error("Sales GET error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch sales" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const {
      saleDate,
      totalAmount,
      piecesSold,
      costOfStockSold,
      notes,
    } = body;

    if (
      !saleDate ||
      totalAmount === undefined ||
      piecesSold === undefined ||
      costOfStockSold === undefined
    ) {
      return NextResponse.json(
        { success: false, message: "Please fill all required fields" },
        { status: 400 }
      );
    }

    const newSale = await DailySale.create({
      saleDate,
      totalAmount: Number(totalAmount),
      piecesSold: Number(piecesSold),
      costOfStockSold: Number(costOfStockSold),
      notes: notes || "",
    });

    return NextResponse.json({
      success: true,
      message: "Sale added successfully",
      sale: newSale,
    });
  } catch (error) {
    console.error("Sales POST error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to add sale" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Sale ID is required" },
        { status: 400 }
      );
    }

    const deletedSale = await DailySale.findByIdAndDelete(id);

    if (!deletedSale) {
      return NextResponse.json(
        { success: false, message: "Sale not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Sale deleted successfully",
    });
  } catch (error) {
    console.error("Sales DELETE error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete sale" },
      { status: 500 }
    );
  }
}
