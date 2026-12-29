import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMediQ } from "../../context/MediQContext.jsx";
import { TIME_SLOTS } from "../../services/mockData.js";

function BookAppointment() {
  const navigate = useNavigate();
  const { doctors, departments, bookAppointment } = useMediQ();

  const [department, setDepartment] = useState("All");
  const [doctorId, setDoctorId] = useState(doctors[0]?.id || 1);
  const [date, setDate] = useState("2026-12-30");
  const [slot, setSlot] = useState("2:30 PM");
  const [reason, setReason] = useState("");

  const filteredDoctors = useMemo(() => {
    if (department === "All") return doctors;
    return doctors.filter((d) => d.specialty === department);
  }, [doctors, department]);

  const selectedDoctor =
    doctors.find((d) => d.id === Number(doctorId)) || filteredDoctors[0];

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedDoctor) return;
    bookAppointment({
      doctorId: selectedDoctor.id,
      date,
      slot,
      reason,
    });
    navigate("/dashboard/appointments");
  };

  return (
    <div className="booking-layout">
      <section className="dash-card">
        <div className="card-header">
          <div>
            <h3>Schedule a New Visit</h3>
            <p className="card-subtitle">
              Choose department, doctor, date, and preferred time slot
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="booking-form-grid">
            <div className="form-field">
              <label htmlFor="dept-select">Department</label>
              <select
                id="dept-select"
                value={department}
                onChange={(e) => {
                  const nextDept = e.target.value;
                  setDepartment(nextDept);
                  const match = doctors.find(
                    (d) => nextDept === "All" || d.specialty === nextDept
                  );
                  if (match) setDoctorId(match.id);
                }}
              >
                <option value="All">All Departments</option>
                {departments.map((dept) => (
                  <option key={dept.id} value={dept.name}>
                    {dept.name} ({dept.floor})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field">
              <label htmlFor="doc-select">Select Doctor</label>
              <select
                id="doc-select"
                value={selectedDoctor?.id || ""}
                onChange={(e) => setDoctorId(Number(e.target.value))}
              >
                {filteredDoctors.map((doc) => (
                  <option key={doc.id} value={doc.id}>
                    {doc.name} — {doc.specialty}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-field full">
              <label htmlFor="visit-date">Preferred Date</label>
              <input
                id="visit-date"
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            <div className="form-field full">
              <label>Available Time Slots</label>
              <div className="slots-grid">
                {TIME_SLOTS.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className={`slot-btn ${slot === item ? "selected" : ""}`}
                    onClick={() => setSlot(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <div className="form-field full">
              <label htmlFor="visit-reason">Reason for Visit / Symptoms</label>
              <textarea
                id="visit-reason"
                rows={3}
                placeholder="Briefly describe your symptoms or checkup purpose..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn-outline"
              onClick={() => navigate("/dashboard")}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary">
              Confirm Appointment & Get Token
            </button>
          </div>
        </form>
      </section>

      <aside className="summary-card">
        <h3>Booking Summary</h3>
        <div className="summary-row">
          <span>Doctor</span>
          <strong>{selectedDoctor?.name || "—"}</strong>
        </div>
        <div className="summary-row">
          <span>Department</span>
          <strong>{selectedDoctor?.specialty || "—"}</strong>
        </div>
        <div className="summary-row">
          <span>Room</span>
          <strong>{selectedDoctor?.room || "—"}</strong>
        </div>
        <div className="summary-row">
          <span>Date</span>
          <strong>{date}</strong>
        </div>
        <div className="summary-row">
          <span>Time Slot</span>
          <strong>{slot}</strong>
        </div>
        <div className="summary-row">
          <span>Consultation Fee</span>
          <strong>{selectedDoctor?.fee || "—"}</strong>
        </div>
        <p
          style={{
            fontSize: 12.5,
            color: "#cce3ff",
            marginTop: 16,
            lineHeight: 1.5,
          }}
        >
          Your live queue token will be assigned instantly upon confirmation and
          synced with the doctor&apos;s panel.
        </p>
      </aside>
    </div>
  );
}

export default BookAppointment;
