import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMediQ } from "../../context/MediQContext.jsx";

function PublicDoctors() {
  const { doctors, currentUser } = useMediQ();
  const [search, setSearch] = useState("");
  const [specialty, setSpecialty] = useState("All");

  const specialties = useMemo(
    () => ["All", ...new Set(doctors.map((d) => d.specialty))],
    [doctors]
  );

  const q = search.trim().toLowerCase();
  const filtered = useMemo(
    () =>
      doctors.filter((d) => {
        const matchSpec = specialty === "All" || d.specialty === specialty;
        const matchQ =
          !q ||
          d.name.toLowerCase().includes(q) ||
          d.specialty.toLowerCase().includes(q);
        return matchSpec && matchQ;
      }),
    [doctors, specialty, q]
  );

  const bookLink = currentUser?.role === "patient"
    ? "/dashboard/book-appointment"
    : "/login";

  return (
    <>
      <section className="pub-page-header">
        <div className="public-container">
          <h1>Find Our Specialists</h1>
          <p>
            Search by doctor name or department to check schedules, consultation
            fees, and live availability.
          </p>
        </div>
      </section>

      <section className="pub-section">
        <div className="public-container">
          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              gap: 16,
              flexWrap: "wrap",
              marginBottom: 28,
            }}
          >
            <div className="filter-tabs" style={{ flexWrap: "wrap" }}>
              {specialties.map((spec) => (
                <button
                  key={spec}
                  type="button"
                  className={`filter-tab ${specialty === spec ? "active" : ""}`}
                  onClick={() => setSpecialty(spec)}
                >
                  {spec}
                </button>
              ))}
            </div>

            <div className="dash-search" style={{ width: 280 }}>
              <svg viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" />
                <path d="m20 20-3.5-3.5" />
              </svg>
              <input
                type="text"
                placeholder="Search doctor or specialty..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="pub-3-grid">
            {filtered.map((doc) => (
              <div key={doc.id} className="pub-doc-card">
                <div className="pub-doc-top">
                  <div className="pub-doc-avatar">{doc.initials}</div>
                  <div>
                    <h3>{doc.name}</h3>
                    <span style={{ fontSize: 13, color: "#5b789f" }}>
                      {doc.specialty} · {doc.experience}
                    </span>
                  </div>
                </div>
                <p
                  style={{
                    fontSize: 13.5,
                    color: "#4b698e",
                    margin: "0 0 10px",
                    lineHeight: 1.55,
                  }}
                >
                  {doc.bio}
                </p>
                <span className={`doctor-status ${doc.status}`}>
                  <span className="doctor-status-dot" />
                  {doc.status === "online"
                    ? `Available · Next: ${doc.nextSlot}`
                    : `In consultation · Next: ${doc.nextSlot}`}
                </span>
                <div className="pub-doc-meta">
                  <span>
                    Room: <strong>{doc.room}</strong>
                  </span>
                  <span>
                    Fee: <strong>{doc.fee}</strong>
                  </span>
                </div>
                <Link
                  to={bookLink}
                  className="pub-btn-primary"
                  style={{ width: "100%" }}
                >
                  Book Appointment
                </Link>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="dash-card empty-state" style={{ marginTop: 20 }}>
              No doctors found for your search.
            </div>
          )}
        </div>
      </section>
    </>
  );
}

export default PublicDoctors;
