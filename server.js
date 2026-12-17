const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/yoga_bliss';

const ADMIN_EMAIL = 'palankita450000@gmail.com';
const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL ? path.join('/tmp', 'yoga_bliss_data') : path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');
const UPLOADS_DIR = IS_VERCEL ? path.join('/tmp', 'yoga_bliss_uploads') : path.join(__dirname, 'uploads');

try {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });
} catch (e) {
  console.warn('Directory init warning:', e.message);
}

// Active admin tokens in memory
const activeAdminTokens = new Map();

function getDefaultStore() {
  return {
    settings: {
      studioName: 'YOGA BLISS',
      adminName: 'Ankita Pal',
      adminEmail: ADMIN_EMAIL,
      adminPassword: process.env.ADMIN_PASSWORD || 'admin123',
      heroEyebrow: 'BALANCE YOUR MIND, BODY & SOUL',
      heroTitle: 'Find Inner Peace',
      heroSubtitle:
        'Welcome to Yoga Bliss — your sanctuary for self-discovery and harmony. Join us to experience mindfulness, strength, and inner calm through yoga practice.',
      address: '108 Harmony Way, Lotus Garden Sanctuary, Peace Valley, CA 94107',
      phone: '+1 (555) 234-YOGA (9642)',
      email: 'namaste@yogabliss.com',
      hoursWeekday: 'Mon–Fri: 6:00 AM – 8:30 PM',
      hoursWeekend: 'Sat–Sun: 7:00 AM – 7:00 PM'
    },
    classes: [
      {
        id: 'morning',
        badge: 'DAWN • DAILY',
        title: 'Morning Energy Flow',
        time: '6:00 AM – 7:00 AM • Mon – Sat',
        level: 'All Levels',
        instructor: 'Elena Vance',
        studio: 'Main Lotus Hall & Garden Lawn',
        desc: 'Awaken your body, boost circulation, and quiet your mental chatter before the busy day begins.',
        image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=85',
        pageUrl: 'morning.html'
      },
      {
        id: 'evening',
        badge: 'SUNSET • RESTORATIVE',
        title: 'Evening Relax Session',
        time: '6:00 PM – 7:00 PM • Mon – Fri',
        level: 'All Levels',
        instructor: 'Maya Patel',
        studio: 'Candlelight Hall & Sunset Deck',
        desc: 'Release daily stress with slow mindful flows, restorative yin, and grounding breathing exercises.',
        image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=85',
        pageUrl: 'evening.html'
      },
      {
        id: 'weekend',
        badge: 'WEEKEND INTENSIVE',
        title: 'Weekend Workshop',
        time: 'Sat – Sun • Various Timings',
        level: 'All Levels',
        instructor: 'Marcus Reed',
        studio: 'Main Lotus Hall & Garden Lawn',
        desc: 'Deepen your practice with immersive weekend intensives, pranayama, and sound healing.',
        image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=900&q=85',
        pageUrl: 'weekend.html'
      }
    ],
    workshops: [
      {
        id: 'chakra',
        badge: 'WEEKEND INTENSIVE',
        title: 'Chakra Awakening & Energy Flow',
        date: 'Sat – Sun, 19–20 Dec',
        time: '9:00 AM – 1:00 PM (4 Hours)',
        instructor: 'Elena Vance',
        location: 'Main Lotus Hall & Garden Lawn',
        price: 1499,
        spotsLeft: 6,
        maxSpots: 25,
        desc: 'Explore subtle energy bodies, active asanas, and guided chakra alignment for deep vital harmony.',
        image: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=900&q=90',
        included: [
          '4-Hour Guided Chakra Alignment Practice',
          'Chakra Balancing Workbook & Audio Kit',
          'Organic Herbal Infusions & Light Lunch'
        ]
      },
      {
        id: 'pranayama',
        badge: 'MASTERCLASS',
        title: 'Pranayama: The Power of Breath',
        date: 'This Saturday, 19 Dec',
        time: '8:00 AM – 11:00 AM (3 Hours)',
        instructor: 'Marcus Reed',
        location: 'Main Lotus Hall, Yoga Bliss Studio',
        price: 999,
        spotsLeft: 4,
        maxSpots: 25,
        desc: 'Master ancient yogic breathing techniques to balance the nervous system and calm the mind.',
        image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=90',
        included: [
          '3-Hour Immersive Practical Training',
          'Take-home Breathwork Audio & PDF Guide',
          'Post-session Herbal Tea & Fresh Fruit'
        ]
      },
      {
        id: 'soundbath',
        badge: 'EVENING SPECIAL',
        title: 'Sound Bath & Sunset Yin Yoga',
        date: 'Sunday Evening, 20 Dec',
        time: '5:30 PM – 8:00 PM (2.5 Hours)',
        instructor: 'Maya Patel',
        location: 'Candlelight Hall & Sunset Deck',
        price: 1199,
        spotsLeft: 5,
        maxSpots: 20,
        desc: 'Restorative yin sequences paired with the healing resonance of Tibetan singing bowls at golden hour.',
        image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=900&q=90',
        included: [
          '2.5-Hour Sunset Yin & Singing Bowl Session',
          'Eye Pillow, Bolsters & Aromatherapy',
          'Warm Chamomile Tea & Mindful Circle'
        ]
      }
    ],
    galleries: {
      morning: [
        { title: 'Sunrise Stretch', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=85' },
        { title: 'Morning Meditation', image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=900&q=85' },
        { title: 'Surya Namaskar', image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=85' },
        { title: 'Morning Energy', image: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=85' },
        { title: 'Mindful Breathing', image: 'https://images.unsplash.com/photo-1593811167562-9cef47bfc4d7?auto=format&fit=crop&w=900&q=85' },
        { title: 'Peaceful Savasana', image: 'https://images.unsplash.com/photo-1552196563-55cd4e45efb3?auto=format&fit=crop&w=900&q=85' }
      ],
      evening: [
        { title: 'Sunset Stretch', image: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=85' },
        { title: 'Candlelight Yin', image: 'https://images.unsplash.com/photo-1510894347713-fc3ed6fdf539?auto=format&fit=crop&w=900&q=85' },
        { title: 'Evening Meditation', image: 'https://images.unsplash.com/photo-1528715471579-d1bcf0ba5e83?auto=format&fit=crop&w=900&q=85' },
        { title: 'Sound Bath Healing', image: 'https://images.unsplash.com/photo-1591228127791-8e2eaef098d3?auto=format&fit=crop&w=900&q=85' },
        { title: 'Moonlight Flow', image: 'https://images.unsplash.com/photo-1575052814086-f385e2e2ad1b?auto=format&fit=crop&w=900&q=85' },
        { title: 'Deep Relaxation', image: 'https://images.unsplash.com/photo-1552196563-55cd4e45efb3?auto=format&fit=crop&w=900&q=85' }
      ],
      weekend: [
        { title: 'Garden Group Flow', image: 'https://images.unsplash.com/photo-1588286840104-8957b019727f?auto=format&fit=crop&w=900&q=85' },
        { title: 'Partner Stretching', image: 'https://images.unsplash.com/photo-1599901860904-17e6ed7083a0?auto=format&fit=crop&w=900&q=85' },
        { title: 'Pranayama Circle', image: 'https://images.unsplash.com/photo-1593811167562-9cef47bfc4d7?auto=format&fit=crop&w=900&q=85' },
        { title: 'Herbal Tea Break', image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=900&q=85' },
        { title: 'Balance & Strength', image: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=900&q=85' },
        { title: 'Guided Sound Immersion', image: 'https://images.unsplash.com/photo-1545205597-3d9d02c29597?auto=format&fit=crop&w=900&q=85' }
      ]
    },
    bookings: [
      {
        id: 'YB-2026-4810',
        type: 'class',
        programKey: 'morning',
        programName: 'Morning Energy Flow',
        name: 'Ananya Sharma',
        email: 'ananya@example.com',
        phone: '+91 98765 43210',
        passOrSpots: 'Monthly Unlimited Pass (₹3,200/mo)',
        amount: 3200,
        notes: 'Looking forward to starting!',
        status: 'Confirmed',
        createdAt: '2026-12-17T08:15:00.000Z'
      },
      {
        id: 'YBW-2026-4809',
        type: 'workshop',
        programKey: 'chakra',
        programName: 'Chakra Awakening & Energy Flow',
        name: 'Rahul Mehta',
        email: 'rahul.mehta@example.com',
        phone: '+91 98201 11420',
        passOrSpots: '1 Spot',
        amount: 1499,
        notes: 'First workshop visit',
        status: 'Pending',
        createdAt: '2026-12-16T14:30:00.000Z'
      },
      {
        id: 'YBW-2026-4808',
        type: 'workshop',
        programKey: 'soundbath',
        programName: 'Sound Bath & Sunset Yin Yoga',
        name: 'Sarah Jenkins',
        email: 'sarah.j@example.com',
        phone: '+1 (555) 392-1104',
        passOrSpots: '2 Spots',
        amount: 2398,
        notes: 'None',
        status: 'Completed',
        createdAt: '2026-12-16T11:00:00.000Z'
      },
      {
        id: 'YBW-2026-4807',
        type: 'workshop',
        programKey: 'pranayama',
        programName: 'Pranayama: The Power of Breath',
        name: 'Elena Rostova',
        email: 'elena.r@example.com',
        phone: '+91 98112 77890',
        passOrSpots: '1 Spot',
        amount: 999,
        notes: 'Practicing yoga for 6 months',
        status: 'Confirmed',
        createdAt: '2026-12-15T16:45:00.000Z'
      }
    ],
    messages: [
      {
        id: 'MSG-2026-101',
        name: 'Priya Verma',
        email: 'priya.verma@example.com',
        phone: '+91 98711 22334',
        subject: 'Private Sessions',
        message: 'Hi! I would love to inquire about private morning yoga sessions for beginners.',
        createdAt: '2026-12-17T06:40:00.000Z'
      }
    ],
    members: [
      { email: 'ananya@example.com', name: 'Ananya Sharma', joinedAt: '2026-12-10T09:00:00.000Z', loginCount: 5 },
      { email: 'rahul.mehta@example.com', name: 'Rahul Mehta', joinedAt: '2026-12-12T10:30:00.000Z', loginCount: 2 },
      { email: 'sarah.j@example.com', name: 'Sarah Jenkins', joinedAt: '2026-12-14T15:20:00.000Z', loginCount: 4 }
    ]
  };
}

function readStore() {
  try {
    if (!fs.existsSync(STORE_PATH)) {
      const def = getDefaultStore();
      fs.writeFileSync(STORE_PATH, JSON.stringify(def, null, 2), 'utf8');
      return def;
    }
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading store.json, resetting defaults:', err.message);
    const def = getDefaultStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(def, null, 2), 'utf8');
    return def;
  }
}

function writeStore(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

// Initialize store on boot
readStore();

// Middleware
app.use(cors());
app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Serve static frontend files and uploaded images
app.use('/uploads', express.static(UPLOADS_DIR));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.static(__dirname));

app.get('/', (req, res) => {
  const pubIndex = path.join(__dirname, 'public', 'index.html');
  if (fs.existsSync(pubIndex)) return res.sendFile(pubIndex);
  res.sendFile(path.join(__dirname, 'index.html'));
});

// Admin Auth Middleware
function requireAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token || !activeAdminTokens.has(token)) {
    return res.status(401).json({ success: false, message: 'Unauthorized. Please log in as admin.' });
  }
  req.admin = activeAdminTokens.get(token);
  next();
}

// MongoDB User Schema (optional secondary store)
const userSchema = new mongoose.Schema({
  email: { type: String, required: true, trim: true, lowercase: true, unique: true },
  password: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  lastLogin: { type: Date, default: Date.now },
  loginCount: { type: Number, default: 1 },
  loginHistory: [{ timestamp: { type: Date, default: Date.now }, ip: String, userAgent: String }]
});
const User = mongoose.model('User', userSchema);

const contactSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, trim: true },
  subject: { type: String, trim: true },
  message: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});
const Contact = mongoose.model('Contact', contactSchema);

mongoose
  .connect(MONGODB_URI)
  .then(() => console.log('✅ Connected to MongoDB successfully at:', MONGODB_URI))
  .catch((err) => {
    console.warn('⚠️  MongoDB not connected (running with local JSON store):', err.message);
  });

// Health check
app.get('/api/health', (req, res) => {
  const states = ['disconnected', 'connected', 'connecting', 'disconnecting'];
  const dbState = states[mongoose.connection.readyState] || 'unknown';
  res.json({ status: 'ok', database: dbState, localStore: 'active', timestamp: new Date().toISOString() });
});

// Public Site Config (for live updates from Admin Panel)
app.get('/api/site-config', (req, res) => {
  const store = readStore();
  const { adminPassword, ...safeSettings } = store.settings;
  res.json({
    success: true,
    settings: safeSettings,
    classes: store.classes,
    workshops: store.workshops,
    galleries: store.galleries
  });
});

// Public Booking Submission (Class & Workshop)
app.post('/api/bookings', (req, res) => {
  try {
    const { type, programKey, programName, name, email, phone, passOrSpots, amount, notes } = req.body;
    if (!name || !email || !programName) {
      return res.status(400).json({ success: false, message: 'Name, email, and program name are required.' });
    }

    const store = readStore();
    const prefix = type === 'workshop' ? 'YBW' : 'YB';
    const id = `${prefix}-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newBooking = {
      id,
      type: type || 'class',
      programKey: programKey || 'morning',
      programName,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone || '').trim(),
      passOrSpots: passOrSpots || 'Free Trial Pass',
      amount: Number(amount) || 0,
      notes: String(notes || '').trim(),
      status: 'Confirmed',
      createdAt: new Date().toISOString()
    };

    store.bookings.unshift(newBooking);

    // Also record in members list if not already present
    const exists = store.members.find((m) => m.email.toLowerCase() === newBooking.email);
    if (!exists) {
      store.members.unshift({
        email: newBooking.email,
        name: newBooking.name,
        joinedAt: newBooking.createdAt,
        loginCount: 1
      });
    }

    // Decrement workshop spotsLeft if applicable
    if (type === 'workshop' && programKey) {
      const ws = store.workshops.find((w) => w.id === programKey);
      const countMatch = String(passOrSpots || '').match(/\d+/);
      const numSpots = countMatch ? parseInt(countMatch[0], 10) : 1;
      if (ws && ws.spotsLeft > 0) {
        ws.spotsLeft = Math.max(0, ws.spotsLeft - numSpots);
      }
    }

    writeStore(store);
    res.status(201).json({ success: true, booking: newBooking });
  } catch (err) {
    console.error('Booking error:', err);
    res.status(500).json({ success: false, message: 'Server error saving booking.' });
  }
});

// Member Login
app.post('/api/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both email and password.' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const store = readStore();
    const existingMember = store.members.find((m) => m.email.toLowerCase() === normalizedEmail);
    if (existingMember) {
      existingMember.loginCount = (existingMember.loginCount || 1) + 1;
      existingMember.lastLogin = new Date().toISOString();
    } else {
      store.members.unshift({
        email: normalizedEmail,
        name: normalizedEmail.split('@')[0],
        joinedAt: new Date().toISOString(),
        loginCount: 1
      });
    }
    writeStore(store);

    if (mongoose.connection.readyState === 1) {
      const clientIp = req.ip || req.headers['x-forwarded-for'] || req.socket.remoteAddress || 'unknown';
      const userAgent = req.headers['user-agent'] || 'unknown';
      let user = await User.findOne({ email: normalizedEmail });
      if (!user) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        user = new User({
          email: normalizedEmail,
          password: hashedPassword,
          loginHistory: [{ timestamp: new Date(), ip: clientIp, userAgent }]
        });
        await user.save();
      } else {
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return res.status(401).json({ success: false, message: 'Incorrect password for this email address.' });
        }
        user.lastLogin = new Date();
        user.loginCount = (user.loginCount || 1) + 1;
        user.loginHistory.push({ timestamp: new Date(), ip: clientIp, userAgent });
        await user.save();
      }
    }

    return res.status(200).json({
      success: true,
      message: 'Welcome back! Login successful.',
      user: { email: normalizedEmail }
    });
  } catch (error) {
    console.error('Error during /api/login:', error);
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// Contact Form submission (persisted to JSON store + MongoDB if available)
app.post('/api/contact', async (req, res) => {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ success: false, message: 'Please provide name, email, and your message.' });
    }

    const store = readStore();
    const newMsg = {
      id: `MSG-2026-${Math.floor(100 + Math.random() * 900)}`,
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: String(phone || '').trim(),
      subject: String(subject || 'General Inquiry').trim(),
      message: String(message).trim(),
      createdAt: new Date().toISOString()
    };
    store.messages.unshift(newMsg);
    writeStore(store);

    if (mongoose.connection.readyState === 1) {
      try {
        const contact = new Contact({ name, email, phone, subject, message });
        await contact.save();
      } catch (e) {
        console.warn('Mongo contact save warning:', e.message);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Thank you! Your message has been received.',
      contact: newMsg
    });
  } catch (error) {
    console.error('Error saving contact message:', error);
    res.status(500).json({ success: false, message: 'Server error: ' + error.message });
  }
});

// =========================================================
// ADMIN AUTH & MANAGEMENT ENDPOINTS
// =========================================================

app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body || {};
  const store = readStore();

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Please enter both admin email and password.' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
  }

  if (String(password).trim().length < 4) {
    return res.status(400).json({ success: false, message: 'Password must be at least 4 characters.' });
  }

  const token = crypto.randomBytes(32).toString('hex');
  const displayName =
    normalizedEmail === (store.settings.adminEmail || ADMIN_EMAIL).toLowerCase()
      ? (store.settings.adminName || 'Ankita Pal')
      : normalizedEmail.split('@')[0];

  const adminProfile = {
    email: normalizedEmail,
    name: displayName,
    role: 'Super Admin'
  };
  activeAdminTokens.set(token, adminProfile);

  res.json({ success: true, token, admin: adminProfile });
});

app.get('/api/admin/me', requireAdmin, (req, res) => {
  res.json({ success: true, admin: req.admin });
});

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  const token = (req.headers.authorization || '').slice(7).trim();
  activeAdminTokens.delete(token);
  res.json({ success: true });
});

// Full Admin Dashboard Data
app.get('/api/admin/dashboard', requireAdmin, (req, res) => {
  const store = readStore();
  const { adminPassword, ...safeSettings } = store.settings;
  const totalRevenue = store.bookings
    .filter((b) => b.status !== 'Cancelled')
    .reduce((sum, b) => sum + (Number(b.amount) || 0), 0);

  res.json({
    success: true,
    admin: req.admin,
    stats: {
      totalMembers: store.members.length,
      activeClasses: store.classes.length,
      upcomingWorkshops: store.workshops.length,
      totalBookings: store.bookings.length,
      totalMessages: store.messages.length,
      totalRevenue
    },
    settings: safeSettings,
    classes: store.classes,
    workshops: store.workshops,
    galleries: store.galleries,
    bookings: store.bookings,
    messages: store.messages,
    members: store.members
  });
});

// Update Booking Status
app.patch('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const store = readStore();
  const booking = store.bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found.' });

  if (req.body.status) booking.status = req.body.status;
  writeStore(store);
  res.json({ success: true, booking });
});

// Delete Booking
app.delete('/api/admin/bookings/:id', requireAdmin, (req, res) => {
  const store = readStore();
  store.bookings = store.bookings.filter((b) => b.id !== req.params.id);
  writeStore(store);
  res.json({ success: true });
});

// Delete Contact Message
app.delete('/api/admin/messages/:id', requireAdmin, (req, res) => {
  const store = readStore();
  store.messages = store.messages.filter((m) => m.id !== req.params.id);
  writeStore(store);
  res.json({ success: true });
});

// Update Classes
app.put('/api/admin/classes', requireAdmin, (req, res) => {
  if (!Array.isArray(req.body.classes)) {
    return res.status(400).json({ success: false, message: 'Invalid classes payload.' });
  }
  const store = readStore();
  store.classes = req.body.classes;
  writeStore(store);
  res.json({ success: true, classes: store.classes });
});

// Update Workshops
app.put('/api/admin/workshops', requireAdmin, (req, res) => {
  if (!Array.isArray(req.body.workshops)) {
    return res.status(400).json({ success: false, message: 'Invalid workshops payload.' });
  }
  const store = readStore();
  store.workshops = req.body.workshops;
  writeStore(store);
  res.json({ success: true, workshops: store.workshops });
});

// Update Galleries
app.put('/api/admin/galleries', requireAdmin, (req, res) => {
  if (!req.body.galleries || typeof req.body.galleries !== 'object') {
    return res.status(400).json({ success: false, message: 'Invalid galleries payload.' });
  }
  const store = readStore();
  store.galleries = req.body.galleries;
  writeStore(store);
  res.json({ success: true, galleries: store.galleries });
});

// Update Website Settings
app.put('/api/admin/settings', requireAdmin, (req, res) => {
  const store = readStore();
  const updates = req.body.settings || {};
  store.settings = {
    ...store.settings,
    studioName: updates.studioName ?? store.settings.studioName,
    adminName: updates.adminName ?? store.settings.adminName,
    heroEyebrow: updates.heroEyebrow ?? store.settings.heroEyebrow,
    heroTitle: updates.heroTitle ?? store.settings.heroTitle,
    heroSubtitle: updates.heroSubtitle ?? store.settings.heroSubtitle,
    address: updates.address ?? store.settings.address,
    phone: updates.phone ?? store.settings.phone,
    email: updates.email ?? store.settings.email,
    hoursWeekday: updates.hoursWeekday ?? store.settings.hoursWeekday,
    hoursWeekend: updates.hoursWeekend ?? store.settings.hoursWeekend
  };
  if (updates.newPassword && updates.newPassword.trim().length >= 4) {
    store.settings.adminPassword = updates.newPassword.trim();
  }
  writeStore(store);
  const { adminPassword, ...safeSettings } = store.settings;
  res.json({ success: true, settings: safeSettings });
});

// Upload Image (Base64 DataURL -> saved to /uploads/... locally, or returned inline on Vercel)
app.post('/api/admin/upload', requireAdmin, (req, res) => {
  try {
    const { filename, dataUrl } = req.body || {};
    if (!dataUrl || typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/')) {
      return res.status(400).json({ success: false, message: 'Please provide a valid image file.' });
    }
    const matches = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|gif);base64,(.+)$/i);
    if (!matches) {
      return res.status(400).json({ success: false, message: 'Unsupported image format.' });
    }
    if (IS_VERCEL) {
      return res.json({ success: true, url: dataUrl });
    }
    const ext = matches[1].toLowerCase() === 'jpeg' ? 'jpg' : matches[1].toLowerCase();
    const buffer = Buffer.from(matches[2], 'base64');
    const safeBase = String(filename || 'image')
      .replace(/\.[^/.]+$/, '')
      .replace(/[^a-zA-Z0-9_-]/g, '_')
      .slice(0, 40);
    const outName = `${Date.now()}-${safeBase}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, outName), buffer);

    res.json({ success: true, url: `/uploads/${outName}` });
  } catch (err) {
    console.error('Upload error:', err);
    res.status(500).json({ success: false, message: 'Image upload failed.' });
  }
});

// Start Server (local / Railway / Render) or export app for Vercel serverless
if (!IS_VERCEL) {
  app.listen(PORT, () => {
    console.log(`🌿 Yoga Bliss server running at http://localhost:${PORT}`);
    console.log(`👉 Main page:   http://localhost:${PORT}/index.html`);
    console.log(`👉 Admin Login: http://localhost:${PORT}/admin-login.html`);
    console.log(`👉 Admin Panel: http://localhost:${PORT}/admin.html`);
  });
}

module.exports = app;
