const Student = require('../models/Student');
const Task = require('../models/Task');

// @desc    Get all students (with optional search)
// @route   GET /api/students?search=name&class=10&section=A
// @access  Private
const getAllStudents = async (req, res) => {
  try {
    const { search, class: cls, section } = req.query;
    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { rollNumber: { $regex: search, $options: 'i' } },
      ];
    }
    if (cls) filter.class = cls;
    if (section) filter.section = section.toUpperCase();

    const students = await Student.find(filter).sort({ createdAt: -1 });
    res.status(200).json({ count: students.length, students });
  } catch (error) {
    console.error('Get students error:', error);
    res.status(500).json({ message: 'Failed to fetch students' });
  }
};

// @desc    Create student
// @route   POST /api/students
// @access  Private
const createStudent = async (req, res) => {
  try {
    const { name, class: cls, section, rollNumber, email } = req.body;

    if (!name || !cls || !section || !rollNumber) {
      return res.status(400).json({ message: 'Name, class, section, and roll number are required' });
    }

    const student = await Student.create({ name, class: cls, section, rollNumber, email });
    res.status(201).json({ message: 'Student created successfully', student });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'A student with this roll number already exists in this class and section',
      });
    }
    console.error('Create student error:', error);
    res.status(500).json({ message: 'Failed to create student' });
  }
};

// @desc    Update student
// @route   PUT /api/students/:id
// @access  Private
const updateStudent = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, class: cls, section, rollNumber, email } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (cls) updates.class = cls;
    if (section) updates.section = section;
    if (rollNumber) updates.rollNumber = rollNumber;
    if (email !== undefined) updates.email = email;

    const student = await Student.findByIdAndUpdate(
      id,
      updates,
      { new: true, runValidators: true }
    );

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    res.status(200).json({ message: 'Student updated successfully', student });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'A student with this roll number already exists in this class and section',
      });
    }
    console.error('Update student error:', error);
    res.status(500).json({ message: 'Failed to update student' });
  }
};

// @desc    Delete student (also removes their tasks)
// @route   DELETE /api/students/:id
// @access  Private
const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findByIdAndDelete(id);

    if (!student) {
      return res.status(404).json({ message: 'Student not found' });
    }

    // Cascade delete tasks
    await Task.deleteMany({ studentId: id });

    res.status(200).json({ message: 'Student and their tasks deleted successfully' });
  } catch (error) {
    console.error('Delete student error:', error);
    res.status(500).json({ message: 'Failed to delete student' });
  }
};

module.exports = { getAllStudents, createStudent, updateStudent, deleteStudent };
