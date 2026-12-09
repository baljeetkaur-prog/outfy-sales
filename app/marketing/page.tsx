
"use client";

import { useEffect, useState } from "react";
import {
  Plus,
  Trash2,
  ClipboardCheck,
  Clock,
  CheckCircle2,
} from "lucide-react";

import "./marketing.css";

interface MarketingTask {
  _id: string;
  taskTitle: string;
  platform: string;
  status: "Pending" | "Completed";
  dueDate?: string | null;
  notes?: string;
}

const platforms = ["Instagram", "Facebook", "Both", "Other"];

export default function MarketingPage() {
  const [tasks, setTasks] = useState<MarketingTask[]>([]);

  const [taskTitle, setTaskTitle] = useState("");
  const [platform, setPlatform] = useState("Instagram");
  const [dueDate, setDueDate] = useState("");
  const [notes, setNotes] = useState("");

  const [filterStatus, setFilterStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchTasks();
  }, []);

  async function fetchTasks() {
    try {
      setLoading(true);

      const response = await fetch("/api/marketing");
      const result = await response.json();

      if (result.success) {
        setTasks(result.tasks);
      } else {
        setError(result.message || "Unable to fetch marketing tasks.");
      }
    } catch (error) {
      console.error("Fetch marketing tasks error:", error);
      setError("Unable to load marketing tasks.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    if (!taskTitle.trim()) {
      setError("Please enter a task title.");
      return;
    }

    try {
      setSaving(true);

      const response = await fetch("/api/marketing", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          taskTitle: taskTitle.trim(),
          platform,
          dueDate: dueDate || null,
          notes,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to add task.");
        return;
      }

      setTaskTitle("");
      setPlatform("Instagram");
      setDueDate("");
      setNotes("");

      await fetchTasks();
    } catch (error) {
      console.error("Add marketing task error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleStatusChange(
    id: string,
    status: "Pending" | "Completed"
  ) {
    setError("");

    try {
      const response = await fetch("/api/marketing", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id, status }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to update task.");
        return;
      }

      await fetchTasks();
    } catch (error) {
      console.error("Update marketing task error:", error);
      setError("Unable to update task status.");
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm(
      "Are you sure you want to delete this marketing task?"
    );

    if (!confirmed) return;

    try {
      const response = await fetch(`/api/marketing?id=${id}`, {
        method: "DELETE",
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(result.message || "Unable to delete task.");
        return;
      }

      await fetchTasks();
    } catch (error) {
      console.error("Delete marketing task error:", error);
      setError("Unable to delete this task.");
    }
  }

  function formatDate(date?: string | null) {
    if (!date) return "No due date";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  const completedTasks = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const pendingTasks = tasks.filter(
    (task) => task.status === "Pending"
  ).length;

  const filteredTasks =
    filterStatus === "All"
      ? tasks
      : tasks.filter((task) => task.status === filterStatus);

  return (
    <div className="marketing-page">

      <div className="marketing-header">
        <div>
          <p className="page-eyebrow">BUSINESS MANAGEMENT</p>
          <h1>Marketing Checklist</h1>
          <p className="page-description">
            Plan and keep track of your social media activities.
          </p>
        </div>
      </div>

      {/* Summary */}

      <div className="marketing-summary">

        <div className="marketing-summary-card">
          <div className="marketing-summary-icon">
            <ClipboardCheck size={19} />
          </div>
          <div>
            <p>Total Tasks</p>
            <h2>{tasks.length}</h2>
          </div>
        </div>

        <div className="marketing-summary-card">
          <div className="marketing-summary-icon pending-icon">
            <Clock size={19} />
          </div>
          <div>
            <p>Pending Tasks</p>
            <h2>{pendingTasks}</h2>
          </div>
        </div>

        <div className="marketing-summary-card">
          <div className="marketing-summary-icon completed-icon">
            <CheckCircle2 size={19} />
          </div>
          <div>
            <p>Completed Tasks</p>
            <h2>{completedTasks}</h2>
          </div>
        </div>

      </div>

      {/* Add task form */}

      <div className="marketing-form-section">
        <div className="section-title">
          <h3>Add Marketing Task</h3>
          <p>Create a new activity for your social media marketing.</p>
        </div>

        <form onSubmit={handleSubmit} className="marketing-form">

          <div className="marketing-form-grid">

            <div className="form-group">
              <label htmlFor="taskTitle">Task Title</label>
              <input
                id="taskTitle"
                type="text"
                placeholder="e.g. Upload new arrivals"
                value={taskTitle}
                onChange={(e) => setTaskTitle(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="platform">Platform</label>
              <select
                id="platform"
                value={platform}
                onChange={(e) => setPlatform(e.target.value)}
              >
                {platforms.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="dueDate">Due Date (Optional)</label>
              <input
                id="dueDate"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="taskNotes">Notes (Optional)</label>
              <input
                id="taskNotes"
                type="text"
                placeholder="Add task details"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>

          </div>

          {error && <p className="marketing-error">{error}</p>}

          <div className="marketing-form-actions">
            <button type="submit" disabled={saving}>
              <Plus size={17} />
              {saving ? "Saving..." : "Add Task"}
            </button>
          </div>

        </form>
      </div>

      {/* Task list */}

      <div className="marketing-list-section">

        <div className="marketing-list-header">
          <div className="section-title">
            <h3>Marketing Activities</h3>
            <p>Manage your planned and completed activities.</p>
          </div>

          <div className="marketing-filter">
            <label htmlFor="statusFilter">Show</label>
            <select
              id="statusFilter"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="All">All Tasks</option>
              <option value="Pending">Pending</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
        </div>

        {error && <p className="marketing-error">{error}</p>}

        {loading ? (
          <p className="marketing-empty">Loading tasks...</p>
        ) : filteredTasks.length === 0 ? (
          <div className="marketing-empty">
            <ClipboardCheck size={28} />
            <h4>No tasks found</h4>
            <p>
              {filterStatus === "All"
                ? "Your marketing activities will appear here."
                : `You don't have any ${filterStatus.toLowerCase()} tasks.`}
            </p>
          </div>
        ) : (
          <div className="marketing-task-list">

            {filteredTasks.map((task) => (
              <div
                className={`marketing-task-card ${
                  task.status === "Completed" ? "task-completed" : ""
                }`}
                key={task._id}
              >

                <div className="task-main">

                  <div className="task-status-icon">
                    {task.status === "Completed" ? (
                      <CheckCircle2 size={20} />
                    ) : (
                      <Clock size={20} />
                    )}
                  </div>

                  <div className="task-information">
                    <h4>{task.taskTitle}</h4>

                    <div className="task-meta">
                      <span className="task-platform">
                        {task.platform}
                      </span>

                      <span className="task-due-date">
                        {formatDate(task.dueDate)}
                      </span>
                    </div>

                    {task.notes && (
                      <p className="task-notes">{task.notes}</p>
                    )}
                  </div>

                </div>

                <div className="task-actions">

                  <select
                    value={task.status}
                    onChange={(e) =>
                      handleStatusChange(
                        task._id,
                        e.target.value as "Pending" | "Completed"
                      )
                    }
                    className={`task-status-select ${
                      task.status === "Completed"
                        ? "status-completed"
                        : "status-pending"
                    }`}
                    aria-label={`Status for ${task.taskTitle}`}
                  >
                    <option value="Pending">Pending</option>
                    <option value="Completed">Completed</option>
                  </select>

                  <button
                    type="button"
                    className="delete-task-btn"
                    onClick={() => handleDelete(task._id)}
                    aria-label="Delete task"
                  >
                    <Trash2 size={17} />
                  </button>

                </div>

              </div>
            ))}

          </div>
        )}

      </div>

    </div>
  );
}
