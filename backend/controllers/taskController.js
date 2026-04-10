const Task = require('../models/Task');
const Student = require('../models/Student');

// @desc    Get all tasks (with optional filters)
// @route   GET /api/tasks?studentId=...&status=pending|completed
// @access  Private
const getAllTasks = async (req, res) => {
  try {
    const { studentId, status, search } = req.query;
    const filter = {};

    if (studentId) filter.studentId = studentId;
    if (status && ['pending', 'completed'].includes(status)) filter.status = status;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
      ];
    }

    const tasks = await Task.find(filter)
      .populate('studentId', 'name class section rollNumber')
      .sort({ createdAt: -1 });

    res.status(200).json({ count: tasks.length, tasks });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({ message: 'Failed to fetch tasks' });
  }
};

// @desc    Create task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res) => {
  try {
    const { title, description, studentId, dueDate, status } = req.body;

    if (!title || !studentId || !dueDate) {
      return res.status(400).json({ message: 'Title, student, and due date are required' });
    }

    // Validate student existence
    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ message: 'Referenced student not found' });
    }

    const task = await Task.create({ title, description, studentId, dueDate, status });
    const populated = await task.populate('studentId', 'name class section rollNumber');

    res.status(201).json({ message: 'Task created successfully', task: populated });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({ message: 'Failed to create task' });
  }
};

// @desc    Update task (edit fields or toggle status)
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, studentId, dueDate, status } = req.body;

    const updates = {};
    if (title) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (dueDate) updates.dueDate = dueDate;
    if (status) updates.status = status;

    if (studentId) {
      // Validate student existence if updating studentId
      const student = await Student.findById(studentId);
      if (!student) {
        return res.status(404).json({ message: 'Referenced student not found' });
      }
      updates.studentId = studentId;
    }

    const task = await Task.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    ).populate('studentId', 'name class section rollNumber');

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({ message: 'Task updated successfully', task });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({ message: 'Failed to update task' });
  }
};

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;

    const task = await Task.findByIdAndDelete(id);

    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    res.status(200).json({ message: 'Task deleted successfully' });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({ message: 'Failed to delete task' });
  }
};

module.exports = { getAllTasks, createTask, updateTask, deleteTask };
