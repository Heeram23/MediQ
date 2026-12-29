import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import { useMediQ } from "../../context/MediQContext.jsx";

function FindDoctors() {
  const { searchQuery = "", openBookModal } = useOutletContext() || {};
  const { doctors } = useMediQ();

  const [specialtyFilter, setSpecialtyFilter] = useState("All");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);

  const specialties = useMemo(
    () => ["All", ...new Set(doctors.map((d) => d.specialty))],
    [doctors]
  );

  const q = searchQuery.trim().toLowerCase();
  const filteredDoctors = useMemo(() => {
    return doctors.filter((d) => {
      const matchesSpec =
        specialtyFilter === "All" || d.specialty === specialtyFilter;
      const matchesAvail = !onlyAvailable || d.status === "online";
      const matchesSearch =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.specialty.toLowerCase().includes(q);
      return matchesSpec && matchesAvail && matchesSearch;
    });
  }, [doctors, specialtyFilter, onlyAvailable, q]);

  return (
    <div className="dash-col">
      <div className="card-header" style={{ marginBottom: 0 }}>
        <div className="filter-tabs" style={{ flexWrap: "wrap" }}>
          {specialties.map((spec) => (
            <button
              key={spec}
              type="button"
              className={`filter-tab ${specialtyFilter === spec ? "active" : ""}`}
              onClick={() => setSpecialtyFilter(spec)}
            >
              {spec}
            </button>
          ))}
        </div>

        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontSize: 13,
            fontWeight: 600,
            color: "#173d75",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={onlyAvailable}
            onChange={(e) => setOnlyAvailable(e.target.checked)}
          />
          Available now only
        </label>
      </div>

      <div className="doctors-grid">
        {filteredDoctors.map((doc) => (
          <div key={doc.id} className="doctor-card">
            <div className="doctor-card-top">
              <div className="doc-avatar">{doc.initials}</div>
              <div>
                <h4 style={{ margin: "0 0 2px", color: "#0b2d61" }}>
                  {doc.name}
                </h4>
                <p style={{ margin: 0, fontSize: 12.5, color: "#5b789f" }}>
                  {doc.specialty} · {doc.experience}
                </p>
              </div>
            </div>

            <span className={`doctor-status ${doc.status}`}>
              <span className="doctor-status-dot" />
              {doc.status === "online"
                ? `Available · Next: ${doc.nextSlot}`
                : `In consultation · Next: ${doc.nextSlot}`}
            </span>

            <div className="doctor-card-meta">
              <span>
                Rating: <strong>★ {doc.rating}</strong>
              </span>
              <span>
                Fee: <strong>{doc.fee}</strong>
              </span>
            </div>

            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="btn-outline"
                style={{ flex: 1 }}
                onClick={() => setSelectedDoctor(doc)}
              >
                View Profile
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1 }}
                onClick={() => openBookModal?.(doc.id)}
              >
                Book
              </button>
            </div>
          </div>
        ))}
      </div>

      {filteredDoctors.length === 0 && (
        <div className="dash-card empty-state">
          No doctors match your current filter.
        </div>
      )}

      {/* Doctor Profile Modal */}
      {selectedDoctor && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedDoctor(null);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div className="doc-avatar">{selectedDoctor.initials}</div>
                <div>
                  <h3 style={{ margin: 0 }}>{selectedDoctor.name}</h3>
                  <span style={{ fontSize: 12.5, color: "#5b789f" }}>
                    {selectedDoctor.qualifications}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="modal-close"
                onClick={() => setSelectedDoctor(null)}
              >
                ×
              </button>
            </div>

            <p style={{ fontSize: 13.5, color: "#365680", lineHeight: 1.55 }}>
              {selectedDoctor.bio}
            </p>

            <div className="detail-list">
              <div>
                <span>Specialty</span>
                <strong>{selectedDoctor.specialty}</strong>
              </div>
              <div>
                <span>Experience</span>
                <strong>{selectedDoctor.experience}</strong>
              </div>
              <div>
                <span>Room</span>
                <strong>{selectedDoctor.room}</strong>
              </div>
              <div>
                <span>Schedule</span>
                <strong>{selectedDoctor.schedule}</strong>
              </div>
              <div>
                <span>Consultation Fee</span>
                <strong>{selectedDoctor.fee}</strong>
              </div>
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn-outline"
                onClick={() => setSelectedDoctor(null)}
              >
                Close
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  const id = selectedDoctor.id;
                  setSelectedDoctor(null);
                  openBookModal?.(id);
                }}
              >
                Book Appointment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default FindDoctors;
