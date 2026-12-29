import { useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import AdminSidebar from "../../components/admin/AdminSidebar.jsx";
import { useMediQ } from "../../context/MediQContext.jsx";
import "../Dashboard/Dashboard.css";
import "../Doctor/Doctor.css";
import "./Admin.css";

function getAdminSection(pathname) {
  if (pathname.startsWith("/admin/doctors")) return "doctors";
  if (pathname.startsWith("/admin/departments")) return "departments";
  if (pathname.startsWith("/admin/appointments")) return "appointments";
  if (pathname.startsWith("/admin/users")) return "users";
  return "overview";
}

function AdminDashboard() {
  const { pathname } = useLocation();
  const section = getAdminSection(pathname);

  const {
    doctors,
    departments,
    appointments,
    users,
    addDoctor,
    deleteDoctor,
    toggleDoctorStatus,
    addDepartment,
    deleteDepartment,
    toggleUserStatus,
  } = useMediQ();

  const [showAddDoctor, setShowAddDoctor] = useState(false);
  const [doctorForm, setDoctorForm] = useState({
    name: "",
    email: "",
    specialty: departments[0]?.name || "Cardiology",
    room: "",
    experience: "",
    fee: "Rs. 1,500",
  });

  const [deptForm, setDeptForm] = useState({
    name: "",
    floor: "",
    roomRange: "",
  });

  const [roleFilter, setRoleFilter] = useState("all");

  const activeTokens = appointments.filter(
    (a) =>
      a.status === "In Progress" ||
      a.status === "Waiting" ||
      a.status === "Confirmed"
  ).length;
  const totalPatients = users.filter((u) => u.role === "patient").length;

  const deptStats = useMemo(() => {
    const maxCount = Math.max(
      1,
      ...departments.map(
        (dept) => appointments.filter((a) => a.specialty === dept.name).length
      )
    );
    return departments.map((dept) => {
      const apptCount = appointments.filter(
        (a) => a.specialty === dept.name
      ).length;
      const docCount = doctors.filter((d) => d.specialty === dept.name).length;
      return {
        ...dept,
        apptCount,
        docCount,
        widthPct: Math.max(12, Math.round((apptCount / maxCount) * 100)),
      };
    });
  }, [departments, appointments, doctors]);

  const filteredUsers = users.filter(
    (u) => roleFilter === "all" || u.role === roleFilter
  );

  const handleAddDoctor = (e) => {
    e.preventDefault();
    if (!doctorForm.name.trim()) return;
    addDoctor(doctorForm);
    setDoctorForm({
      name: "",
      email: "",
      specialty: departments[0]?.name || "Cardiology",
      room: "",
      experience: "",
      fee: "Rs. 1,500",
    });
    setShowAddDoctor(false);
  };

  const handleAddDepartment = (e) => {
    e.preventDefault();
    if (!deptForm.name.trim()) return;
    addDepartment(deptForm);
    setDeptForm({ name: "", floor: "", roomRange: "" });
  };

  const badgeClass = (status) =>
    `status-badge status-${status.toLowerCase().replace(/\s+/g, "-")}`;

  return (
    <div className="dashboard-layout">
      <AdminSidebar />

      <main className="dashboard-main">
        <header className="dash-header">
          <div className="dash-greeting">
            <h1>
              {section === "overview" && "Admin Control Center"}
              {section === "doctors" && "Manage Doctors"}
              {section === "departments" && "Manage Departments"}
              {section === "appointments" && "All Appointments & Live Queue"}
              {section === "users" && "User Management"}
            </h1>
            <p>Hospital-wide operations, staff, and live queue monitoring</p>
          </div>

          <div className="dash-header-actions">
            {(section === "overview" || section === "doctors") && (
              <button
                type="button"
                className="btn-primary"
                onClick={() => setShowAddDoctor(true)}
              >
                + Add Doctor
              </button>
            )}
            <div className="dash-user-chip">
              <div className="dash-avatar">AD</div>
              <div className="dash-user-info">
                <span className="dash-user-name">Admin MediQ</span>
                <span className="dash-user-role">Administrator</span>
              </div>
            </div>
          </div>
        </header>

        {/* ===================== OVERVIEW ===================== */}
        {section === "overview" && (
          <>
            <section className="stats-grid">
              <div className="stat-card">
                <div>
                  <p className="stat-label">Registered Patients</p>
                  <p className="stat-value">{totalPatients}</p>
                  <p className="stat-sub">Active accounts</p>
                </div>
                <div className="stat-icon blue">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="7" r="4" />
                    <path d="M5 21v-2a7 7 0 0 1 14 0v2" />
                  </svg>
                </div>
              </div>
              <div className="stat-card">
                <div>
                  <p className="stat-label">Total Doctors</p>
                  <p className="stat-value">{doctors.length}</p>
                  <p className="stat-sub">
                    {doctors.filter((d) => d.status === "online").length} online
                    now
                  </p>
                </div>
                <div className="stat-icon teal">
                  <svg viewBox="0 0 24 24">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                </div>
              </div>
              <div className="stat-card">
                <div>
                  <p className="stat-label">Active Queue Tokens</p>
                  <p className="stat-value">{activeTokens}</p>
                  <p className="stat-sub">Across all rooms</p>
                </div>
                <div className="stat-icon indigo">
                  <svg viewBox="0 0 24 24">
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                </div>
              </div>
              <div className="stat-card">
                <div>
                  <p className="stat-label">Departments</p>
                  <p className="stat-value">{departments.length}</p>
                  <p className="stat-sub">Operational units</p>
                </div>
                <div className="stat-icon green">
                  <svg viewBox="0 0 24 24">
                    <rect x="3" y="4" width="18" height="16" rx="2" />
                    <path d="M3 10h18" />
                  </svg>
                </div>
              </div>
            </section>

            <section className="dash-grid">
              <div className="dash-card">
                <div className="card-header">
                  <div>
                    <h3>Department Load</h3>
                    <p className="card-subtitle">
                      Appointments distributed by specialty
                    </p>
                  </div>
                </div>
                <div className="dept-bars">
                  {deptStats.map((d) => (
                    <div key={d.id} className="dept-bar-row">
                      <div className="dept-bar-label">
                        <strong>{d.name}</strong>
                        <span>
                          {d.apptCount} appts · {d.docCount} doctor(s)
                        </span>
                      </div>
                      <div className="dept-bar-track">
                        <div
                          className="dept-bar-fill"
                          style={{ width: `${d.widthPct}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="dash-card">
                <div className="card-header">
                  <h3>Recent Live Tokens</h3>
                </div>
                <div className="appt-list">
                  {appointments.slice(0, 5).map((a) => (
                    <div key={a.id} className="appt-item">
                      <div>
                        <strong style={{ color: "#0b2d61", fontSize: 13.5 }}>
                          {a.patientName || "Patient"} → {a.doctorName}
                        </strong>
                        <div style={{ fontSize: 12, color: "#6b88ad" }}>
                          {a.specialty} · {a.time}
                        </div>
                      </div>
                      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                        <span className="token-chip">{a.token}</span>
                        <span className={badgeClass(a.status)}>{a.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </>
        )}

        {/* ===================== DOCTORS ===================== */}
        {section === "doctors" && (
          <section className="dash-card">
            <div className="card-header">
              <div>
                <h3>Doctors Directory ({doctors.length})</h3>
                <p className="card-subtitle">
                  Add, update availability, or remove doctors
                </p>
              </div>
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Doctor</th>
                    <th>Specialty</th>
                    <th>Room</th>
                    <th>Fee</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {doctors.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <div className="doc-avatar" style={{ width: 36, height: 36, fontSize: 12.5 }}>
                            {doc.initials}
                          </div>
                          <div>
                            <strong style={{ color: "#0b2d61" }}>
                              {doc.name}
                            </strong>
                            <div style={{ fontSize: 11.5, color: "#6b88ad" }}>
                              {doc.experience}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td>{doc.specialty}</td>
                      <td>{doc.room}</td>
                      <td>{doc.fee}</td>
                      <td>
                        <span className={`doctor-status ${doc.status}`}>
                          <span className="doctor-status-dot" />
                          {doc.status === "online" ? "Available" : "Busy"}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            type="button"
                            className="btn-outline"
                            onClick={() => toggleDoctorStatus(doc.id)}
                          >
                            Toggle
                          </button>
                          <button
                            type="button"
                            className="btn-danger-soft"
                            onClick={() => deleteDoctor(doc.id)}
                          >
                            Remove
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ===================== DEPARTMENTS ===================== */}
        {section === "departments" && (
          <div className="dash-col">
            <section className="dash-card">
              <div className="card-header">
                <h3>Add Department</h3>
              </div>
              <form onSubmit={handleAddDepartment}>
                <div className="booking-form-grid">
                  <div className="form-field">
                    <label htmlFor="dept-name">Department Name</label>
                    <input
                      id="dept-name"
                      type="text"
                      required
                      placeholder="e.g. ENT"
                      value={deptForm.name}
                      onChange={(e) =>
                        setDeptForm((p) => ({ ...p, name: e.target.value }))
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="dept-floor">Floor</label>
                    <input
                      id="dept-floor"
                      type="text"
                      placeholder="e.g. 3rd Floor"
                      value={deptForm.floor}
                      onChange={(e) =>
                        setDeptForm((p) => ({ ...p, floor: e.target.value }))
                      }
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="dept-rooms">Room Range</label>
                    <input
                      id="dept-rooms"
                      type="text"
                      placeholder="e.g. 320–330"
                      value={deptForm.roomRange}
                      onChange={(e) =>
                        setDeptForm((p) => ({ ...p, roomRange: e.target.value }))
                      }
                    />
                  </div>
                  <div
                    className="form-field"
                    style={{ justifyContent: "flex-end" }}
                  >
                    <button type="submit" className="btn-primary">
                      + Add Department
                    </button>
                  </div>
                </div>
              </form>
            </section>

            <section className="dash-card">
              <div className="card-header">
                <h3>Active Departments ({departments.length})</h3>
              </div>
              <div className="dept-grid">
                {deptStats.map((d) => (
                  <div key={d.id} className="dept-card">
                    <h4>{d.name}</h4>
                    <p>
                      {d.floor} · Rooms {d.roomRange}
                    </p>
                    <p>
                      <strong>{d.docCount}</strong> doctor(s) ·{" "}
                      <strong>{d.apptCount}</strong> appt(s)
                    </p>
                    <button
                      type="button"
                      className="btn-danger-soft"
                      style={{ alignSelf: "flex-start", marginTop: 4 }}
                      onClick={() => deleteDepartment(d.id)}
                    >
                      Delete
                    </button>
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}

        {/* ===================== APPOINTMENTS ===================== */}
        {section === "appointments" && (
          <section className="dash-card">
            <div className="card-header">
              <h3>All Hospital Appointments ({appointments.length})</h3>
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Token</th>
                    <th>Patient</th>
                    <th>Doctor</th>
                    <th>Department</th>
                    <th>Schedule</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {appointments.map((a) => (
                    <tr key={a.id}>
                      <td>
                        <span className="token-chip">{a.token}</span>
                      </td>
                      <td>{a.patientName || "Patient"}</td>
                      <td>{a.doctorName}</td>
                      <td>{a.specialty}</td>
                      <td>
                        {a.date} · {a.time}
                      </td>
                      <td>
                        <span className={badgeClass(a.status)}>{a.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* ===================== USERS ===================== */}
        {section === "users" && (
          <section className="dash-card">
            <div className="card-header">
              <div>
                <h3>Users Directory ({filteredUsers.length})</h3>
                <p className="card-subtitle">
                  Activate or deactivate platform accounts
                </p>
              </div>
              <div className="filter-tabs">
                {["all", "patient", "doctor", "admin"].map((role) => (
                  <button
                    key={role}
                    type="button"
                    className={`filter-tab ${roleFilter === role ? "active" : ""}`}
                    onClick={() => setRoleFilter(role)}
                  >
                    {role.charAt(0).toUpperCase() + role.slice(1)}
                  </button>
                ))}
              </div>
            </div>
            <div className="data-table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Role</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <strong style={{ color: "#0b2d61" }}>{u.name}</strong>
                      </td>
                      <td>{u.email}</td>
                      <td style={{ textTransform: "capitalize" }}>{u.role}</td>
                      <td>
                        <span
                          className={`status-badge ${
                            u.status === "active"
                              ? "status-confirmed"
                              : "status-cancelled"
                          }`}
                        >
                          {u.status}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn-outline"
                          onClick={() => toggleUserStatus(u.id)}
                        >
                          {u.status === "active" ? "Deactivate" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>

      {/* Add Doctor Modal */}
      {showAddDoctor && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowAddDoctor(false);
          }}
        >
          <div className="modal-box">
            <div className="modal-header">
              <h3>Add New Doctor</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setShowAddDoctor(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={handleAddDoctor}>
              <div className="booking-form-grid">
                <div className="form-field">
                  <label htmlFor="add-doc-name">Full Name</label>
                  <input
                    id="add-doc-name"
                    type="text"
                    required
                    placeholder="Dr. Kamran Ali"
                    value={doctorForm.name}
                    onChange={(e) =>
                      setDoctorForm((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="add-doc-email">Email</label>
                  <input
                    id="add-doc-email"
                    type="email"
                    required
                    placeholder="kamran@mediq.com"
                    value={doctorForm.email}
                    onChange={(e) =>
                      setDoctorForm((p) => ({ ...p, email: e.target.value }))
                    }
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="add-doc-spec">Department</label>
                  <select
                    id="add-doc-spec"
                    value={doctorForm.specialty}
                    onChange={(e) =>
                      setDoctorForm((p) => ({ ...p, specialty: e.target.value }))
                    }
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-field">
                  <label htmlFor="add-doc-room">Room</label>
                  <input
                    id="add-doc-room"
                    type="text"
                    placeholder="Room 205"
                    value={doctorForm.room}
                    onChange={(e) =>
                      setDoctorForm((p) => ({ ...p, room: e.target.value }))
                    }
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="add-doc-exp">Experience</label>
                  <input
                    id="add-doc-exp"
                    type="text"
                    placeholder="7 yrs"
                    value={doctorForm.experience}
                    onChange={(e) =>
                      setDoctorForm((p) => ({
                        ...p,
                        experience: e.target.value,
                      }))
                    }
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="add-doc-fee">Consultation Fee</label>
                  <input
                    id="add-doc-fee"
                    type="text"
                    placeholder="Rs. 1,500"
                    value={doctorForm.fee}
                    onChange={(e) =>
                      setDoctorForm((p) => ({ ...p, fee: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => setShowAddDoctor(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Add Doctor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
