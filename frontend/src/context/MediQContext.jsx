import { createContext, useContext, useEffect, useState } from "react";
import { apiEndpoints, apiRequest } from "../services/api.js";
import {
  INITIAL_APPOINTMENTS,
  INITIAL_DEPARTMENTS,
  INITIAL_DOCTORS,
  INITIAL_NOTIFICATIONS,
  INITIAL_USERS,
} from "../services/mockData.js";

const STORAGE_KEY = "mediq_app_state_v1";
const TOKEN_KEY = "mediq_auth_token";

const MediQContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const getInitials = (name = "") =>
  name
    .replace(/^Dr\.\s*/i, "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("") || "MQ";

function loadInitialState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        currentUser: parsed.currentUser || null,
        doctors: parsed.doctors || INITIAL_DOCTORS,
        departments: parsed.departments || INITIAL_DEPARTMENTS,
        users: parsed.users || INITIAL_USERS,
        appointments: parsed.appointments || INITIAL_APPOINTMENTS,
        notifications: parsed.notifications || INITIAL_NOTIFICATIONS,
      };
    }
  } catch {
    // Ignore malformed localStorage
  }

  return {
    currentUser: null,
    doctors: INITIAL_DOCTORS,
    departments: INITIAL_DEPARTMENTS,
    users: INITIAL_USERS,
    appointments: INITIAL_APPOINTMENTS,
    notifications: INITIAL_NOTIFICATIONS,
  };
}

export function MediQProvider({ children }) {
  const [state, setState] = useState(loadInitialState);
  const [backendOnline, setBackendOnline] = useState(false);
  const [toast, setToast] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors
    }
  }, [state]);

  // Hydrate live data from Express backend when available
  useEffect(() => {
    let active = true;
    async function hydrate() {
      try {
        const snapshot = await apiRequest(apiEndpoints.bootstrap);
        if (!active) return;
        setBackendOnline(true);
        setState((prev) => ({
          ...prev,
          doctors: snapshot.doctors || prev.doctors,
          departments: snapshot.departments || prev.departments,
          appointments: snapshot.appointments || prev.appointments,
          notifications: snapshot.notifications || prev.notifications,
        }));

        const token = localStorage.getItem(TOKEN_KEY);
        if (token) {
          const me = await apiRequest(apiEndpoints.auth.me).catch(() => null);
          if (me?.user && active) {
            setState((prev) => ({ ...prev, currentUser: me.user }));
            if (me.user.role === "admin") {
              const allUsers = await apiRequest(apiEndpoints.users).catch(
                () => null
              );
              if (allUsers && active) {
                setState((prev) => ({ ...prev, users: allUsers }));
              }
            }
          }
        }
      } catch {
        if (active) setBackendOnline(false);
      }
    }
    hydrate();
    return () => {
      active = false;
    };
  }, []);

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? "" : prev));
    }, 3200);
  };

  // ---------- Auth Actions ----------
  const login = async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      return { ok: false, error: "Please enter both email and password." };
    }

    try {
      const data = await apiRequest(apiEndpoints.auth.login, {
        method: "POST",
        body: JSON.stringify({ email: normalizedEmail, password }),
      });
      localStorage.setItem(TOKEN_KEY, data.token);
      setBackendOnline(true);
      setState((prev) => ({ ...prev, currentUser: data.user }));

      if (data.user.role === "admin") {
        apiRequest(apiEndpoints.users)
          .then((allUsers) =>
            setState((prev) => ({ ...prev, users: allUsers }))
          )
          .catch(() => {});
      }

      showToast(`Welcome back, ${data.user.name}!`);
      return { ok: true, user: data.user };
    } catch (err) {
      // If the server explicitly rejected credentials (401/403), show the real error
      if (err.status && err.status >= 400 && err.status < 500) {
        return { ok: false, error: err.message };
      }

      // Otherwise fallback to local demo auth when backend is offline
      const existingUser = state.users.find(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (existingUser) {
        setState((prev) => ({ ...prev, currentUser: existingUser }));
        showToast(`Welcome back, ${existingUser.name}! (offline mode)`);
        return { ok: true, user: existingUser };
      }

      return { ok: false, error: "Cannot reach server and account not found." };
    }
  };

  const signup = async ({ fullName, email, phone, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    try {
      const data = await apiRequest(apiEndpoints.auth.signup, {
        method: "POST",
        body: JSON.stringify({ fullName, email: normalizedEmail, phone, password }),
      });
      localStorage.setItem(TOKEN_KEY, data.token);
      setBackendOnline(true);
      setState((prev) => ({
        ...prev,
        users: [data.user, ...prev.users],
        currentUser: data.user,
      }));
      showToast(`Account created! Welcome, ${data.user.name}`);
      return { ok: true, user: data.user };
    } catch (err) {
      if (err.status && err.status >= 400 && err.status < 500) {
        return { ok: false, error: err.message };
      }

      const exists = state.users.some(
        (u) => u.email.toLowerCase() === normalizedEmail
      );
      if (exists) {
        return {
          ok: false,
          error: "An account with this email already exists.",
        };
      }
      const newUser = {
        id: `u-${Date.now()}`,
        name: fullName.trim(),
        email: normalizedEmail,
        phone: phone.trim(),
        role: "patient",
        status: "active",
        bloodGroup: "O+",
        age: "",
        city: "Lahore",
        patientId: `MQ-${Math.floor(20500 + Math.random() * 900)}`,
      };
      setState((prev) => ({
        ...prev,
        users: [newUser, ...prev.users],
        currentUser: newUser,
      }));
      showToast(`Account created! Welcome, ${newUser.name}`);
      return { ok: true, user: newUser };
    }
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    setState((prev) => ({ ...prev, currentUser: null }));
    showToast("You have been logged out.");
  };

  // ---------- Patient Actions ----------
  const bookAppointment = async ({ doctorId, date, slot, reason }) => {
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      try {
        const created = await apiRequest(apiEndpoints.appointments, {
          method: "POST",
          body: JSON.stringify({ doctorId, date, slot, reason }),
        });
        setState((prev) => ({
          ...prev,
          appointments: [created, ...prev.appointments],
          notifications: [
            {
              id: Date.now(),
              text: `Booked with ${created.doctorName} (${date}, ${slot}). Token ${created.token} assigned.`,
              time: "Just now",
              unread: true,
            },
            ...prev.notifications,
          ],
        }));
        showToast(`Appointment booked · Token ${created.token}`);
        return created;
      } catch {
        // Fallback below
      }
    }

    const doctor =
      state.doctors.find((d) => d.id === Number(doctorId)) || state.doctors[0];
    if (!doctor) return null;

    const tokenPrefix = doctor.specialty[0].toUpperCase();
    const tokenNum = 15 + state.appointments.length;
    const newToken = `#${tokenPrefix}-${tokenNum}`;

    const newAppointment = {
      id: Date.now(),
      doctorId: doctor.id,
      doctorName: doctor.name,
      initials: doctor.initials,
      specialty: doctor.specialty,
      room: doctor.room,
      patientName: state.currentUser?.name || "Ayesha Khan",
      patientEmail: state.currentUser?.email || "patient@mediq.com",
      date,
      time: slot,
      token: newToken,
      status: "Waiting",
      reason: reason?.trim() || "General consultation",
      notes: "",
    };

    setState((prev) => ({
      ...prev,
      appointments: [newAppointment, ...prev.appointments],
      notifications: [
        {
          id: Date.now(),
          text: `Booked with ${doctor.name} (${date}, ${slot}). Token ${newToken} assigned.`,
          time: "Just now",
          unread: true,
        },
        ...prev.notifications,
      ],
    }));
    showToast(`Appointment booked · Token ${newToken}`);
    return newAppointment;
  };

  const cancelAppointment = async (id) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? { ...a, status: "Cancelled" } : a
      ),
    }));
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      await apiRequest(`${apiEndpoints.appointments}/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Cancelled" }),
      }).catch(() => {});
    }
    showToast("Appointment cancelled.");
  };

  const rescheduleAppointment = async (id, date, time) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? { ...a, date, time, status: "Confirmed" } : a
      ),
    }));
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      await apiRequest(`${apiEndpoints.appointments}/${id}/reschedule`, {
        method: "PATCH",
        body: JSON.stringify({ date, time }),
      }).catch(() => {});
    }
    showToast(`Rescheduled to ${date} at ${time}.`);
  };

  const updateProfile = async (updates) => {
    setState((prev) => {
      if (!prev.currentUser) return prev;
      const updatedUser = { ...prev.currentUser, ...updates };
      return {
        ...prev,
        currentUser: updatedUser,
        users: prev.users.map((u) =>
          u.id === updatedUser.id ? updatedUser : u
        ),
      };
    });
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      await apiRequest(apiEndpoints.auth.profile, {
        method: "PUT",
        body: JSON.stringify(updates),
      }).catch(() => {});
    }
    showToast("Profile updated successfully.");
  };

  const markAllNotificationsRead = async () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, unread: false })),
    }));
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      await apiRequest(`${apiEndpoints.notifications}/read-all`, {
        method: "POST",
      }).catch(() => {});
    }
  };

  // ---------- Doctor Queue Actions ----------
  const callNextToken = async (doctorId) => {
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      try {
        const res = await apiRequest(
          `${apiEndpoints.appointments}/doctor/${doctorId}/next`,
          { method: "POST" }
        );
        setState((prev) => ({
          ...prev,
          appointments: res.appointments,
          notifications: res.notifications,
        }));
        showToast("Queue updated — next token called.");
        return;
      } catch {
        // Fallback below
      }
    }

    setState((prev) => {
      const updated = [...prev.appointments];
      const currentIdx = updated.findIndex(
        (a) => a.doctorId === doctorId && a.status === "In Progress"
      );
      if (currentIdx !== -1) {
        updated[currentIdx] = { ...updated[currentIdx], status: "Completed" };
      }
      const nextIdx = updated.findIndex(
        (a) =>
          a.doctorId === doctorId &&
          (a.status === "Waiting" || a.status === "Confirmed")
      );
      if (nextIdx !== -1) {
        updated[nextIdx] = { ...updated[nextIdx], status: "In Progress" };
      }
      const nextToken = nextIdx !== -1 ? updated[nextIdx].token : null;
      return {
        ...prev,
        appointments: updated,
        notifications: nextToken
          ? [
              {
                id: Date.now(),
                text: `Now serving token ${nextToken} at ${updated[nextIdx].room}.`,
                time: "Just now",
                unread: true,
              },
              ...prev.notifications,
            ]
          : prev.notifications,
      };
    });
    showToast("Queue updated — next token called.");
  };

  const updateAppointmentStatus = async (id, status) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? { ...a, status } : a
      ),
    }));
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      await apiRequest(`${apiEndpoints.appointments}/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      }).catch(() => {});
    }
    showToast(`Marked appointment as ${status}.`);
  };

  const saveAppointmentNotes = async (id, notes) => {
    setState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === id ? { ...a, notes } : a
      ),
    }));
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      await apiRequest(`${apiEndpoints.appointments}/${id}/notes`, {
        method: "PATCH",
        body: JSON.stringify({ notes }),
      }).catch(() => {});
    }
    showToast("Visit notes / prescription saved.");
  };

  const toggleDoctorStatus = async (doctorId) => {
    setState((prev) => ({
      ...prev,
      doctors: prev.doctors.map((d) =>
        d.id === doctorId
          ? { ...d, status: d.status === "online" ? "busy" : "online" }
          : d
      ),
    }));
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      await apiRequest(`${apiEndpoints.doctors}/${doctorId}/status`, {
        method: "PATCH",
      }).catch(() => {});
    }
    showToast("Availability status updated.");
  };

  // ---------- Admin Actions ----------
  const addDoctor = async (docInput) => {
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      try {
        const created = await apiRequest(apiEndpoints.doctors, {
          method: "POST",
          body: JSON.stringify(docInput),
        });
        setState((prev) => ({ ...prev, doctors: [created, ...prev.doctors] }));
        showToast(`${created.name} added.`);
        return;
      } catch {
        // Fallback below
      }
    }

    const newDoctor = {
      id: Date.now(),
      name: docInput.name.trim(),
      email: docInput.email.trim() || `${Date.now()}@mediq.com`,
      initials: getInitials(docInput.name),
      specialty: docInput.specialty,
      room: docInput.room.trim() || "Room 101",
      experience: docInput.experience.trim() || "5 yrs",
      rating: "4.8",
      fee: docInput.fee.trim() || "Rs. 1,500",
      numericFee: Number(String(docInput.fee).replace(/[^0-9]/g, "")) || 1500,
      status: "online",
      nextSlot: docInput.nextSlot || "10:00 AM",
      qualifications: docInput.qualifications || "MBBS, FCPS",
      schedule: docInput.schedule || "Mon–Fri · 9:00 AM – 5:00 PM",
      bio: docInput.bio || "Experienced specialist at MediQ Hospital.",
    };
    setState((prev) => ({ ...prev, doctors: [newDoctor, ...prev.doctors] }));
    showToast(`${newDoctor.name} added.`);
  };

  const deleteDoctor = async (id) => {
    setState((prev) => ({
      ...prev,
      doctors: prev.doctors.filter((d) => d.id !== id),
    }));
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      await apiRequest(`${apiEndpoints.doctors}/${id}`, {
        method: "DELETE",
      }).catch(() => {});
    }
    showToast("Doctor removed.");
  };

  const addDepartment = async (dept) => {
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      try {
        const created = await apiRequest(apiEndpoints.departments, {
          method: "POST",
          body: JSON.stringify(dept),
        });
        setState((prev) => ({
          ...prev,
          departments: [...prev.departments, created],
        }));
        showToast(`Department "${created.name}" added.`);
        return;
      } catch {
        // Fallback below
      }
    }

    setState((prev) => ({
      ...prev,
      departments: [
        ...prev.departments,
        {
          id: `dept-${Date.now()}`,
          name: dept.name.trim(),
          floor: dept.floor.trim() || "1st Floor",
          roomRange: dept.roomRange.trim() || "101–110",
        },
      ],
    }));
    showToast(`Department "${dept.name}" added.`);
  };

  const deleteDepartment = async (id) => {
    setState((prev) => ({
      ...prev,
      departments: prev.departments.filter((d) => d.id !== id),
    }));
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      await apiRequest(`${apiEndpoints.departments}/${id}`, {
        method: "DELETE",
      }).catch(() => {});
    }
    showToast("Department removed.");
  };

  const toggleUserStatus = async (id) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === id
          ? { ...u, status: u.status === "active" ? "inactive" : "active" }
          : u
      ),
    }));
    if (backendOnline && localStorage.getItem(TOKEN_KEY)) {
      await apiRequest(`${apiEndpoints.users}/${id}/status`, {
        method: "PATCH",
      }).catch(() => {});
    }
    showToast("User status updated.");
  };

  const value = {
    ...state,
    backendOnline,
    toast,
    showToast,
    login,
    signup,
    logout,
    bookAppointment,
    cancelAppointment,
    rescheduleAppointment,
    updateProfile,
    markAllNotificationsRead,
    callNextToken,
    updateAppointmentStatus,
    saveAppointmentNotes,
    toggleDoctorStatus,
    addDoctor,
    deleteDoctor,
    addDepartment,
    deleteDepartment,
    toggleUserStatus,
  };

  return (
    <MediQContext.Provider value={value}>
      {children}
      {toast && (
        <div className="dash-toast" role="status">
          <span className="dash-toast-dot" />
          {toast}
        </div>
      )}
    </MediQContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useMediQ() {
  const ctx = useContext(MediQContext);
  if (!ctx) {
    throw new Error("useMediQ must be used inside MediQProvider");
  }
  return ctx;
}
