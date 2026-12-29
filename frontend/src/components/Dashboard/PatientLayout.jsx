import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import DashboardSidebar from "./DashboardSidebar.jsx";
import { getInitials, useMediQ } from "../../context/MediQContext.jsx";
import { TIME_SLOTS } from "../../services/mockData.js";
import "../../pages/Dashboard/Dashboard.css";

function getHeaderTitle(pathname, firstName) {
  if (pathname.startsWith("/dashboard/book-appointment"))
    return "Book an Appointment";
  if (pathname.startsWith("/dashboard/appointments")) return "My Appointments";
  if (pathname.startsWith("/dashboard/token")) return "Live Queue Token";
  if (pathname.startsWith("/dashboard/doctors")) return "Find Doctors";
  if (pathname.startsWith("/dashboard/profile")) return "My Profile";
  return `Welcome back, ${firstName}`;
}

function getFormattedDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function PatientLayout() {
  const { pathname } = useLocation();
  const {
    currentUser,
    doctors,
    notifications,
    markAllNotificationsRead,
    bookAppointment,
  } = useMediQ();

  const [searchQuery, setSearchQuery] = useState("");
  const [showNotifs, setShowNotifs] = useState(false);
  const [showBookModal, setShowBookModal] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    doctorId: doctors[0]?.id || 1,
    date: "2026-12-30",
    slot: "2:30 PM",
    reason: "",
  });

  const displayName = currentUser?.name || "Ayesha Khan";
  const firstName = displayName.split(" ")[0];
  const unreadCount = notifications.filter((n) => n.unread).length;

  const openBookModal = (doctorId) => {
    setBookingForm((prev) => ({
      ...prev,
      doctorId: doctorId || doctors[0]?.id || 1,
    }));
    setShowBookModal(true);
  };

  const handleBookSubmit = (e) => {
    e.preventDefault();
    bookAppointment(bookingForm);
    setBookingForm((prev) => ({ ...prev, reason: "" }));
    setShowBookModal(false);
  };

  return (
    <div className="dashboard-layout">
      <DashboardSidebar />

      <main className="dashboard-main">
        <header className="dash-header">
          <div className="dash-greeting">
            <h1>{getHeaderTitle(pathname, firstName)}</h1>
            <p>{getFormattedDate()}</p>
          </div>

          <div className="dash-header-actions">
            <div className="dash-search">
              <svg viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="text"
                placeholder="Search doctors, token..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="dash-notif-wrapper">
              <button
                type="button"
                className="dash-icon-btn"
                aria-label="Notifications"
                onClick={() => setShowNotifs((prev) => !prev)}
              >
                <svg viewBox="0 0 24 24">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                  <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                </svg>
                {unreadCount > 0 && <span className="notif-dot" />}
              </button>

              {showNotifs && (
                <div className="notif-dropdown">
                  <div className="notif-dropdown-header">
                    <span>Notifications ({unreadCount})</span>
                    <button type="button" onClick={markAllNotificationsRead}>
                      Mark all read
                    </button>
                  </div>
                  {notifications.slice(0, 6).map((n) => (
                    <div
                      key={n.id}
                      className={`notif-item ${n.unread ? "unread" : ""}`}
                    >
                      <p>{n.text}</p>
                      <span>{n.time}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <Link to="/dashboard/profile" className="dash-user-chip">
              <div className="dash-avatar">{getInitials(displayName)}</div>
              <div className="dash-user-info">
                <span className="dash-user-name">{displayName}</span>
                <span className="dash-user-role">Patient</span>
              </div>
            </Link>
          </div>
        </header>

        <Outlet context={{ searchQuery, openBookModal }} />
      </main>

      {showBookModal && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowBookModal(false);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>Book Appointment</h3>
              <button
                type="button"
                className="modal-close"
                aria-label="Close"
                onClick={() => setShowBookModal(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleBookSubmit}>
              <div className="booking-form-grid">
                <div className="form-field">
                  <label htmlFor="modal-doctor">Select Doctor</label>
                  <select
                    id="modal-doctor"
                    value={bookingForm.doctorId}
                    onChange={(e) =>
                      setBookingForm((prev) => ({
                        ...prev,
                        doctorId: Number(e.target.value),
                      }))
                    }
                  >
                    {doctors.map((doc) => (
                      <option key={doc.id} value={doc.id}>
                        {doc.name} — {doc.specialty}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="modal-date">Preferred Date</label>
                  <input
                    id="modal-date"
                    type="date"
                    required
                    value={bookingForm.date}
                    onChange={(e) =>
                      setBookingForm((prev) => ({
                        ...prev,
                        date: e.target.value,
                      }))
                    }
                  />
                </div>

                <div className="form-field full">
                  <label>Select Time Slot</label>
                  <div className="slots-grid">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        className={`slot-btn ${
                          bookingForm.slot === slot ? "selected" : ""
                        }`}
                        onClick={() =>
                          setBookingForm((prev) => ({ ...prev, slot }))
                        }
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-field full">
                  <label htmlFor="modal-reason">Reason for Visit</label>
                  <textarea
                    id="modal-reason"
                    rows={3}
                    placeholder="Briefly describe your symptoms or checkup reason..."
                    value={bookingForm.reason}
                    onChange={(e) =>
                      setBookingForm((prev) => ({
                        ...prev,
                        reason: e.target.value,
                      }))
                    }
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setShowBookModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Confirm Booking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default PatientLayout;
