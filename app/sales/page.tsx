
"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, IndianRupee, ShoppingBag } from "lucide-react";

import "./sales.css";

interface Sale {
  _id: string;
  saleDate: string;
  totalAmount: number;
  piecesSold: number;
  costOfStockSold: number;
  notes?: string;
}

export default function SalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [saleDate, setSaleDate] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [piecesSold, setPiecesSold] = useState("");
  const [costOfStockSold, setCostOfStockSold] = useState("");
  const [notes, setNotes] = useState("");

  useEffect(() => {
    const today = new Date();
    const localDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    setSaleDate(localDate);
    fetchSales();
  }, []);

  async function fetchSales() {
    try {
      setLoading(true);

      const response = await fetch("/api/sales");
      const result = await response.json();

      if (result.success) {
        setSales(result.sales);
      } else {
        setError(result.message || "Unable to fetch sales.");
      }
    } catch (error) {
      console.error("Fetch sales error:", error);
      setError("Unable to load sales records.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (
      !saleDate ||
      !totalAmount ||
      Number(totalAmount) <= 0 ||
      piecesSold === "" ||
      Number(piecesSold) < 0 ||
      !Number.isInteger(Number(piecesSold)) ||
      costOfStockSold === "" ||
      Number(costOfStockSold) < 0
    ) {
      setError("Please enter valid sale details.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/sales", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          saleDate,
          totalAmount: Number(totalAmount),
          piecesSold: Number(piecesSold),
          costOfStockSold: Number(costOfStockSold),
          notes,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to add sale.");
        return;
      }

      setTotalAmount("");
      setPiecesSold("");
      setCostOfStockSold("");
      setNotes("");

      await fetchSales();
    } catch (error) {
      console.error("Add sale error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this sale?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/sales?id=${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to delete sale.");
        return;
      }

      await fetchSales();
    } catch (error) {
      console.error("Delete sale error:", error);
      setError("Unable to delete this sale.");
    }
  }

  function formatCurrency(amount: number) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const totalRevenue = sales.reduce(
    (sum, sale) => sum + sale.totalAmount,
    0
  );

  const totalPieces = sales.reduce(
    (sum, sale) => sum + sale.piecesSold,
    0
  );

  return (
    <div className="sales-page">
      <div className="sales-header">
        <div>
          <p className="page-eyebrow">BUSINESS MANAGEMENT</p>
          <h1>Sales Tracker</h1>
          <p className="page-description">
            Record and manage your daily sales.
          </p>
        </div>
      </div>

      <div className="sales-summary">
        <div className="sales-summary-card">
          <div className="summary-icon">
            <IndianRupee size={19} />
          </div>
          <div>
            <p>Total Revenue</p>
            <h2>{formatCurrency(totalRevenue)}</h2>
          </div>
        </div>

        <div className="sales-summary-card">
          <div className="summary-icon">
            <ShoppingBag size={19} />
          </div>
          <div>
            <p>Pieces Sold</p>
            <h2>{totalPieces}</h2>
          </div>
        </div>

        <div className="sales-summary-card">
          <div className="summary-icon">
            <Plus size={19} />
          </div>
          <div>
            <p>Sales Entries</p>
            <h2>{sales.length}</h2>
          </div>
        </div>
      </div>

      <div className="sales-form-section">
        <div className="section-title">
          <h3>Add Daily Sale</h3>
          <p>Enter the sales details for the day.</p>
        </div>

        <form onSubmit={handleSubmit} className="sales-form">
          <div className="sales-form-grid">
            <div className="form-group">
              <label htmlFor="saleDate">Sale Date</label>
              <input
                id="saleDate"
                type="date"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="totalAmount">Total Sales Amount (₹)</label>
              <input
                id="totalAmount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={totalAmount}
                onChange={(e) => setTotalAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="piecesSold">Pieces Sold</label>
              <input
                id="piecesSold"
                type="number"
                min="0"
                step="1"
                placeholder="Enter quantity"
                value={piecesSold}
                onChange={(e) => setPiecesSold(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="costOfStockSold">
                Cost of Stock Sold (₹)
              </label>
              <input
                id="costOfStockSold"
                type="number"
                min="0"
                step="0.01"
                placeholder="Enter original cost"
                value={costOfStockSold}
                onChange={(e) => setCostOfStockSold(e.target.value)}
                required
              />
            </div>

            <div className="form-group form-notes">
              <label htmlFor="saleNotes">Notes (Optional)</label>
              <input
                id="saleNotes"
                type="text"
                placeholder="Add any additional details"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          {error && <p className="sales-error">{error}</p>}

          <div className="sales-form-actions">
            <button type="submit" disabled={saving}>
              <Plus size={17} />
              {saving ? "Saving..." : "Save Sale"}
            </button>
          </div>
        </form>
      </div>

      <div className="sales-history-section">
        <div className="section-title">
          <h3>Sales History</h3>
          <p>All your recorded sales entries.</p>
        </div>

        {loading ? (
          <p className="sales-empty">Loading sales...</p>
        ) : sales.length === 0 ? (
          <div className="sales-empty">
            <ShoppingBag size={28} />
            <h4>No sales recorded yet</h4>
            <p>Your sales entries will appear here.</p>
          </div>
        ) : (
          <div className="sales-table-wrapper">
            <table className="sales-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Sales Amount</th>
                  <th>Pieces Sold</th>
                  <th>Stock Cost</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {sales.map((sale) => (
                  <tr key={sale._id}>
                    <td data-label="Date">
                      {formatDate(sale.saleDate)}
                    </td>

                    <td data-label="Sales Amount" className="sale-amount">
                      {formatCurrency(sale.totalAmount)}
                    </td>

                    <td data-label="Pieces Sold">
                      {sale.piecesSold}
                    </td>

                    <td data-label="Stock Cost">
                      {formatCurrency(sale.costOfStockSold)}
                    </td>

                    <td data-label="Notes">
                      {sale.notes || "—"}
                    </td>

                    <td data-label="Action">
                      <button
                        type="button"
                        className="delete-sale-btn"
                        onClick={() => handleDelete(sale._id)}
                        aria-label="Delete sale"
                      >
                        <Trash2 size={17} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
