import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useMediQ } from "../../context/MediQContext.jsx";
import { TIME_SLOTS } from "../../services/mockData.js";

function MyAppointments() {
  const { searchQuery = "", openBookModal } = useOutletContext() || {};
  const { currentUser, appointments, cancelAppointment, rescheduleAppointment } =
    useMediQ();

  const [statusFilter, setStatusFilter] = useState("All");
  const [selectedAppt, setSelectedAppt] = useState(null);
  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [newDate, setNewDate] = useState("2026-12-31");
  const [newTime, setNewTime] = useState("11:00 AM");

  const myEmail = currentUser?.email?.toLowerCase() || "patient@mediq.com";
  const q = searchQuery.trim().toLowerCase();

  const filtered = useMemo(() => {
    return appointments
      .filter((a) => !a.patientEmail || a.patientEmail.toLowerCase() === myEmail)
      .filter((a) => {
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
  }, [appointments, myEmail, statusFilter, q]);

  const badgeClass = (status) =>
    `status-badge status-${status.toLowerCase().replace(/\s+/g, "-")}`;

  const handleRescheduleSubmit = (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;
    rescheduleAppointment(rescheduleTarget.id, newDate, newTime);
    setRescheduleTarget(null);
  };

  return (
    <>
      <section className="dash-card">
        <div className="card-header">
          <div>
            <h3>All Appointments ({filtered.length})</h3>
            <p className="card-subtitle">
              View prescriptions, reschedule, or cancel visits
            </p>
          </div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <div className="filter-tabs">
              {["All", "Upcoming", "Completed", "Cancelled"].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  className={`filter-tab ${statusFilter === tab ? "active" : ""}`}
                  onClick={() => setStatusFilter(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="btn-primary"
              onClick={() => openBookModal?.()}
            >
              + New Appointment
            </button>
          </div>
        </div>

        <div className="appt-list">
          {filtered.length > 0 ? (
            filtered.map((appt) => (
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
                  <span className={badgeClass(appt.status)}>{appt.status}</span>

                  <button
                    type="button"
                    className="btn-outline"
                    onClick={() => setSelectedAppt(appt)}
                  >
                    Details
                  </button>

                  {(appt.status === "Confirmed" ||
                    appt.status === "Waiting") && (
                    <>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => setRescheduleTarget(appt)}
                      >
                        Reschedule
                      </button>
                      <button
                        type="button"
                        className="btn-danger-soft"
                        onClick={() => cancelAppointment(appt.id)}
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          ) : (
            <div className="empty-state">No appointments found.</div>
          )}
        </div>
      </section>

      {/* Visit Details / Prescription Modal */}
      {selectedAppt && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedAppt(null);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>Appointment Details · {selectedAppt.token}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedAppt(null)}
              >
                ×
              </button>
            </div>

            <div className="detail-list">
              <div>
                <span>Doctor</span>
                <strong>{selectedAppt.doctorName}</strong>
              </div>
              <div>
                <span>Department</span>
                <strong>{selectedAppt.specialty}</strong>
              </div>
              <div>
                <span>Room</span>
                <strong>{selectedAppt.room}</strong>
              </div>
              <div>
                <span>Date & Time</span>
                <strong>
                  {selectedAppt.date} · {selectedAppt.time}
                </strong>
              </div>
              <div>
                <span>Status</span>
                <strong>{selectedAppt.status}</strong>
              </div>
              <div>
                <span>Reason</span>
                <strong>{selectedAppt.reason}</strong>
              </div>
            </div>

            <div className="note-box">
              <strong style={{ display: "block", marginBottom: 4 }}>
                Doctor&apos;s Notes / Prescription
              </strong>
              {selectedAppt.notes
                ? selectedAppt.notes
                : "No notes have been added yet. Notes appear here after consultation."}
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-primary"
                onClick={() => setSelectedAppt(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setRescheduleTarget(null);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>Reschedule · {rescheduleTarget.doctorName}</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setRescheduleTarget(null)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleRescheduleSubmit}>
              <div className="booking-form-grid">
                <div className="form-field full">
                  <label htmlFor="resched-date">New Date</label>
                  <input
                    id="resched-date"
                    type="date"
                    required
                    value={newDate}
                    onChange={(e) => setNewDate(e.target.value)}
                  />
                </div>
                <div className="form-field full">
                  <label>New Time Slot</label>
                  <div className="slots-grid">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        className={`slot-btn ${
                          newTime === slot ? "selected" : ""
                        }`}
                        onClick={() => setNewTime(slot)}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setRescheduleTarget(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save New Time
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default MyAppointments;
