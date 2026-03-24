const express = require('express');
const fs = require('fs');
const path = require('path');
const auth = require('../middleware/auth');
const {
  Student,
  Class,
  StudentClassHistory,
  Subject,
  Teacher,
  StudentSubjectEnrollment,
  FeePayment,
  Lead,
  FollowUp,
  User
} = require('../models');

const router = express.Router();

// Protect all backup routes
router.use(auth);

// Helper to build backup file path
function getBackupPath(filename) {
  const backupsDir = path.join(__dirname, '..', 'backups');
  if (!fs.existsSync(backupsDir)) {
    fs.mkdirSync(backupsDir, { recursive: true });
  }
  return path.join(backupsDir, filename);
}

// Export all data as JSON (downloadable)
router.get('/export', async (req, res) => {
  try {
    const [students, classes, histories, subjects, teachers, enrollments, fees, leads, followUps, users] =
      await Promise.all([
        Student.findAll(),
        Class.findAll(),
        StudentClassHistory.findAll(),
        Subject.findAll(),
        Teacher.findAll(),
        StudentSubjectEnrollment.findAll(),
        FeePayment.findAll(),
        Lead.findAll(),
        FollowUp.findAll(),
        User.findAll()
      ]);

    const backup = {
      createdAt: new Date().toISOString(),
      students,
      classes,
      studentClassHistories: histories,
      subjects,
      teachers,
      enrollments,
      feePayments: fees,
      leads,
      followUps,
      users
    };

    const filename = `backup-${Date.now()}.json`;
    const filePath = getBackupPath(filename);
    fs.writeFileSync(filePath, JSON.stringify(backup, null, 2), 'utf8');

    res.download(filePath, filename);
  } catch (err) {
    console.error('Backup export error:', err);
    res.status(500).json({ msg: 'Backup export failed' });
  }
});

// Import from a posted JSON backup (expects same structure as /export)
router.post('/import', async (req, res) => {
  try {
    const backup = req.body;
    if (!backup || typeof backup !== 'object') {
      return res.status(400).json({ msg: 'Invalid backup payload' });
    }

    // For safety, do not wipe existing data here.
    // Simple import: insert new rows; ignores conflicts.
    const {
      students = [],
      classes = [],
      studentClassHistories = [],
      subjects = [],
      teachers = [],
      enrollments = [],
      feePayments = [],
      leads = [],
      followUps = [],
      users = []
    } = backup;

    // Insert in an order that respects basic FK dependencies
    await Promise.all([
      Class.bulkCreate(classes, { ignoreDuplicates: true }),
      Teacher.bulkCreate(teachers, { ignoreDuplicates: true }),
      User.bulkCreate(users, { ignoreDuplicates: true })
    ]);

    await Student.bulkCreate(students, { ignoreDuplicates: true });
    await Subject.bulkCreate(subjects, { ignoreDuplicates: true });

    await Promise.all([
      StudentClassHistory.bulkCreate(studentClassHistories, { ignoreDuplicates: true }),
      StudentSubjectEnrollment.bulkCreate(enrollments, { ignoreDuplicates: true }),
      FeePayment.bulkCreate(feePayments, { ignoreDuplicates: true }),
      Lead.bulkCreate(leads, { ignoreDuplicates: true }),
      FollowUp.bulkCreate(followUps, { ignoreDuplicates: true })
    ]);

    res.json({ msg: 'Backup import completed (basic)', counts: {
      students: students.length,
      classes: classes.length,
      histories: studentClassHistories.length,
      subjects: subjects.length,
      teachers: teachers.length,
      enrollments: enrollments.length,
      feePayments: feePayments.length,
      leads: leads.length,
      followUps: followUps.length,
      users: users.length
    } });
  } catch (err) {
    console.error('Backup import error:', err);
    res.status(500).json({ msg: 'Backup import failed', error: err.message });
  }
});

module.exports = router;

