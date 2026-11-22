const path = require('node:path');
const express = require('express');
const session = require('express-session');
const MongoStore = require('connect-mongo');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const rateLimit = require('express-rate-limit').rateLimit;
const connectToMongoDB = require('./connect');
require('dotenv').config();

const { MONGODB_URI, SESSION_SECRET } = process.env;
const PORT = Number(process.env.PORT) || 3000;

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI is required. Set it in your .env file.');
}

if (!SESSION_SECRET || SESSION_SECRET.length < 32) {
  throw new Error('SESSION_SECRET must contain at least 32 characters. Set it in your .env file.');
}

const app = express();
app.disable('x-powered-by');
if (process.env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}
app.use(express.json({ limit: '10kb' }));
app.use(session({
  name: 'careconnect.sid',
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: MONGODB_URI,
    collectionName: 'sessions',
    ttl: 60 * 60 * 8
  }),
  cookie: {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 1000 * 60 * 60 * 8
  }
}));

const patientSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  mobile: { type: String, required: true, unique: true, trim: true },
  hospitalId: { type: String, required: true, unique: true, uppercase: true },
  passwordHash: { type: String, required: true, select: false }
}, { timestamps: true });

const Patient = mongoose.model('Patient', patientSchema);

const doctorSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true, maxlength: 254 },
  mobile: { type: String, required: true, unique: true, trim: true },
  medicalRegistrationNumber: { type: String, required: true, unique: true, trim: true, uppercase: true, maxlength: 50 },
  institution: { type: String, required: true, trim: true, minlength: 2, maxlength: 150 },
  department: {
    type: String,
    required: true,
    enum: ['Cardiology', 'Dermatology', 'Pediatrics', 'Orthopedics', 'Obstetrics & Gynecology', 'General Medicine']
  },
  passwordHash: { type: String, required: true, select: false },
  status: { type: String, required: true, enum: ['pending', 'approved', 'rejected'], default: 'pending', index: true }
}, { timestamps: true });

const Doctor = mongoose.model('Doctor', doctorSchema);

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Too many attempts. Please wait a few minutes and try again.' }
});

function normalizeMobile(value) {
  return value.trim().replace(/[\s()-]/g, '');
}

function isValidMobile(value) {
  return /^\+?\d{10,15}$/.test(value);
}

function publicPatient(patient) {
  return {
    id: patient.id,
    fullName: patient.fullName,
    mobile: patient.mobile,
    hospitalId: patient.hospitalId
  };
}

function publicDoctor(doctor) {
  return {
    id: doctor.id,
    fullName: doctor.fullName,
    email: doctor.email,
    mobile: doctor.mobile,
    medicalRegistrationNumber: doctor.medicalRegistrationNumber,
    institution: doctor.institution,
    department: doctor.department,
    status: doctor.status
  };
}

function startPatientSession(req, patientId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate(error => {
      if (error) {
        reject(error);
        return;
      }

      req.session.patientId = patientId;
      req.session.save(saveError => saveError ? reject(saveError) : resolve());
    });
  });
}

function startDoctorSession(req, doctorId) {
  return new Promise((resolve, reject) => {
    req.session.regenerate(error => {
      if (error) {
        reject(error);
        return;
      }

      req.session.doctorId = doctorId;
      req.session.save(saveError => saveError ? reject(saveError) : resolve());
    });
  });
}

app.post('/api/auth/register', authLimiter, async (req, res, next) => {
  try {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const mobile = typeof req.body?.mobile === 'string' ? normalizeMobile(req.body.mobile) : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2 || fullName.length > 100) {
      return res.status(400).json({ error: 'Enter a name between 2 and 100 characters.' });
    }

    if (!isValidMobile(mobile)) {
      return res.status(400).json({ error: 'Enter a valid mobile number with 10 to 15 digits.' });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    }

    const patient = await Patient.create({
      fullName,
      mobile,
      hospitalId: `CC${new mongoose.Types.ObjectId().toHexString().slice(-10).toUpperCase()}`,
      passwordHash: await bcrypt.hash(password, 12)
    });

    await startPatientSession(req, patient.id);
    return res.status(201).json({ patient: publicPatient(patient) });
  } catch (error) {
    if (error.code === 11000 && error.keyPattern?.mobile) {
      return res.status(409).json({ error: 'An account is already registered with that mobile number.' });
    }
    return next(error);
  }
});

app.post('/api/auth/login', authLimiter, async (req, res, next) => {
  try {
    const identifier = typeof req.body?.identifier === 'string' ? req.body.identifier.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const mobile = normalizeMobile(identifier);
    const lookup = isValidMobile(mobile)
      ? { mobile }
      : { hospitalId: identifier.toUpperCase() };

    const patient = await Patient.findOne(lookup).select('+passwordHash');
    if (!patient || !await bcrypt.compare(password, patient.passwordHash)) {
      return res.status(401).json({ error: 'Invalid hospital ID/mobile number or password.' });
    }

    await startPatientSession(req, patient.id);
    return res.json({ patient: publicPatient(patient) });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/doctor/register', authLimiter, async (req, res, next) => {
  try {
    const fullName = typeof req.body?.fullName === 'string' ? req.body.fullName.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const mobile = typeof req.body?.mobile === 'string' ? normalizeMobile(req.body.mobile) : '';
    const medicalRegistrationNumber = typeof req.body?.medicalRegistrationNumber === 'string'
      ? req.body.medicalRegistrationNumber.trim().toUpperCase()
      : '';
    const institution = typeof req.body?.institution === 'string' ? req.body.institution.trim() : '';
    const department = typeof req.body?.department === 'string' ? req.body.department.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (fullName.length < 2 || fullName.length > 100) {
      return res.status(400).json({ error: 'Enter a name between 2 and 100 characters.' });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
      return res.status(400).json({ error: 'Enter a valid professional email address.' });
    }

    if (!isValidMobile(mobile)) {
      return res.status(400).json({ error: 'Enter a valid mobile number with 10 to 15 digits.' });
    }

    if (medicalRegistrationNumber.length < 2 || medicalRegistrationNumber.length > 50) {
      return res.status(400).json({ error: 'Enter a valid medical registration number.' });
    }

    if (institution.length < 2 || institution.length > 150) {
      return res.status(400).json({ error: 'Enter a hospital or clinic name between 2 and 150 characters.' });
    }

    if (!doctorSchema.path('department').enumValues.includes(department)) {
      return res.status(400).json({ error: 'Select a valid department.' });
    }

    if (password.length < 8 || password.length > 128) {
      return res.status(400).json({ error: 'Password must be between 8 and 128 characters.' });
    }

    const doctor = await Doctor.create({
      fullName,
      email,
      mobile,
      medicalRegistrationNumber,
      institution,
      department,
      passwordHash: await bcrypt.hash(password, 12),
      status: 'pending'
    });

    return res.status(201).json({
      message: 'Your doctor registration is pending verification. You can sign in after approval.',
      doctor: publicDoctor(doctor)
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        error: 'An account with that email, mobile number, or medical registration number already exists.'
      });
    }
    return next(error);
  }
});

app.post('/api/doctor/login', authLimiter, async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    const doctor = await Doctor.findOne({ email }).select('+passwordHash');
    if (!doctor || !await bcrypt.compare(password, doctor.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    if (doctor.status === 'pending') {
      return res.status(403).json({ error: 'Your doctor registration is pending verification.' });
    }

    if (doctor.status !== 'approved') {
      return res.status(403).json({ error: 'Your doctor registration was not approved.' });
    }

    await startDoctorSession(req, doctor.id);
    return res.json({ doctor: publicDoctor(doctor) });
  } catch (error) {
    return next(error);
  }
});

app.get('/api/doctor/me', async (req, res, next) => {
  try {
    if (!req.session.doctorId) {
      return res.status(401).json({ error: 'You are not signed in.' });
    }

    const doctor = await Doctor.findById(req.session.doctorId);
    if (!doctor || doctor.status !== 'approved') {
      req.session.destroy(error => {
        if (error) {
          next(error);
          return;
        }
        res.status(401).json({ error: 'Doctor account is unavailable or not approved.' });
      });
      return;
    }

    return res.json({ doctor: publicDoctor(doctor) });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/doctor/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) {
      next(error);
      return;
    }
    res.clearCookie('careconnect.sid', { httpOnly: true, sameSite: 'lax' });
    res.status(204).end();
  });
});

app.get('/api/auth/me', async (req, res, next) => {
  try {
    if (!req.session.patientId) {
      return res.status(401).json({ error: 'You are not signed in.' });
    }

    const patient = await Patient.findById(req.session.patientId);
    if (!patient) {
      req.session.destroy(error => {
        if (error) {
          next(error);
          return;
        }
        res.status(401).json({ error: 'Patient account was not found.' });
      });
      return;
    }

    return res.json({ patient: publicPatient(patient) });
  } catch (error) {
    return next(error);
  }
});

app.post('/api/auth/logout', (req, res, next) => {
  req.session.destroy(error => {
    if (error) {
      next(error);
      return;
    }
    res.clearCookie('careconnect.sid', { httpOnly: true, sameSite: 'lax' });
    res.status(204).end();
  });
});

app.use('/api', (req, res) => res.status(404).json({ error: 'API endpoint not found.' }));
const privateFiles = new Set(['/server.js', '/package.json', '/package-lock.json', '/.env.example', '/README.md']);
app.use((req, res, next) => {
  const requestPath = req.path.toLowerCase();
  if (privateFiles.has(requestPath) || requestPath.startsWith('/node_modules/')) {
    res.sendStatus(404);
    return;
  }
  next();
});
const frontendBuild = path.join(__dirname, 'dist');
app.use(express.static(frontendBuild));
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    next();
    return;
  }
  res.sendFile(path.join(frontendBuild, 'index.html'), error => {
    if (error) next(error);
  });
});

app.use((error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }

  if (error instanceof SyntaxError && Object.hasOwn(error, 'body')) {
    res.status(400).json({ error: 'Request body must be valid JSON.' });
    return;
  }

  console.error(error);
  res.status(500).json({ error: 'The server could not complete the request.' });
});

async function start() {
  await connectToMongoDB(MONGODB_URI);
  app.listen(PORT, () => {
    console.log(`CareConnect is running at http://localhost:${PORT}`);
  });
}

start().catch(error => {
  console.error('Unable to start CareConnect. Check that MongoDB is running and the environment settings are valid.', error);
  process.exitCode = 1;
});
