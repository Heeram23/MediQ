import "dotenv/config";
import express from "express";
import cors from "cors";
import bcrypt from "bcryptjs";
import { getInitials, loadDb, sanitizeUser, saveDb } from "./data/store.js";
import { requireAuth, requireRole, signToken } from "./middleware/auth.js";

const app = express();
const PORT = Number(process.env.PORT) || 5000;

const allowedOrigins = [
  process.env.FRONTEND_ORIGIN,
  "http://localhost:5173",
  "http://localhost:5174",
  "http://127.0.0.1:5173",
  "http://127.0.0.1:5174",
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true); // Allow local dev origins seamlessly
      }
    },
    credentials: true,
  })
);
app.use(express.json());

// ---------- Health Check ----------
app.get("/api/health", (_req, res) => {
  res.json({
    ok: true,
    service: "MediQ Backend API",
    timestamp: new Date().toISOString(),
  });
});

// ---------- Public Bootstrap Snapshot ----------
app.get("/api/bootstrap", (_req, res) => {
  const db = loadDb();
  res.json({
    doctors: db.doctors,
    departments: db.departments,
    appointments: db.appointments,
    notifications: db.notifications,
  });
});

// ---------- Auth Routes ----------
app.post("/api/auth/login", (req, res) => {
  const { email = "", password = "" } = req.body || {};
  const normalized = String(email).trim().toLowerCase();

  if (!normalized || !password) {
    return res.status(400).json({ message: "Email and password are required." });
  }

  const db = loadDb();
  const user = db.users.find((u) => u.email.toLowerCase() === normalized);

  if (!user) {
    return res.status(401).json({ message: "Invalid email or password." });
  }
  if (user.status === "inactive") {
    return res.status(403).json({ message: "This account is deactivated." });
  }

  const match = bcrypt.compareSync(String(password), user.passwordHash);
  if (!match) {
    return res.status(401).json({ message: "Invalid email or password." });
  }

  const safeUser = sanitizeUser(user);
  const token = signToken(safeUser);
  return res.json({ user: safeUser, token });
});

app.post("/api/auth/signup", (req, res) => {
  const { fullName = "", email = "", phone = "", password = "" } = req.body || {};
  const normalized = String(email).trim().toLowerCase();

  if (!fullName.trim() || !normalized || !password) {
    return res.status(400).json({ message: "All fields are required." });
  }
  if (String(password).length < 8) {
    return res
      .status(400)
      .json({ message: "Password must be at least 8 characters." });
  }

  const db = loadDb();
  if (db.users.some((u) => u.email.toLowerCase() === normalized)) {
    return res
      .status(409)
      .json({ message: "An account with this email already exists." });
  }

  const newUser = {
    id: `u-${Date.now()}`,
    name: fullName.trim(),
    email: normalized,
    phone: String(phone).trim() || "+92 300 0000000",
    role: "patient",
    status: "active",
    bloodGroup: "O+",
    age: "",
    city: "Lahore",
    patientId: `MQ-${Math.floor(20500 + Math.random() * 900)}`,
    passwordHash: bcrypt.hashSync(String(password), 10),
  };

  db.users.unshift(newUser);
  saveDb(db);

  const safeUser = sanitizeUser(newUser);
  const token = signToken(safeUser);
  return res.status(201).json({ user: safeUser, token });
});

app.get("/api/auth/me", requireAuth, (req, res) => {
  const db = loadDb();
  const user = db.users.find((u) => u.id === req.user.id);
  if (!user) return res.status(404).json({ message: "User not found." });
  return res.json({ user: sanitizeUser(user) });
});

app.put("/api/auth/profile", requireAuth, (req, res) => {
  const db = loadDb();
  const idx = db.users.findIndex((u) => u.id === req.user.id);
  if (idx === -1) return res.status(404).json({ message: "User not found." });

  const allowed = ["name", "phone", "city", "age", "bloodGroup"];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      db.users[idx][key] = String(req.body[key]);
    }
  }
  saveDb(db);
  return res.json({ user: sanitizeUser(db.users[idx]) });
});

app.post("/api/auth/forgot-password", (req, res) => {
  const { email = "" } = req.body || {};
  if (!String(email).trim()) {
    return res.status(400).json({ message: "Email is required." });
  }
  // Demo OTP response — plug in Nodemailer/SMTP in production
  return res.json({ ok: true, message: "Reset code sent.", demoOtp: "123456" });
});

app.post("/api/auth/reset-password", (req, res) => {
  const { email = "", newPassword = "" } = req.body || {};
  if (String(newPassword).length < 8) {
    return res
      .status(400)
      .json({ message: "Password must be at least 8 characters." });
  }
  const db = loadDb();
  const user = db.users.find(
    (u) => u.email.toLowerCase() === String(email).trim().toLowerCase()
  );
  if (!user) return res.status(404).json({ message: "Account not found." });
  user.passwordHash = bcrypt.hashSync(String(newPassword), 10);
  saveDb(db);
  return res.json({ ok: true, message: "Password updated." });
});

// ---------- Doctors Routes ----------
app.get("/api/doctors", (_req, res) => {
  const db = loadDb();
  res.json(db.doctors);
});

app.post("/api/doctors", requireAuth, requireRole("admin"), (req, res) => {
  const db = loadDb();
  const {
    name = "",
    email = "",
    specialty = "General Physician",
    room = "Room 101",
    experience = "5 yrs",
    fee = "Rs. 1,500",
    qualifications = "MBBS, FCPS",
    schedule = "Mon–Fri · 9:00 AM – 5:00 PM",
    bio = "Experienced specialist at MediQ Hospital.",
  } = req.body || {};

  if (!name.trim()) {
    return res.status(400).json({ message: "Doctor name is required." });
  }

  const newDoctor = {
    id: Date.now(),
    name: name.trim(),
    email: email.trim() || `${Date.now()}@mediq.com`,
    initials: getInitials(name),
    specialty,
    room: room.trim() || "Room 101",
    experience: experience.trim() || "5 yrs",
    rating: "4.8",
    fee: fee.trim() || "Rs. 1,500",
    numericFee: Number(String(fee).replace(/[^0-9]/g, "")) || 1500,
    status: "online",
    nextSlot: "10:00 AM",
    qualifications,
    schedule,
    bio,
  };

  db.doctors.unshift(newDoctor);
  saveDb(db);
  return res.status(201).json(newDoctor);
});

app.patch(
  "/api/doctors/:id/status",
  requireAuth,
  requireRole("doctor", "admin"),
  (req, res) => {
    const db = loadDb();
    const doc = db.doctors.find((d) => String(d.id) === String(req.params.id));
    if (!doc) return res.status(404).json({ message: "Doctor not found." });
    doc.status = doc.status === "online" ? "busy" : "online";
    saveDb(db);
    return res.json(doc);
  }
);

app.delete("/api/doctors/:id", requireAuth, requireRole("admin"), (req, res) => {
  const db = loadDb();
  db.doctors = db.doctors.filter((d) => String(d.id) !== String(req.params.id));
  saveDb(db);
  return res.json({ ok: true });
});

// ---------- Departments Routes ----------
app.get("/api/departments", (_req, res) => {
  const db = loadDb();
  res.json(db.departments);
});

app.post("/api/departments", requireAuth, requireRole("admin"), (req, res) => {
  const { name = "", floor = "1st Floor", roomRange = "101–110" } = req.body || {};
  if (!name.trim()) {
    return res.status(400).json({ message: "Department name is required." });
  }
  const db = loadDb();
  const dept = {
    id: `dept-${Date.now()}`,
    name: name.trim(),
    floor: floor.trim() || "1st Floor",
    roomRange: roomRange.trim() || "101–110",
  };
  db.departments.push(dept);
  saveDb(db);
  return res.status(201).json(dept);
});

app.delete(
  "/api/departments/:id",
  requireAuth,
  requireRole("admin"),
  (req, res) => {
    const db = loadDb();
    db.departments = db.departments.filter((d) => d.id !== req.params.id);
    saveDb(db);
    return res.json({ ok: true });
  }
);

// ---------- Appointments & Live Queue Routes ----------
app.get("/api/appointments", (_req, res) => {
  const db = loadDb();
  res.json(db.appointments);
});

app.post("/api/appointments", requireAuth, (req, res) => {
  const { doctorId, date, slot, reason = "" } = req.body || {};
  const db = loadDb();
  const doctor =
    db.doctors.find((d) => Number(d.id) === Number(doctorId)) || db.doctors[0];
  const user = db.users.find((u) => u.id === req.user.id);

  if (!doctor || !date || !slot) {
    return res
      .status(400)
      .json({ message: "Doctor, date, and time slot are required." });
  }

  const tokenPrefix = doctor.specialty[0].toUpperCase();
  const tokenNum = 15 + db.appointments.length;
  const token = `#${tokenPrefix}-${tokenNum}`;

  const appointment = {
    id: Date.now(),
    doctorId: doctor.id,
    doctorName: doctor.name,
    initials: doctor.initials,
    specialty: doctor.specialty,
    room: doctor.room,
    patientName: user?.name || "MediQ Patient",
    patientEmail: user?.email || req.user.email,
    date,
    time: slot,
    token,
    status: "Waiting",
    reason: String(reason).trim() || "General consultation",
    notes: "",
  };

  db.appointments.unshift(appointment);
  db.notifications.unshift({
    id: Date.now(),
    text: `Booked with ${doctor.name} (${date}, ${slot}). Token ${token} assigned.`,
    time: "Just now",
    unread: true,
  });
  saveDb(db);
  return res.status(201).json(appointment);
});

app.patch("/api/appointments/:id/status", requireAuth, (req, res) => {
  const { status } = req.body || {};
  const db = loadDb();
  const appt = db.appointments.find(
    (a) => String(a.id) === String(req.params.id)
  );
  if (!appt) return res.status(404).json({ message: "Appointment not found." });
  appt.status = status;
  saveDb(db);
  return res.json(appt);
});

app.patch("/api/appointments/:id/reschedule", requireAuth, (req, res) => {
  const { date, time } = req.body || {};
  const db = loadDb();
  const appt = db.appointments.find(
    (a) => String(a.id) === String(req.params.id)
  );
  if (!appt) return res.status(404).json({ message: "Appointment not found." });
  appt.date = date;
  appt.time = time;
  appt.status = "Confirmed";
  saveDb(db);
  return res.json(appt);
});

app.patch(
  "/api/appointments/:id/notes",
  requireAuth,
  requireRole("doctor", "admin"),
  (req, res) => {
    const { notes = "" } = req.body || {};
    const db = loadDb();
    const appt = db.appointments.find(
      (a) => String(a.id) === String(req.params.id)
    );
    if (!appt) {
      return res.status(404).json({ message: "Appointment not found." });
    }
    appt.notes = String(notes);
    saveDb(db);
    return res.json(appt);
  }
);

app.post(
  "/api/appointments/doctor/:doctorId/next",
  requireAuth,
  requireRole("doctor", "admin"),
  (req, res) => {
    const docId = Number(req.params.doctorId);
    const db = loadDb();

    const current = db.appointments.find(
      (a) => Number(a.doctorId) === docId && a.status === "In Progress"
    );
    if (current) current.status = "Completed";

    const next = db.appointments.find(
      (a) =>
        Number(a.doctorId) === docId &&
        (a.status === "Waiting" || a.status === "Confirmed")
    );
    if (next) {
      next.status = "In Progress";
      db.notifications.unshift({
        id: Date.now(),
        text: `Now serving token ${next.token} at ${next.room}.`,
        time: "Just now",
        unread: true,
      });
    }

    saveDb(db);
    return res.json({
      appointments: db.appointments,
      notifications: db.notifications,
      nowServing: next || null,
    });
  }
);

// ---------- Notifications ----------
app.get("/api/notifications", (_req, res) => {
  const db = loadDb();
  res.json(db.notifications);
});

app.post("/api/notifications/read-all", requireAuth, (_req, res) => {
  const db = loadDb();
  db.notifications = db.notifications.map((n) => ({ ...n, unread: false }));
  saveDb(db);
  return res.json(db.notifications);
});

// ---------- Users (Admin) ----------
app.get("/api/users", requireAuth, requireRole("admin"), (_req, res) => {
  const db = loadDb();
  res.json(db.users.map(sanitizeUser));
});

app.patch(
  "/api/users/:id/status",
  requireAuth,
  requireRole("admin"),
  (req, res) => {
    const db = loadDb();
    const user = db.users.find((u) => u.id === req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    user.status = user.status === "active" ? "inactive" : "active";
    saveDb(db);
    return res.json(sanitizeUser(user));
  }
);

// ---------- Contact ----------
app.post("/api/contact", (req, res) => {
  const { name = "", email = "", subject = "", message = "" } = req.body || {};
  if (!name.trim() || !email.trim() || !message.trim()) {
    return res.status(400).json({ message: "Please complete required fields." });
  }
  const db = loadDb();
  const entry = {
    id: Date.now(),
    name: name.trim(),
    email: email.trim(),
    subject: subject.trim(),
    message: message.trim(),
    createdAt: new Date().toISOString(),
  };
  db.contactMessages.unshift(entry);
  saveDb(db);
  return res.status(201).json({ ok: true, entry });
});

app.listen(PORT, () => {
  // Ensure seed DB exists on boot
  loadDb();
  console.log(`MediQ Backend API running on http://localhost:${PORT}`);
});
