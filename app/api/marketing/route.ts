
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import MarketingTask from "@/models/MarketingTask";

// GET: Fetch all marketing tasks
export async function GET() {
  try {
    await connectDB();

    const tasks = await MarketingTask.find().sort({
      createdAt: -1,
    });

    const totalTasks = tasks.length;

    const completedTasks = tasks.filter(
      (task) => task.status === "Completed"
    ).length;

    const pendingTasks = totalTasks - completedTasks;

    return NextResponse.json({
      success: true,
      tasks,
      summary: {
        totalTasks,
        completedTasks,
        pendingTasks,
      },
    });
  } catch (error) {
    console.error("Fetch marketing tasks error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch marketing tasks" },
      { status: 500 }
    );
  }
}

// POST: Add a new marketing task
export async function POST(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();

    const { taskTitle, platform, dueDate, notes } = body;

    if (!taskTitle?.trim()) {
      return NextResponse.json(
        { success: false, message: "Task title is required" },
        { status: 400 }
      );
    }

    const task = await MarketingTask.create({
      taskTitle: taskTitle.trim(),
      platform: platform || "Instagram",
      status: "Pending",
      dueDate: dueDate || null,
      notes: notes || "",
    });

    return NextResponse.json(
      {
        success: true,
        message: "Marketing task added successfully",
        task,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add marketing task error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to add marketing task" },
      { status: 500 }
    );
  }
}

// PATCH: Update task status
export async function PATCH(request: NextRequest) {
  try {
    await connectDB();

    const body = await request.json();
    const { id, status } = body;

    if (!id || !["Pending", "Completed"].includes(status)) {
      return NextResponse.json(
        { success: false, message: "Valid task ID and status are required" },
        { status: 400 }
      );
    }

    const task = await MarketingTask.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );

    if (!task) {
      return NextResponse.json(
        { success: false, message: "Task not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Task status updated successfully",
      task,
    });
  } catch (error) {
    console.error("Update marketing task error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update task" },
      { status: 500 }
    );
  }
}

// DELETE: Delete a task
export async function DELETE(request: NextRequest) {
  try {
    await connectDB();

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, message: "Task ID is required" },
        { status: 400 }
      );
    }

    const deletedTask = await MarketingTask.findByIdAndDelete(id);

    if (!deletedTask) {
      return NextResponse.json(
        { success: false, message: "Task not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("Delete marketing task error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete task" },
      { status: 500 }
    );
  }
}
