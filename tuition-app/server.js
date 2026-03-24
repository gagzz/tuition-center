const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const db = require('./models');

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/students', require('./routes/students'));
app.use('/api/classes', require('./routes/classes'));
app.use('/api/subjects', require('./routes/subjects'));
app.use('/api/enrollments', require('./routes/enrollments'));
app.use('/api/teachers', require('./routes/teachers'));
app.use('/api/fees', require('./routes/fees'));
app.use('/api/leads', require('./routes/leads'));
app.use('/api/backup', require('./routes/backup'));

// Serve React build (frontend later)
app.use(express.static('client/build'));

db.sequelize.sync({ force: false }).then(() => {
  app.listen(process.env.PORT || 5000, () => {
    console.log(`Server running on port ${process.env.PORT || 5000}`);
  });
});
