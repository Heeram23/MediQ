import { useMemo, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import { useMediQ } from "../../context/MediQContext.jsx";
import "./Dashboard.css";

function Dashboard() {
  const { searchQuery = "", openBookModal } = useOutletContext() || {};
  const { currentUser, doctors, appointments, cancelAppointment } = useMediQ();
  const [statusFilter, setStatusFilter] = useState("All");

  const myEmail = currentUser?.email?.toLowerCase() || "patient@mediq.com";
  const myAppointments = useMemo(
    () =>
      appointments.filter(
        (a) => !a.patientEmail || a.patientEmail.toLowerCase() === myEmail
      ),
    [appointments, myEmail]
  );

  const activeTokenAppt = useMemo(
    () =>
      myAppointments.find((a) => a.status === "In Progress") ||
      myAppointments.find((a) => a.status === "Waiting") ||
      myAppointments.find((a) => a.status === "Confirmed") ||
      null,
    [myAppointments]
  );

  const doctorQueue = useMemo(() => {
    if (!activeTokenAppt) return [];
    return appointments.filter(
      (a) =>
        a.doctorId === activeTokenAppt.doctorId &&
        (a.status === "In Progress" ||
          a.status === "Waiting" ||
          a.status === "Confirmed")
    );
  }, [appointments, activeTokenAppt]);

  const nowServing = doctorQueue.find((a) => a.status === "In Progress") || doctorQueue[0];
  const myQueueIndex = activeTokenAppt
    ? doctorQueue.findIndex((a) => a.id === activeTokenAppt.id)
    : -1;
  const patientsAhead = myQueueIndex > 0 ? myQueueIndex : 0;
  const estWait = patientsAhead * 6;
  const progressPct =
    doctorQueue.length > 0 && myQueueIndex >= 0
      ? Math.max(15, Math.round(((doctorQueue.length - myQueueIndex) / doctorQueue.length) * 100))
      : 0;

  const upcomingCount = myAppointments.filter(
    (a) =>
      a.status === "Confirmed" ||
      a.status === "Waiting" ||
      a.status === "In Progress"
  ).length;
  const completedCount = myAppointments.filter(
    (a) => a.status === "Completed"
  ).length;
  const availableDoctorsCount = doctors.filter(
    (d) => d.status === "online"
  ).length;

  const q = searchQuery.trim().toLowerCase();
  const filteredAppointments = myAppointments.filter((a) => {
    const matchesStatus =
      statusFilter === "All" ||
      (statusFilter === "Upcoming"
        ? a.status === "Confirmed" ||
          a.status === "Waiting" ||
          a.status === "In Progress"
        : a.status === statusFilter);
    const matchesSearch =
      !q ||
      a.doctorName.toLowerCase().includes(q) ||
      a.specialty.toLowerCase().includes(q) ||
      a.token.toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const badgeClass = (status) =>
    `status-badge status-${status.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <>
      {/* Live Queue Token Banner */}
      <section className="token-hero">
        <div className="token-badge-box">
          <span className="token-badge-label">Your Token</span>
          <div className="token-badge-num">
            {activeTokenAppt ? activeTokenAppt.token : "—"}
          </div>
        </div>

        <div className="token-hero-details">
          <span className="token-live-pill">
            <span className="pulse-dot" />
            {activeTokenAppt
              ? activeTokenAppt.status === "In Progress"
                ? "It's Your Turn!"
                : "Live Queue Active"
              : "No Active Queue"}
          </span>
          <h2>
            {activeTokenAppt
              ? `${activeTokenAppt.doctorName} · ${activeTokenAppt.specialty}`
              : "Ready to schedule your next visit?"}
          </h2>
          <p>
            {activeTokenAppt
              ? `${activeTokenAppt.room} · Scheduled for ${activeTokenAppt.date} at ${activeTokenAppt.time}`
              : "Book an appointment to receive a live queue token instantly."}
          </p>

          {activeTokenAppt && (
            <>
              <div className="token-meta-row">
                <div>
                  <span>Now Serving: </span>
                  <strong>{nowServing ? nowServing.token : "—"}</strong>
                </div>
                <div>
                  <span>Patients Ahead: </span>
                  <strong>{patientsAhead}</strong>
                </div>
                <div>
                  <span>Est. Wait: </span>
                  <strong>{patientsAhead === 0 ? "Now" : `~${estWait} min`}</strong>
                </div>
              </div>
              <div className="token-progress-track">
                <div
                  className="token-progress-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </>
          )}
        </div>

        <div className="token-hero-actions">
          <Link to="/dashboard/token" className="btn-white">
            Track Live Token
          </Link>
          <button
            type="button"
            className="btn-glass"
            onClick={() => openBookModal?.()}
          >
            + Book Appointment
          </button>
        </div>
      </section>

      {/* KPI Stats */}
      <section className="stats-grid">
        <div className="stat-card">
          <div>
            <p className="stat-label">Upcoming Visits</p>
            <p className="stat-value">{upcomingCount}</p>
            <p className="stat-sub">
              {activeTokenAppt
                ? `Next: ${activeTokenAppt.date}, ${activeTokenAppt.time}`
                : "No upcoming visits"}
            </p>
          </div>
          <div className="stat-icon blue">
            <svg viewBox="0 0 24 24">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M8 3v4M16 3v4M3 10h18" />
            </svg>
          </div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Active Token</p>
            <p className="stat-value">
              {activeTokenAppt ? activeTokenAppt.token : "None"}
            </p>
            <p className="stat-sub">
              {activeTokenAppt
                ? patientsAhead === 0
                  ? "Proceed to room"
                  : `${patientsAhead} ahead`
                : "Book to get a token"}
            </p>
          </div>
          <div className="stat-icon teal">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="12" r="9" />
              <path d="M12 7v5l3 2" />
            </svg>
          </div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Doctors Online</p>
            <p className="stat-value">{availableDoctorsCount}</p>
            <p className="stat-sub">Out of {doctors.length} specialists</p>
          </div>
          <div className="stat-icon indigo">
            <svg viewBox="0 0 24 24">
              <circle cx="12" cy="7" r="4" />
              <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
            </svg>
          </div>
        </div>

        <div className="stat-card">
          <div>
            <p className="stat-label">Completed Visits</p>
            <p className="stat-value">{completedCount}</p>
            <p className="stat-sub">Visit notes available</p>
          </div>
          <div className="stat-icon green">
            <svg viewBox="0 0 24 24">
              <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
              <path d="m9 12 2 2 4-4" />
            </svg>
          </div>
        </div>
      </section>

      {/* Main 2-Column Content */}
      <section className="dash-grid">
        <div className="dash-col">
          <div className="dash-card">
            <div className="card-header">
              <div>
                <h3>Appointments</h3>
                <p className="card-subtitle">
                  Manage your scheduled and past visits
                </p>
              </div>
              <div className="filter-tabs">
                {["All", "Upcoming", "Completed"].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    className={`filter-tab ${
                      statusFilter === tab ? "active" : ""
                    }`}
                    onClick={() => setStatusFilter(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>

            <div className="appt-list">
              {filteredAppointments.length > 0 ? (
                filteredAppointments.slice(0, 4).map((appt) => (
                  <div key={appt.id} className="appt-item">
                    <div className="appt-left">
                      <div className="doc-avatar">{appt.initials}</div>
                      <div className="appt-info">
                        <h4>{appt.doctorName}</h4>
                        <p>
                          {appt.specialty} · {appt.room}
                        </p>
                      </div>
                    </div>

                    <div className="appt-meta">
                      <div className="appt-time">
                        {appt.time}
                        <span>{appt.date}</span>
                      </div>
                      <span className="token-chip">{appt.token}</span>
                      <span className={badgeClass(appt.status)}>
                        {appt.status}
                      </span>
                      {(appt.status === "Confirmed" ||
                        appt.status === "Waiting") && (
                        <button
                          type="button"
                          className="btn-danger-soft"
                          onClick={() => cancelAppointment(appt.id)}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-state">
                  No appointments match your current filter.
                </div>
              )}
            </div>
          </div>

          <div className="dash-card">
            <div className="card-header">
              <h3>Quick Actions</h3>
            </div>
            <div className="quick-actions-grid">
              <Link
                to="/dashboard/book-appointment"
                className="quick-action-btn"
              >
                <span className="quick-action-icon">＋</span>
                Book Visit
              </Link>
              <Link to="/dashboard/token" className="quick-action-btn">
                <span className="quick-action-icon">◷</span>
                Live Token
              </Link>
              <Link to="/dashboard/doctors" className="quick-action-btn">
                <span className="quick-action-icon">✚</span>
                Find Doctor
              </Link>
              <Link to="/dashboard/profile" className="quick-action-btn">
                <span className="quick-action-icon">◎</span>
                My Profile
              </Link>
            </div>
          </div>
        </div>

        <div className="dash-col">
          <div className="dash-card">
            <div className="card-header">
              <div>
                <h3>Available Doctors</h3>
                <p className="card-subtitle">Quick booking slots</p>
              </div>
              <Link to="/dashboard/doctors" className="card-link">
                View all →
              </Link>
            </div>

            <div className="doctor-list">
              {doctors.slice(0, 4).map((doc) => (
                <div key={doc.id} className="doctor-item">
                  <div className="doctor-item-left">
                    <div className="doc-avatar">{doc.initials}</div>
                    <div>
                      <h4>{doc.name}</h4>
                      <p>{doc.specialty}</p>
                      <span className={`doctor-status ${doc.status}`}>
                        <span className="doctor-status-dot" />
                        {doc.status === "online"
                          ? `Available · ${doc.nextSlot}`
                          : `In consultation · ${doc.nextSlot}`}
                      </span>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => openBookModal?.(doc.id)}
                  >
                    Book
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="dash-card">
            <div className="card-header">
              <h3>Reminders & Updates</h3>
            </div>
            <div className="reminder-list">
              <div className="reminder-item">
                <div className="reminder-bar" />
                <div>
                  <h4>Arrive 10 minutes early</h4>
                  <p>Please reach your assigned room before your token is called.</p>
                </div>
              </div>
              <div className="reminder-item">
                <div className="reminder-bar blue" />
                <div>
                  <h4>Bring previous prescriptions</h4>
                  <p>Helps your doctor review medication history accurately.</p>
                </div>
              </div>
              <div className="reminder-item">
                <div className="reminder-bar amber" />
                <div>
                  <h4>Real-time queue synced</h4>
                  <p>Log in as Doctor to test calling the next token live.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Dashboard;
