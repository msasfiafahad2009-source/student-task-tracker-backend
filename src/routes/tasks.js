const express = require("express");
const supabase = require("../db");

const router = express.Router();

// GET /api/tasks - list all tasks (200)
router.get("/", async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
});

// GET /api/tasks/:id - get one task (200 or 404)
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from("tasks")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !data) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
});

// POST /api/tasks - create a task (201 or 400)
router.post("/", async (req, res, next) => {
  try {
    const { title, description, priority, due_date, status } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Title is required" });
    }
    if (!due_date) {
      return res.status(400).json({ message: "Due date is required" });
    }

    const { data, error } = await supabase
      .from("tasks")
      .insert([
        {
          title: title.trim(),
          description: description || "",
          priority: priority || "Medium",
          due_date,
          status: status || "Pending",
        },
      ])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/tasks/:id - update a task (200, 400, or 404)
router.patch("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = {};
    const { title, description, priority, due_date, status } = req.body;

    if (title !== undefined) {
      if (!title.trim()) {
        return res.status(400).json({ message: "Title cannot be empty" });
      }
      updates.title = title.trim();
    }
    if (description !== undefined) updates.description = description;
    if (priority !== undefined) updates.priority = priority;
    if (due_date !== undefined) updates.due_date = due_date;
    if (status !== undefined) updates.status = status;

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "No fields provided to update" });
    }

    const { data, error } = await supabase
      .from("tasks")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json(data);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/tasks/:id - delete a task (200 or 404)
router.delete("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from("tasks")
      .delete()
      .eq("id", id)
      .select()
      .single();

    if (error || !data) {
      return res.status(404).json({ message: "Task not found" });
    }
    res.status(200).json({ message: "Task deleted", deleted: data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;