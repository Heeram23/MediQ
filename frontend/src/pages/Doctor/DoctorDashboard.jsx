import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import DoctorSidebar from "../../components/Doctor/DoctorSidebar.jsx";
import { getInitials, useMediQ } from "../../context/MediQContext.jsx";
import "../Dashboard/Dashboard.css";
import "./Doctor.css";

function getDoctorSection(pathname) {
  if (pathname.startsWith("/doctor/queue")) return "queue";
  if (pathname.startsWith("/doctor/patients")) return "patients";
  if (pathname.startsWith("/doctor/schedule")) return "schedule";
  return "overview";
}

function DoctorDashboard() {
  const { pathname } = useLocation();
  const section = getDoctorSection(pathname);

  const {
    currentUser,
    doctors,
    appointments,
    callNextToken,
    updateAppointmentStatus,
    saveAppointmentNotes,
    toggleDoctorStatus,
  } = useMediQ();

  const doctor =
    doctors.find(
      (d) =>
        d.id === currentUser?.doctorId ||
        d.email?.toLowerCase() === currentUser?.email?.toLowerCase()
    ) || doctors[0];

  const [noteTarget, setNoteTarget] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");

  const myAppointments = useMemo(
    () => appointments.filter((a) => a.doctorId === doctor.id),
    [appointments, doctor.id]
  );

  const activeQueue = myAppointments.filter(
    (a) =>
      a.status === "In Progress" ||
      a.status === "Waiting" ||
      a.status === "Confirmed"
  );
  const nowServing = myAppointments.find((a) => a.status === "In Progress");
  const waitingList = myAppointments.filter(
    (a) => a.status === "Waiting" || a.status === "Confirmed"
  );
  const completedList = myAppointments.filter((a) => a.status === "Completed");

  const openNotesModal = (appt) => {
    setNoteTarget(appt);
    setNoteDraft(appt.notes || "");
  };

  const handleSaveNotes = (e) => {
    e.preventDefault();
    if (!noteTarget) return;
    saveAppointmentNotes(noteTarget.id, noteDraft);
    setNoteTarget(null);
  };

  const badgeClass = (status) =>
    `status-badge status-${status.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div className="dashboard-layout">
      <DoctorSidebar />

      <main className="dashboard-main">
        <header className="dash-header">
          <div className="dash-greeting">
            <h1>
              {section === "overview" && `${doctor.name} — Dashboard`}
              {section === "queue" && "Live Queue Management"}
              {section === "patients" && "Patient Records & Notes"}
              {section === "schedule" && "My Consultation Schedule"}
            </h1>
            <p>
              {doctor.specialty} · {doctor.room} · {doctor.schedule}
            </p>
          </div>

          <div className="dash-header-actions">
            <button
              type="button"
              className={`doctor-status-toggle ${
                doctor.status === "busy" ? "busy" : ""
              }`}
              onClick={() => toggleDoctorStatus(doctor.id)}
            >
              <span className="doctor-status-dot" />
              {doctor.status === "online" ? "Accepting Queue" : "In Consultation"}
            </button>

            <div className="dash-user-chip">
              <div className="dash-avatar">{doctor.initials}</div>
              <div className="dash-user-info">
                <span className="dash-user-name">{doctor.name}</span>
                <span className="dash-user-role">{doctor.specialty}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Live Queue Control Hero */}
        {(section === "overview" || section === "queue") && (
          <section className="doctor-queue-hero">
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div className="token-badge-box">
                <span className="token-badge-label">Now Serving</span>
                <div className="token-badge-num">
                  {nowServing ? nowServing.token : "—"}
                </div>
              </div>
              <div>
                <h2 style={{ margin: "0 0 4px", color: "#fff", fontSize: 22 }}>
                  {nowServing
                    ? nowServing.patientName || "Current Patient"
                    : "Queue Idle — Ready for Next"}
                </h2>
                <p style={{ margin: 0, color: "#d5ebff", fontSize: 13.5 }}>
                  {nowServing
                    ? `Reason: ${nowServing.reason} · Slot: ${nowServing.time}`
                    : `${waitingList.length} patient(s) waiting in your queue`}
                </p>
              </div>
            </div>

            <div className="doctor-queue-controls">
              <button
                type="button"
                className="btn-white"
                onClick={() => callNextToken(doctor.id)}
                disabled={activeQueue.length === 0}
              >
                ▶ Call Next Token
              </button>
              {nowServing && (
                <>
                  <button
                    type="button"
                    className="btn-glass"
                    onClick={() => openNotesModal(nowServing)}
                  >
                    + Add Notes
                  </button>
                  <button
                    type="button"
                    className="btn-glass"
                    onClick={() => updateAppointmentStatus(nowServing.id, "Skipped")}
                  >
                    Skip Token
                  </button>
                </>
              )}
            </div>
          </section>
        )}

        {/* KPI Cards */}
        {section === "overview" && (
          <section className="stats-grid">
            <div className="stat-card">
              <div>
                <p className="stat-label">Waiting in Queue</p>
                <p className="stat-value">{waitingList.length}</p>
                <p className="stat-sub">Ready to be called</p>
              </div>
              <div className="stat-icon blue">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 2" />
                </svg>
              </div>
            </div>
            <div className="stat-card">
              <div>
                <p className="stat-label">Now Serving</p>
                <p className="stat-value">
                  {nowServing ? nowServing.token : "None"}
                </p>
                <p className="stat-sub">{doctor.room}</p>
              </div>
              <div className="stat-icon teal">
                <svg viewBox="0 0 24 24">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </div>
            </div>
            <div className="stat-card">
              <div>
                <p className="stat-label">Completed Today</p>
                <p className="stat-value">{completedList.length}</p>
                <p className="stat-sub">Notes saved</p>
              </div>
              <div className="stat-icon green">
                <svg viewBox="0 0 24 24">
                  <path d="m9 12 2 2 4-4" />
                  <circle cx="12" cy="12" r="9" />
                </svg>
              </div>
            </div>
            <div className="stat-card">
              <div>
                <p className="stat-label">Total Assigned</p>
                <p className="stat-value">{myAppointments.length}</p>
                <p className="stat-sub">All appointments</p>
              </div>
              <div className="stat-icon indigo">
                <svg viewBox="0 0 24 24">
                  <circle cx="12" cy="7" r="4" />
                  <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                </svg>
              </div>
            </div>
          </section>
        )}

        {/* Queue / Patient Table */}
        {(section === "overview" ||
          section === "queue" ||
          section === "patients") && (
          <section className="dash-card">
            <div className="card-header">
              <div>
                <h3>
                  {section === "patients"
                    ? "All Patient Appointments"
                    : "Today's Queue"}
                </h3>
                <p className="card-subtitle">
                  Manage token status and add prescriptions or consultation notes
                </p>
              </div>
            </div>

            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Patient</th>
                    <th>Time</th>
                    <th>Reason</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {myAppointments.map((appt) => (
                    <tr key={appt.id}>
                      <td>
                        <span className="token-chip">{appt.token}</span>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div className="doc-avatar" style={{ width: 34, height: 34, fontSize: 12 }}>
                            {getInitials(appt.patientName || "P")}
                          </div>
                          <div>
                            <strong style={{ color: "#0b2d61" }}>
                              {appt.patientName || "Patient"}
                            </strong>
                            <div style={{ fontSize: 11.5, color: "#6b88ad" }}>
                              {appt.patientEmail}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>
                        {appt.time}
                        <div style={{ fontSize: 11.5, color: "#6b88ad" }}>
                          {appt.date}
                        </div>
                      </td>
                      <td>{appt.reason}</td>
                      <td>
                        <span className={badgeClass(appt.status)}>
                          {appt.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => openNotesModal(appt)}
                          >
                            {appt.notes ? "Edit Notes" : "Add Notes"}
                          </button>
                          {appt.status !== "Completed" &&
                            appt.status !== "Cancelled" && (
                              <button
                                type="button"
                                className="btn-primary"
                                onClick={() =>
                                  updateAppointmentStatus(appt.id, "Completed")
                                }
                              >
                                Complete
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  ))}
                  {myAppointments.length === 0 && (
                    <tr>
                      <td colSpan={6} className="empty-state">
                        No patients in queue yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Schedule View */}
        {section === "schedule" && (
          <section className="dash-card">
            <div className="card-header">
              <div>
                <h3>Doctor Profile & Timings</h3>
                <p className="card-subtitle">Shown to patients when booking</p>
              </div>
            </div>
            <div className="detail-list">
              <div>
                <span>Name</span>
                <strong>{doctor.name}</strong>
              </div>
              <div>
                <span>Qualifications</span>
                <strong>{doctor.qualifications}</strong>
              </div>
              <div>
                <span>Department</span>
                <strong>{doctor.specialty}</strong>
              </div>
              <div>
                <span>Room Number</span>
                <strong>{doctor.room}</strong>
              </div>
              <div>
                <span>Timings</span>
                <strong>{doctor.schedule}</strong>
              </div>
              <div>
                <span>Consultation Fee</span>
                <strong>{doctor.fee}</strong>
              </div>
            </div>
            <div className="note-box">{doctor.bio}</div>
          </section>
        )}
      </main>

      {/* Notes / Prescription Modal */}
      {noteTarget && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setNoteTarget(null);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>
                Visit Notes · {noteTarget.token} ({noteTarget.patientName})
              </h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setNoteTarget(null)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleSaveNotes}>
              <div className="form-field">
                <label htmlFor="doc-notes">Prescription & Observations</label>
                <textarea
                  id="doc-notes"
                  rows={5}
                  placeholder="Enter vitals, diagnosis, prescribed medications, and follow-up advice..."
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                />
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setNoteTarget(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save Notes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default DoctorDashboard;
