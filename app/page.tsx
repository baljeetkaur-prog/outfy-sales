
"use client";

import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

import "./dashboard.css";

interface DashboardData {
  totalRevenue: number;
  totalPiecesSold: number;
  totalStockPurchases: number;
  totalExpenses: number;
  totalCostOfStockSold: number;
  netProfit: number;
}

interface MonthlyData {
  month: string;
  revenue: number;
  stock: number;
  expenses: number;
  costOfStockSold: number;
  profit: number;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [monthlyData, setMonthlyData] = useState<MonthlyData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchDashboard() {
      try {
        const response = await fetch("/api/dashboard");
        const result = await response.json();

        if (result.success) {
          setData(result.summary);
          setMonthlyData(result.monthlyData);
        }
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchDashboard();
  }, []);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <p className="dashboard-greeting">OVERVIEW</p>
          <h1>Dashboard</h1>
          <p className="dashboard-subtitle">
            Here's what's happening with your business.
          </p>
        </div>

        <div className="dashboard-date">
          Business Overview
        </div>
      </div>

      <div className="dashboard-welcome">
        <div>
          <p>WELCOME TO THREADLY</p>
          <h2>Manage your business with clarity.</h2>
          <span>
            Track your sales, expenses and business performance
            all in one place.
          </span>
        </div>
      </div>

      <div className="dashboard-section-heading">
        <h3>Business Overview</h3>
        <p>All-time business performance</p>
      </div>

      {loading ? (
        <p className="dashboard-loading">Loading dashboard...</p>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <p>Total Revenue</p>
              <h2>{formatCurrency(data?.totalRevenue || 0)}</h2>
              <span>Sales generated</span>
            </div>

            <div className="stat-card">
              <p>Net Profit</p>
              <h2
                className={
                  (data?.netProfit || 0) >= 0
                    ? "profit-positive"
                    : "profit-negative"
                }
              >
                {formatCurrency(data?.netProfit || 0)}
              </h2>
              <span>After stock cost and expenses</span>
            </div>

            <div className="stat-card">
              <p>Pieces Sold</p>
              <h2>{data?.totalPiecesSold || 0}</h2>
              <span>Total items sold</span>
            </div>

            <div className="stat-card">
              <p>Stock Purchases</p>
              <h2>{formatCurrency(data?.totalStockPurchases || 0)}</h2>
              <span>Money spent on stock</span>
            </div>

            <div className="stat-card">
              <p>Other Expenses</p>
              <h2>{formatCurrency(data?.totalExpenses || 0)}</h2>
              <span>Business expenses</span>
            </div>
          </div>

          <div className="dashboard-chart-section">
            <div className="dashboard-section-heading">
              <h3>Monthly Performance</h3>
              <p>Revenue, costs and profit this year</p>
            </div>

          
<div className="chart-container">
  <div className="chart-scroll-wrapper">
    <div className="chart-inner">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={monthlyData}
          margin={{
            top: 15,
            right: 20,
            left: 10,
            bottom: 5,
          }}
          barCategoryGap="20%"
          barGap={3}
        >
          <CartesianGrid
            strokeDasharray="3 3"
            vertical={false}
            stroke="#eeeae2"
          />

          <XAxis
            dataKey="month"
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#88847b", fontSize: 12 }}
            interval={0}
          />

          <YAxis
            axisLine={false}
            tickLine={false}
            width={65}
            tick={{ fill: "#88847b", fontSize: 11 }}
            tickFormatter={(value) =>
              value >= 1000
                ? `₹${(value / 1000).toFixed(0)}k`
                : `₹${value}`
            }
          />

          <Tooltip
            formatter={(value) => formatCurrency(Number(value))}
            contentStyle={{
              borderRadius: "8px",
              border: "1px solid #eeeae2",
              fontSize: "12px",
            }}
          />

          <Legend
            verticalAlign="bottom"
            height={40}
            wrapperStyle={{ fontSize: "12px" }}
          />

          <Bar
            dataKey="revenue"
            name="Revenue"
            fill="#b99a61"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
          />

          <Bar
            dataKey="costOfStockSold"
            name="Stock Cost"
            fill="#d9c8a8"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
          />

          <Bar
            dataKey="expenses"
            name="Expenses"
            fill="#8a9285"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
          />

          <Bar
            dataKey="profit"
            name="Net Profit"
            fill="#647b62"
            radius={[4, 4, 0, 0]}
            maxBarSize={24}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  </div>
</div>

          </div>
        </>
      )}
    </div>
  );
}
