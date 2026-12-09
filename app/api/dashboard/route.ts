
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import DailySale from "@/models/DailySale";
import StockPurchase from "@/models/StockPurchase";
import Expense from "@/models/Expense";

export async function GET() {
  try {
    await connectDB();

    const [sales, stockPurchases, expenses] = await Promise.all([
      DailySale.find().lean(),
      StockPurchase.find().lean(),
      Expense.find().lean(),
    ]);

    const totalRevenue = sales.reduce(
      (sum, sale) => sum + sale.totalAmount,
      0
    );

    const totalPiecesSold = sales.reduce(
      (sum, sale) => sum + sale.piecesSold,
      0
    );

    const totalCostOfStockSold = sales.reduce(
      (sum, sale) => sum + (sale.costOfStockSold || 0),
      0
    );

    const totalStockPurchases = stockPurchases.reduce(
      (sum, purchase) => sum + purchase.amount,
      0
    );

    const totalExpenses = expenses.reduce(
      (sum, expense) => sum + expense.amount,
      0
    );

    const netProfit =
      totalRevenue - totalCostOfStockSold - totalExpenses;

    const currentYear = new Date().getFullYear();

    const monthlyData = Array.from({ length: 12 }, (_, index) => {
      const month = index;

      const monthSales = sales.filter((sale) => {
        const date = new Date(sale.saleDate);
        return (
          date.getMonth() === month &&
          date.getFullYear() === currentYear
        );
      });

      const monthStock = stockPurchases.filter((purchase) => {
        const date = new Date(purchase.purchaseDate);
        return (
          date.getMonth() === month &&
          date.getFullYear() === currentYear
        );
      });

      const monthExpenses = expenses.filter((expense) => {
        const date = new Date(expense.expenseDate);
        return (
          date.getMonth() === month &&
          date.getFullYear() === currentYear
        );
      });

      const revenue = monthSales.reduce(
        (sum, sale) => sum + sale.totalAmount,
        0
      );

      const costOfStockSold = monthSales.reduce(
        (sum, sale) => sum + (sale.costOfStockSold || 0),
        0
      );

      const expensesAmount = monthExpenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
      );

      const profit = revenue - costOfStockSold - expensesAmount;

      return {
        month: new Date(currentYear, month, 1).toLocaleString(
          "en-IN",
          { month: "short" }
        ),
        revenue,
        stock: monthStock.reduce(
          (sum, purchase) => sum + purchase.amount,
          0
        ),
        expenses: expensesAmount,
        costOfStockSold,
        profit,
      };
    });

    return NextResponse.json({
      success: true,
      summary: {
        totalRevenue,
        totalPiecesSold,
        totalStockPurchases,
        totalExpenses,
        totalCostOfStockSold,
        netProfit,
      },
      monthlyData,
    });
  } catch (error) {
    console.error("Dashboard API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch dashboard data",
      },
      { status: 500 }
    );
  }
}
