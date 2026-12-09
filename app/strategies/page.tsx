
"use client";

import { useEffect, useState } from "react";
import {
  Lightbulb,
  TrendingUp,
  Package,
  Wallet,
  ShoppingBag,
  ClipboardCheck,
  RefreshCw,
} from "lucide-react";

import "./strategies.css";

interface Sale {
  _id: string;
  saleDate: string;
  totalAmount: number;
  piecesSold: number;
}

interface StockPurchase {
  _id: string;
  purchaseDate: string;
  amount: number;
}

interface Expense {
  _id: string;
  title: string;
  category: string;
  amount: number;
  expenseDate: string;
}

interface MarketingTask {
  _id: string;
  taskTitle: string;
  status: "Pending" | "Completed";
}

interface Strategy {
  title: string;
  description: string;
  action: string;
  type: "sales" | "stock" | "expenses" | "marketing" | "general";
}

export default function StrategiesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [stock, setStock] = useState<StockPurchase[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [tasks, setTasks] = useState<MarketingTask[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchBusinessData();
  }, []);

  async function fetchBusinessData() {
    try {
      setLoading(true);
      setError("");

      const [salesResponse, stockResponse, expenseResponse, marketingResponse] =
        await Promise.all([
          fetch("/api/sales"),
          fetch("/api/stock"),
          fetch("/api/expenses"),
          fetch("/api/marketing"),
        ]);

      if (
        !salesResponse.ok ||
        !stockResponse.ok ||
        !expenseResponse.ok ||
        !marketingResponse.ok
      ) {
        throw new Error("Unable to fetch business information.");
      }

      const [salesResult, stockResult, expenseResult, marketingResult] =
        await Promise.all([
          salesResponse.json(),
          stockResponse.json(),
          expenseResponse.json(),
          marketingResponse.json(),
        ]);

      if (
        !salesResult.success ||
        !stockResult.success ||
        !expenseResult.success ||
        !marketingResult.success
      ) {
        throw new Error("Unable to load all business records.");
      }

      setSales(salesResult.sales || []);
      setStock(stockResult.purchases || []);
      setExpenses(expenseResult.expenses || []);
      setTasks(marketingResult.tasks || []);
    } catch (error) {
      console.error("Strategies data error:", error);
      setError(
        error instanceof Error
          ? error.message
          : "Unable to load business data."
      );
    } finally {
      setLoading(false);
    }
  }

  function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  }

  const totalRevenue = sales.reduce(
    (sum, sale) => sum + sale.totalAmount,
    0
  );

  const totalPieces = sales.reduce(
    (sum, sale) => sum + sale.piecesSold,
    0
  );

  const totalStock = stock.reduce(
    (sum, purchase) => sum + purchase.amount,
    0
  );

  const totalExpenses = expenses.reduce(
    (sum, expense) => sum + expense.amount,
    0
  );

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const averageSale = sales.length > 0
    ? totalRevenue / sales.length
    : 0;

  const averageSellingPrice = totalPieces > 0
    ? totalRevenue / totalPieces
    : 0;

  const expenseCategoryTotals = expenses.reduce(
    (totals, expense) => {
      totals[expense.category] =
        (totals[expense.category] || 0) + expense.amount;

      return totals;
    },
    {} as Record<string, number>
  );

  const highestExpenseCategory = Object.entries(expenseCategoryTotals)
    .sort((a, b) => b[1] - a[1])[0];

  const strategies: Strategy[] = [];

  // Sales suggestions

  if (sales.length === 0) {
    strategies.push({
      title: "Start recording your daily sales",
      description:
        "There are no sales entries available yet. Recording sales regularly will help you understand how your business is performing.",
      action:
        "Add your daily sales amount and pieces sold in the Sales Tracker.",
      type: "sales",
    });
  } else {
    strategies.push({
      title: "Monitor your average sales",
      description:
        `Your average revenue per recorded sales entry is ${formatCurrency(averageSale)}. Use this as a reference when reviewing future sales.`,
      action:
        "Compare future sales entries with this average to identify stronger and weaker sales days.",
      type: "sales",
    });

    if (totalPieces > 0) {
      strategies.push({
        title: "Review your average selling amount",
        description:
          `Your recorded revenue averages ${formatCurrency(averageSellingPrice)} per piece sold. This is an overall average, not the price of an individual product.`,
        action:
          "Review whether your current pricing and offers are helping you reach your desired average.",
        type: "sales",
      });
    } else {
      strategies.push({
        title: "Record pieces sold with every sale",
        description:
          "You have sales revenue recorded, but no pieces sold. This makes it difficult to understand your sales volume.",
        action:
          "Enter the number of pieces sold whenever you record daily revenue.",
        type: "sales",
      });
    }
  }

  // Stock suggestions

  if (stock.length === 0) {
    strategies.push({
      title: "Keep your stock purchases updated",
      description:
        "No stock purchases have been recorded. Tracking these purchases will help you understand how much cash is being invested in new stock.",
      action:
        "Record every stock purchase with its date and amount.",
      type: "stock",
    });
  } else {
    strategies.push({
      title: "Review your stock purchasing pattern",
      description:
        `You have recorded ${formatCurrency(totalStock)} in stock purchases across ${stock.length} entries.`,
      action:
        "Review purchase dates and amounts before placing your next stock order.",
      type: "stock",
    });
  }

  // Expense suggestions

  if (expenses.length === 0) {
    strategies.push({
      title: "Record your business expenses",
      description:
        "No other business expenses have been recorded yet. Small expenses can add up over time.",
      action:
        "Add packaging, shipping, marketing and other business expenses as they occur.",
      type: "expenses",
    });
  } else if (highestExpenseCategory) {
    strategies.push({
      title: `Review your ${highestExpenseCategory[0].toLowerCase()} spending`,
      description:
        `${highestExpenseCategory[0]} is currently your highest recorded expense category, at ${formatCurrency(highestExpenseCategory[1])}.`,
      action:
        "Review these expenses to see whether there are opportunities to reduce unnecessary spending.",
      type: "expenses",
    });
  }

  // Marketing suggestions

  if (tasks.length === 0) {
    strategies.push({
      title: "Create a simple marketing routine",
      description:
        "You haven't added any marketing activities yet. Regular social media activity can help keep your clothing business visible.",
      action:
        "Start with a weekly plan for new arrivals, product reels and customer updates.",
      type: "marketing",
    });
  } else if (pendingTasks > 0) {
    strategies.push({
      title: "Complete your pending marketing activities",
      description:
        `You currently have ${pendingTasks} pending marketing task${pendingTasks === 1 ? "" : "s"} and ${completedTasks} completed.`,
      action:
        "Review your checklist and complete the pending activities according to their due dates.",
      type: "marketing",
    });
  } else {
    strategies.push({
      title: "Keep your marketing consistent",
      description:
        "All your recorded marketing tasks are completed. Consistent activity can help maintain your social media presence.",
      action:
        "Add the next set of posts, reels and promotional activities to your checklist.",
      type: "marketing",
    });
  }

  const strategyIcons = {
    sales: TrendingUp,
    stock: Package,
    expenses: Wallet,
    marketing: ClipboardCheck,
    general: Lightbulb,
  };

  return (
    <div className="strategies-page">

      <div className="strategies-header">
        <div>
          <p className="page-eyebrow">BUSINESS MANAGEMENT</p>
          <h1>Business Strategies</h1>
          <p className="page-description">
            Practical suggestions based on your business records.
          </p>
        </div>

        <button
          type="button"
          className="refresh-strategies-btn"
          onClick={fetchBusinessData}
          disabled={loading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="strategies-empty">
          <p>Analysing your business records...</p>
        </div>
      ) : error ? (
        <div className="strategies-error">
          <p>{error}</p>
          <button type="button" onClick={fetchBusinessData}>
            Try Again
          </button>
        </div>
      ) : (
        <>
          <div className="strategy-welcome">
            <div className="strategy-welcome-icon">
              <Lightbulb size={23} />
            </div>
            <div>
              <h2>Ideas to help your business grow</h2>
              <p>
                These suggestions are generated from your recorded sales,
                stock purchases, expenses and marketing activities.
              </p>
            </div>
          </div>

          <div className="strategy-overview">
            <div className="strategy-overview-card">
              <p>Total Revenue</p>
              <h3>{formatCurrency(totalRevenue)}</h3>
              <span>Recorded sales</span>
            </div>

            <div className="strategy-overview-card">
              <p>Pieces Sold</p>
              <h3>{totalPieces}</h3>
              <span>Total recorded quantity</span>
            </div>

            <div className="strategy-overview-card">
              <p>Stock Purchases</p>
              <h3>{formatCurrency(totalStock)}</h3>
              <span>Recorded stock spending</span>
            </div>

            <div className="strategy-overview-card">
              <p>Other Expenses</p>
              <h3>{formatCurrency(totalExpenses)}</h3>
              <span>Recorded business expenses</span>
            </div>
          </div>

          <div className="strategies-section-heading">
            <div>
              <h3>Suggested Actions</h3>
              <p>Recommendations based on your current records.</p>
            </div>
            <span>{strategies.length} suggestions</span>
          </div>

          <div className="strategies-list">
            {strategies.map((strategy, index) => {
              const Icon = strategyIcons[strategy.type];

              return (
                <div className="strategy-card" key={index}>
                  <div className={`strategy-icon strategy-${strategy.type}`}>
                    <Icon size={20} />
                  </div>

                  <div className="strategy-content">
                    <span className="strategy-number">
                      SUGGESTION {index + 1}
                    </span>

                    <h4>{strategy.title}</h4>

                    <p>{strategy.description}</p>

                    <div className="strategy-action">
                      <strong>What to do:</strong>
                      <span>{strategy.action}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="strategy-disclaimer">
            <ShoppingBag size={17} />
            <p>
              These are basic data-based suggestions, not predictions or
              guaranteed business results. The quality of suggestions
              depends on the records entered.
            </p>
          </div>
        </>
      )}

    </div>
  );
}
