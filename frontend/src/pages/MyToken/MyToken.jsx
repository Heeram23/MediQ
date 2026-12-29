import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useMediQ } from "../../context/MediQContext.jsx";

function MyToken() {
  const { currentUser, appointments } = useMediQ();
  const myEmail = currentUser?.email?.toLowerCase() || "patient@mediq.com";

  const activeAppt = useMemo(() => {
    const mine = appointments.filter(
      (a) => !a.patientEmail || a.patientEmail.toLowerCase() === myEmail
    );
    return (
      mine.find((a) => a.status === "In Progress") ||
      mine.find((a) => a.status === "Waiting") ||
      mine.find((a) => a.status === "Confirmed") ||
      null
    );
  }, [appointments, myEmail]);

  const queueForDoctor = useMemo(() => {
    if (!activeAppt) return [];
    return appointments.filter(
      (a) =>
        a.doctorId === activeAppt.doctorId &&
        (a.status === "In Progress" ||
          a.status === "Waiting" ||
          a.status === "Confirmed")
    );
  }, [appointments, activeAppt]);

  const nowServing =
    queueForDoctor.find((a) => a.status === "In Progress") || queueForDoctor[0];
  const myPos = activeAppt
    ? queueForDoctor.findIndex((a) => a.id === activeAppt.id)
    : -1;
  const ahead = myPos > 0 ? myPos : 0;

  return (
    <div className="dash-col">
      <section className="dash-card">
        <div className="card-header">
          <div>
            <h3>Live Queue Status</h3>
            <p className="card-subtitle">
              {activeAppt
                ? `${activeAppt.doctorName} · ${activeAppt.specialty} (${activeAppt.room})`
                : "You have no active token right now."}
            </p>
          </div>
          {activeAppt ? (
            <span
              className={`status-badge status-${activeAppt.status
                .toLowerCase()
                .replace(/\s+/g, "-")}`}
            >
              {activeAppt.status}
            </span>
          ) : (
            <Link to="/dashboard/book-appointment" className="btn-primary">
              Book Appointment
            </Link>
          )}
        </div>

        <div className="queue-board">
          <div className="queue-box highlight">
            <span>Your Token</span>
            <strong>{activeAppt ? activeAppt.token : "—"}</strong>
          </div>
          <div className="queue-box">
            <span>Now Serving</span>
            <strong>{nowServing ? nowServing.token : "—"}</strong>
          </div>
          <div className="queue-box">
            <span>Estimated Wait</span>
            <strong>
              {activeAppt ? (ahead === 0 ? "Now" : `~${ahead * 6} min`) : "—"}
            </strong>
          </div>
        </div>

        {activeAppt && (
          <div className="queue-line-list">
            {queueForDoctor.map((item) => {
              const isMine = item.id === activeAppt.id;
              const isServing = item.status === "In Progress";
              return (
                <div
                  key={item.id}
                  className={`queue-line-item ${isMine ? "is-mine" : ""} ${
                    isServing ? "is-serving" : ""
                  }`}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <span className="token-chip">{item.token}</span>
                    <div>
                      <strong style={{ fontSize: 13.5, color: "#0b2d61" }}>
                        {isMine ? "You" : item.patientName || "Patient"}
                      </strong>
                      <div style={{ fontSize: 12, color: "#6b88ad" }}>
                        Slot: {item.time}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`status-badge status-${item.status
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {isServing ? "Serving Now" : item.status}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="dash-card">
        <div className="card-header">
          <h3>Token Guidelines</h3>
        </div>
        <div className="reminder-list">
          <div className="reminder-item">
            <div className="reminder-bar" />
            <div>
              <h4>Be ready 2 tokens early</h4>
              <p>
                Head to the waiting room when your turn is two numbers away.
              </p>
            </div>
          </div>
          <div className="reminder-item">
            <div className="reminder-bar blue" />
            <div>
              <h4>Live updates from Doctor Panel</h4>
              <p>
                Whenever a doctor calls the next token, this board updates
                automatically.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

export default MyToken;
