
"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Wallet, IndianRupee } from "lucide-react";

import "./expenses.css";

interface Expense {
  _id: string;
  title: string;
  category: string;
  amount: number;
  expenseDate: string;
  notes?: string;
}

const categories = [
  "Packaging",
  "Shipping",
  "Marketing",
  "Rent",
  "Utilities",
  "Other",
];

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [totalSpent, setTotalSpent] = useState(0);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Other");
  const [amount, setAmount] = useState("");
  const [expenseDate, setExpenseDate] = useState("");
  const [notes, setNotes] = useState("");

  const [filterCategory, setFilterCategory] = useState("All");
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

    setExpenseDate(localDate);
    fetchExpenses();
  }, []);

  async function fetchExpenses() {
    try {
      setLoading(true);

      const response = await fetch("/api/expenses");
      const result = await response.json();

      if (result.success) {
        setExpenses(result.expenses);
        setTotalSpent(result.totalSpent);
      } else {
        setError(result.message || "Unable to fetch expenses.");
      }
    } catch (error) {
      console.error("Fetch expenses error:", error);
      setError("Unable to load expenses.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!title.trim() || !expenseDate || !amount || Number(amount) <= 0) {
      setError("Please enter a valid title, date and amount.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim(),
          category,
          amount: Number(amount),
          expenseDate,
          notes,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to save expense.");
        return;
      }

      setTitle("");
      setCategory("Other");
      setAmount("");
      setNotes("");

      await fetchExpenses();
    } catch (error) {
      console.error("Add expense error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/expenses?id=${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to delete expense.");
        return;
      }

      await fetchExpenses();
    } catch (error) {
      console.error("Delete expense error:", error);
      setError("Unable to delete this expense.");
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

  const filteredExpenses =
    filterCategory === "All"
      ? expenses
      : expenses.filter((expense) => expense.category === filterCategory);

  return (
    <div className="expenses-page">

      <div className="expenses-header">
        <div>
          <p className="page-eyebrow">BUSINESS MANAGEMENT</p>
          <h1>Expenses</h1>
          <p className="page-description">
            Track your day-to-day business spending.
          </p>
        </div>
      </div>

      <div className="expenses-summary">

        <div className="expenses-summary-card">
          <div className="expenses-summary-icon">
            <IndianRupee size={19} />
          </div>
          <div>
            <p>Total Expenses</p>
            <h2>{formatCurrency(totalSpent)}</h2>
          </div>
        </div>

        <div className="expenses-summary-card">
          <div className="expenses-summary-icon">
            <Wallet size={19} />
          </div>
          <div>
            <p>Expense Entries</p>
            <h2>{expenses.length}</h2>
          </div>
        </div>

      </div>

      <div className="expenses-form-section">
        <div className="section-title">
          <h3>Add New Expense</h3>
          <p>Enter the details of your business expense.</p>
        </div>

        <form onSubmit={handleSubmit} className="expenses-form">

          <div className="expenses-form-grid">

            <div className="form-group">
              <label htmlFor="expenseTitle">Expense Title</label>
              <input
                id="expenseTitle"
                type="text"
                placeholder="e.g. Packaging materials"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="expenseCategory">Category</label>
              <select
                id="expenseCategory"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="expenseAmount">Amount (₹)</label>
              <input
                id="expenseAmount"
                type="number"
                min="0.01"
                step="0.01"
                placeholder="Enter amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="expenseDate">Expense Date</label>
              <input
                id="expenseDate"
                type="date"
                value={expenseDate}
                onChange={(e) => setExpenseDate(e.target.value)}
                required
              />
            </div>

            <div className="form-group expense-notes">
              <label htmlFor="expenseNotes">Notes (Optional)</label>
              <input
                id="expenseNotes"
                type="text"
                placeholder="Add any additional details"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

          </div>

          {error && <p className="expenses-error">{error}</p>}

          <div className="expenses-form-actions">
            <button type="submit" disabled={saving}>
              <Plus size={17} />
              {saving ? "Saving..." : "Save Expense"}
            </button>
          </div>

        </form>
      </div>

      <div className="expenses-history-section">

        <div className="expenses-history-header">
          <div className="section-title">
            <h3>Expense History</h3>
            <p>All your recorded business expenses.</p>
          </div>

          <div className="expense-filter">
            <label htmlFor="categoryFilter">Category</label>
            <select
              id="categoryFilter"
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
            >
              <option value="All">All Categories</option>
              {categories.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>
          </div>
        </div>

        {loading ? (
          <p className="expenses-empty">Loading expenses...</p>
        ) : filteredExpenses.length === 0 ? (
          <div className="expenses-empty">
            <Wallet size={28} />
            <h4>No expenses found</h4>
            <p>
              {filterCategory === "All"
                ? "Your expense entries will appear here."
                : "There are no expenses in this category."}
            </p>
          </div>
        ) : (
          <div className="expenses-table-wrapper">
            <table className="expenses-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Expense</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Notes</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredExpenses.map((expense) => (
                  <tr key={expense._id}>
                    <td data-label="Date">
                      {formatDate(expense.expenseDate)}
                    </td>

                    <td data-label="Expense" className="expense-name">
                      {expense.title}
                    </td>

                    <td data-label="Category">
                      <span className="expense-category">
                        {expense.category}
                      </span>
                    </td>

                    <td data-label="Amount" className="expense-amount">
                      {formatCurrency(expense.amount)}
                    </td>

                    <td data-label="Notes">
                      {expense.notes || "—"}
                    </td>

                    <td data-label="Action">
                      <button
                        type="button"
                        className="delete-expense-btn"
                        onClick={() => handleDelete(expense._id)}
                        aria-label="Delete expense"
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
