const { Sequelize, DataTypes } = require('sequelize');
const dotenv = require('dotenv');
dotenv.config();

const sequelize = new Sequelize(
  process.env.DB_NAME,
  process.env.DB_USER,
  process.env.DB_PASS,
  {
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    dialect: 'postgres',
    logging: false
  }
);

// Models
const Student = sequelize.define('Student', {
  fullName: { type: DataTypes.STRING, allowNull: false },
  parentName: DataTypes.STRING,
  address: DataTypes.TEXT,
  phone: DataTypes.STRING,
  emergencyContact: DataTypes.STRING,
  school: DataTypes.STRING,
  enrollmentDate: DataTypes.DATE,
  status: { type: DataTypes.ENUM('active', 'inactive'), defaultValue: 'active' }
});

const Class = sequelize.define('Class', {
  name: { type: DataTypes.STRING, allowNull: false },
  academicYear: DataTypes.STRING,
  description: DataTypes.TEXT
});

const StudentClassHistory = sequelize.define('StudentClassHistory', {
  startDate: DataTypes.DATE,
  endDate: DataTypes.DATE
});

const Subject = sequelize.define('Subject', {
  name: { type: DataTypes.STRING, allowNull: false },
  standardFee: DataTypes.DECIMAL(10, 2)
});

const Teacher = sequelize.define('Teacher', {
  name: { type: DataTypes.STRING, allowNull: false },
  phone: DataTypes.STRING,
  email: DataTypes.STRING,
  address: DataTypes.TEXT,
  joiningDate: DataTypes.DATE,
  status: { type: DataTypes.ENUM('active', 'inactive'), defaultValue: 'active' }
});

const StudentSubjectEnrollment = sequelize.define('StudentSubjectEnrollment', {
  enrollmentStart: DataTypes.DATE,
  status: { type: DataTypes.ENUM('enrolled', 'dropped'), defaultValue: 'enrolled' },
  feeOverride: DataTypes.DECIMAL(10, 2)
});

const FeePayment = sequelize.define('FeePayment', {
  amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  months: DataTypes.STRING, // e.g., "Jan-Feb"
  paymentDate: DataTypes.DATE,
  mode: DataTypes.STRING,
  notes: DataTypes.TEXT,
  receiptId: DataTypes.STRING
});

const Lead = sequelize.define('Lead', {
  parentName: DataTypes.STRING,
  studentName: DataTypes.STRING,
  phone: DataTypes.STRING,
  school: DataTypes.STRING,
  interestedSubject: DataTypes.STRING,
  enquiryDate: DataTypes.DATE,
  source: DataTypes.STRING,
  status: { type: DataTypes.ENUM('new', 'contacted', 'enrolled'), defaultValue: 'new' }
});

const FollowUp = sequelize.define('FollowUp', {
  notes: DataTypes.TEXT,
  nextFollowUpDate: DataTypes.DATE
});

const User = sequelize.define('User', {
  username: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('admin', 'staff'), defaultValue: 'admin' }
});

// Relationships (keep it simple for now)

// Student–Class history
Student.hasMany(StudentClassHistory);
StudentClassHistory.belongsTo(Student);
StudentClassHistory.belongsTo(Class);

// Student–Subject enrollment
Student.hasMany(StudentSubjectEnrollment);
StudentSubjectEnrollment.belongsTo(Student);
StudentSubjectEnrollment.belongsTo(Subject);

// Subject–Teacher
Subject.belongsTo(Teacher);
Teacher.hasMany(Subject);

// Student–Fee payments
Student.hasMany(FeePayment);
FeePayment.belongsTo(Student);
FeePayment.belongsTo(Subject);

// Leads–FollowUps
Lead.hasMany(FollowUp);
FollowUp.belongsTo(Lead);


module.exports = {
  sequelize,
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
};

