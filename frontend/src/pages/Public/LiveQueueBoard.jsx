import { Link } from "react-router-dom";
import { useMediQ } from "../../context/MediQContext.jsx";

function LiveQueueBoard() {
  const { doctors, appointments } = useMediQ();

  return (
    <>
      <section className="pub-page-header">
        <div className="public-container">
          <h1>Live Queue Display Board</h1>
          <p>
            Real-time room status showing the token currently being served and
            waiting count across all OPD rooms.
          </p>
        </div>
      </section>

      <section className="pub-section">
        <div className="public-container">
          <div className="tv-board-grid">
            {doctors.map((doc) => {
              const queue = appointments.filter(
                (a) =>
                  a.doctorId === doc.id &&
                  (a.status === "In Progress" ||
                    a.status === "Waiting" ||
                    a.status === "Confirmed")
              );
              const serving =
                queue.find((a) => a.status === "In Progress") || queue[0];
              const nextUp = queue.find((a) => serving && a.id !== serving.id);

              return (
                <div key={doc.id} className="tv-room-card">
                  <div className="tv-room-head">
                    <div>
                      <h3>{doc.name}</h3>
                      <span>{doc.specialty}</span>
                    </div>
                    <span
                      style={{
                        background: "rgba(255,255,255,0.18)",
                        padding: "5px 10px",
                        borderRadius: 8,
                        fontWeight: 700,
                        fontSize: 12,
                      }}
                    >
                      {doc.room}
                    </span>
                  </div>

                  <div className="tv-room-body">
                    <div className="tv-serving-label">Now Serving</div>
                    <div className="tv-serving-num">
                      {serving ? serving.token : "—"}
                    </div>

                    <div className="tv-next-row">
                      <span>
                        Next: <strong>{nextUp ? nextUp.token : "None"}</strong>
                      </span>
                      <span>
                        Waiting: <strong>{queue.length}</strong>
                      </span>
                      <span>
                        Est.:{" "}
                        <strong>
                          {queue.length > 0 ? `~${queue.length * 6}m` : "0m"}
                        </strong>
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <div style={{ textAlign: "center", marginTop: 36 }}>
            <Link to="/signup" className="pub-btn-primary">
              Book Appointment &amp; Get Your Token →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default LiveQueueBoard;
