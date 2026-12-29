import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import bcrypt from "bcryptjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_FILE = path.join(__dirname, "db.json");

export function getInitials(name = "") {
  return (
    name
      .replace(/^Dr\.\s*/i, "")
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("") || "MQ"
  );
}

export function sanitizeUser(user) {
  if (!user) return null;
  const { passwordHash: _pw, ...safe } = user;
  void _pw;
  return safe;
}

function buildSeedData() {
  const defaultHash = bcrypt.hashSync("password123", 10);

  return {
    departments: [
      { id: "dept-1", name: "Cardiology", floor: "2nd Floor", roomRange: "201–210" },
      { id: "dept-2", name: "General Physician", floor: "1st Floor", roomRange: "101–112" },
      { id: "dept-3", name: "Dermatology", floor: "3rd Floor", roomRange: "305–315" },
      { id: "dept-4", name: "Pediatrics", floor: "1st Floor", roomRange: "113–122" },
      { id: "dept-5", name: "Orthopedics", floor: "2nd Floor", roomRange: "215–225" },
      { id: "dept-6", name: "Neurology", floor: "4th Floor", roomRange: "401–410" },
    ],
    doctors: [
      {
        id: 1,
        name: "Dr. Ahmed Raza",
        email: "doctor@mediq.com",
        initials: "AR",
        specialty: "Cardiology",
        room: "Room 204",
        experience: "12 yrs",
        rating: "4.9",
        fee: "Rs. 2,000",
        numericFee: 2000,
        status: "online",
        nextSlot: "2:30 PM",
        qualifications: "MBBS, FCPS (Cardiology)",
        schedule: "Mon–Fri · 9:00 AM – 5:00 PM",
        bio: "Senior interventional cardiologist specializing in preventive heart care, hypertension management, and diagnostic ECG evaluation.",
      },
      {
        id: 2,
        name: "Dr. Sana Malik",
        email: "sana.malik@mediq.com",
        initials: "SM",
        specialty: "General Physician",
        room: "Room 108",
        experience: "8 yrs",
        rating: "4.8",
        fee: "Rs. 1,200",
        numericFee: 1200,
        status: "online",
        nextSlot: "3:00 PM",
        qualifications: "MBBS, MCPS (Family Medicine)",
        schedule: "Mon–Sat · 10:00 AM – 4:00 PM",
        bio: "Focused on primary healthcare, seasonal illnesses, diabetes screening, and comprehensive annual wellness checkups.",
      },
      {
        id: 3,
        name: "Dr. Bilal Qureshi",
        email: "bilal.qureshi@mediq.com",
        initials: "BQ",
        specialty: "Dermatology",
        room: "Room 310",
        experience: "10 yrs",
        rating: "4.7",
        fee: "Rs. 1,800",
        numericFee: 1800,
        status: "busy",
        nextSlot: "4:15 PM",
        qualifications: "MBBS, FCPS (Dermatology)",
        schedule: "Tue–Sat · 12:00 PM – 6:00 PM",
        bio: "Experienced dermatologist treating chronic skin conditions, allergies, acne therapy, and cosmetic dermatology.",
      },
      {
        id: 4,
        name: "Dr. Hira Nadeem",
        email: "hira.nadeem@mediq.com",
        initials: "HN",
        specialty: "Pediatrics",
        room: "Room 115",
        experience: "9 yrs",
        rating: "4.9",
        fee: "Rs. 1,500",
        numericFee: 1500,
        status: "online",
        nextSlot: "3:30 PM",
        qualifications: "MBBS, FCPS (Pediatrics)",
        schedule: "Mon–Fri · 9:30 AM – 3:30 PM",
        bio: "Compassionate pediatrician specializing in newborn care, immunizations, growth tracking, and childhood respiratory health.",
      },
      {
        id: 5,
        name: "Dr. Usman Tariq",
        email: "usman.tariq@mediq.com",
        initials: "UT",
        specialty: "Orthopedics",
        room: "Room 220",
        experience: "14 yrs",
        rating: "4.8",
        fee: "Rs. 2,200",
        numericFee: 2200,
        status: "online",
        nextSlot: "5:00 PM",
        qualifications: "MBBS, MS (Orthopedic Surgery)",
        schedule: "Mon–Thu · 1:00 PM – 7:00 PM",
        bio: "Specialist in sports injuries, joint pain rehabilitation, spine care, and fracture management.",
      },
      {
        id: 6,
        name: "Dr. Zainab Farooq",
        email: "zainab.farooq@mediq.com",
        initials: "ZF",
        specialty: "Neurology",
        room: "Room 402",
        experience: "11 yrs",
        rating: "4.9",
        fee: "Rs. 2,500",
        numericFee: 2500,
        status: "busy",
        nextSlot: "Tomorrow, 10:00 AM",
        qualifications: "MBBS, FCPS (Neurology)",
        schedule: "Mon, Wed, Fri · 10:00 AM – 4:00 PM",
        bio: "Neurologist dedicated to migraine treatment, sleep disorders, neuropathy, and stroke recovery follow-ups.",
      },
    ],
    users: [
      {
        id: "u-patient-1",
        name: "Ayesha Khan",
        email: "patient@mediq.com",
        phone: "+92 300 1234567",
        role: "patient",
        status: "active",
        bloodGroup: "O+",
        age: "26",
        city: "Lahore",
        patientId: "MQ-20481",
        passwordHash: defaultHash,
      },
      {
        id: "u-patient-2",
        name: "Hamza Siddiqui",
        email: "hamza@example.com",
        phone: "+92 321 9876543",
        role: "patient",
        status: "active",
        bloodGroup: "B+",
        age: "34",
        city: "Lahore",
        patientId: "MQ-20482",
        passwordHash: defaultHash,
      },
      {
        id: "u-patient-3",
        name: "Fatima Noor",
        email: "fatima@example.com",
        phone: "+92 333 4455667",
        role: "patient",
        status: "active",
        bloodGroup: "A+",
        age: "29",
        city: "Islamabad",
        patientId: "MQ-20483",
        passwordHash: defaultHash,
      },
      {
        id: "u-doctor-1",
        name: "Dr. Ahmed Raza",
        email: "doctor@mediq.com",
        phone: "+92 301 5551122",
        role: "doctor",
        status: "active",
        doctorId: 1,
        specialty: "Cardiology",
        passwordHash: defaultHash,
      },
      {
        id: "u-admin-1",
        name: "Admin MediQ",
        email: "admin@mediq.com",
        phone: "+92 300 0009999",
        role: "admin",
        status: "active",
        passwordHash: defaultHash,
      },
    ],
    appointments: [
      {
        id: 101,
        doctorId: 1,
        doctorName: "Dr. Ahmed Raza",
        initials: "AR",
        specialty: "Cardiology",
        room: "Room 204",
        patientName: "Hamza Siddiqui",
        patientEmail: "hamza@example.com",
        date: "Today",
        time: "2:00 PM",
        token: "#A-11",
        status: "In Progress",
        reason: "Chest discomfort follow-up",
        notes: "BP 130/85. Advised ECG and low-sodium diet.",
      },
      {
        id: 102,
        doctorId: 1,
        doctorName: "Dr. Ahmed Raza",
        initials: "AR",
        specialty: "Cardiology",
        room: "Room 204",
        patientName: "Fatima Noor",
        patientEmail: "fatima@example.com",
        date: "Today",
        time: "2:15 PM",
        token: "#A-12",
        status: "Waiting",
        reason: "ECG review & palpitations",
        notes: "",
      },
      {
        id: 103,
        doctorId: 1,
        doctorName: "Dr. Ahmed Raza",
        initials: "AR",
        specialty: "Cardiology",
        room: "Room 204",
        patientName: "Ayesha Khan",
        patientEmail: "patient@mediq.com",
        date: "Today",
        time: "2:30 PM",
        token: "#A-14",
        status: "Waiting",
        reason: "Routine blood pressure follow-up",
        notes: "",
      },
      {
        id: 104,
        doctorId: 2,
        doctorName: "Dr. Sana Malik",
        initials: "SM",
        specialty: "General Physician",
        room: "Room 108",
        patientName: "Ayesha Khan",
        patientEmail: "patient@mediq.com",
        date: "Tomorrow",
        time: "11:00 AM",
        token: "#G-08",
        status: "Confirmed",
        reason: "Seasonal flu & fever checkup",
        notes: "",
      },
      {
        id: 105,
        doctorId: 3,
        doctorName: "Dr. Bilal Qureshi",
        initials: "BQ",
        specialty: "Dermatology",
        room: "Room 310",
        patientName: "Ayesha Khan",
        patientEmail: "patient@mediq.com",
        date: "Jan 02, 2027",
        time: "4:15 PM",
        token: "#D-21",
        status: "Confirmed",
        reason: "Skin allergy consultation",
        notes: "",
      },
      {
        id: 106,
        doctorId: 4,
        doctorName: "Dr. Hira Nadeem",
        initials: "HN",
        specialty: "Pediatrics",
        room: "Room 115",
        patientName: "Ayesha Khan",
        patientEmail: "patient@mediq.com",
        date: "Dec 18, 2026",
        time: "10:30 AM",
        token: "#P-05",
        status: "Completed",
        reason: "Annual wellness checkup",
        notes: "All vitals normal. Vitamin D3 prescribed once weekly for 6 weeks.",
      },
    ],
    notifications: [
      {
        id: 1,
        text: "Token #A-11 is currently being served in Room 204.",
        time: "2 mins ago",
        unread: true,
      },
      {
        id: 2,
        text: "Your appointment with Dr. Sana Malik is confirmed for tomorrow at 11:00 AM.",
        time: "1 hour ago",
        unread: true,
      },
      {
        id: 3,
        text: "Visit summary from Dec 18 with Dr. Hira Nadeem is available.",
        time: "Yesterday",
        unread: false,
      },
    ],
    contactMessages: [],
  };
}

export function loadDb() {
  if (!fs.existsSync(DB_FILE)) {
    const seed = buildSeedData();
    saveDb(seed);
    return seed;
  }
  return JSON.parse(fs.readFileSync(DB_FILE, "utf-8"));
}

export function saveDb(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
}
