
"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Package, IndianRupee } from "lucide-react";

import "./stock.css";

interface StockPurchase {
  _id: string;
  purchaseDate: string;
  amount: number;
  notes?: string;
}

export default function StockPage() {
  const [purchases, setPurchases] = useState<StockPurchase[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);
  const [purchaseDate, setPurchaseDate] = useState("");
  const [amount, setAmount] = useState("");
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const today = new Date();

    const localDate = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");

    setPurchaseDate(localDate);
    fetchPurchases();
  }, []);

  async function fetchPurchases() {
    try {
      setLoading(true);

      const response = await fetch("/api/stock");
      const result = await response.json();

      if (result.success) {
        setPurchases(result.purchases);
        setTotalSpent(result.totalSpent);
      } else {
        setError(result.message || "Unable to fetch stock purchases.");
      }
    } catch (error) {
      console.error("Fetch stock error:", error);
      setError("Unable to load stock purchases.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!purchaseDate || !amount || Number(amount) <= 0) {
      setError("Please enter a valid date and purchase amount.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/stock", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          purchaseDate,
          amount: Number(amount),
          notes,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to save purchase.");
        return;
      }

      setAmount("");
      setNotes("");

      await fetchPurchases();
    } catch (error) {
      console.error("Add stock purchase error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this stock purchase?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/stock?id=${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to delete purchase.");
        return;
      }

      await fetchPurchases();
    } catch (error) {
      console.error("Delete stock purchase error:", error);
      setError("Unable to delete this purchase.");
    }
  }

  function formatCurrency(value: number) {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value);
  }

  function formatDate(date: string) {
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  return (
    <div className="stock-page">

      <div className="stock-header">
        <div>
          <p className="page-eyebrow">BUSINESS MANAGEMENT</p>
          <h1>Stock Management</h1>
          <p className="page-description">
            Keep track of money spent purchasing stock.
          </p>
        </div>
      </div>

      <div className="stock-summary">
        <div className="stock-summary-card">
          <div className="stock-summary-icon">
            <IndianRupee size={19} />
          </div>
          <div>
            <p>Total Stock Investment</p>
            <h2>{formatCurrency(totalSpent)}</h2>
          </div>
        </div>

        <div className="stock-summary-card">
          <div className="stock-summary-icon">
            <Package size={19} />
          </div>
          <div>
            <p>Total Purchases</p>
            <h2>{purchases.length}</h2>
          </div>
        </div>
      </div>

      <div className="stock-form-section">
        <div className="section-title">
          <h3>Add Stock Purchase</h3>
          <p>Record the amount spent when purchasing new stock.</p>
        </div>

        <form onSubmit={handleSubmit} className="stock-form">

          <div className="stock-form-grid">

            <div className="form-group">
              <label htmlFor="purchaseDate">Purchase Date</label>
              <input
                id="purchaseDate"
                type="date"
                value={purchaseDate}
                onChange={(e) => setPurchaseDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="purchaseAmount">Purchase Amount (₹)</label>
              <input
                id="purchaseAmount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount spent"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group stock-notes">
              <label htmlFor="stockNotes">Notes (Optional)</label>
              <input
                id="stockNotes"
                type="text"
                placeholder="e.g. New stock purchased from supplier"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

          </div>

          {error && <p className="stock-error">{error}</p>}

          <div className="stock-form-actions">
            <button type="submit" disabled={saving}>
              <Plus size={17} />
              {saving ? "Saving..." : "Save Purchase"}
            </button>
          </div>

        </form>
      </div>

      <div className="stock-history-section">
        <div className="section-title">
          <h3>Purchase History</h3>
          <p>All recorded stock purchases.</p>
        </div>

        {loading ? (
          <p className="stock-empty">Loading purchases...</p>
        ) : purchases.length === 0 ? (
          <div className="stock-empty">
            <Package size={28} />
            <h4>No stock purchases recorded</h4>
            <p>Your purchase records will appear here.</p>
          </div>
        ) : (
          <div className="stock-table-wrapper">
            <table className="stock-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Purchase Amount</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {purchases.map((purchase) => (
                  <tr key={purchase._id}>
                    <td data-label="Date">
                      {formatDate(purchase.purchaseDate)}
                    </td>

                    <td data-label="Purchase Amount" className="stock-amount">
                      {formatCurrency(purchase.amount)}
                    </td>

                    <td data-label="Notes">
                      {purchase.notes || "—"}
                    </td>

                    <td data-label="Action">
                      <button
                        type="button"
                        className="delete-stock-btn"
                        onClick={() => handleDelete(purchase._id)}
                        aria-label="Delete purchase"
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
