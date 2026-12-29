import { useState } from "react";
import { getInitials, useMediQ } from "../../context/MediQContext.jsx";

function MyProfile() {
  const { currentUser, updateProfile, showToast } = useMediQ();

  const [form, setForm] = useState({
    name: currentUser?.name || "Ayesha Khan",
    email: currentUser?.email || "patient@mediq.com",
    phone: currentUser?.phone || "+92 300 1234567",
    city: currentUser?.city || "Lahore",
    age: currentUser?.age || "26",
    bloodGroup: currentUser?.bloodGroup || "O+",
  });

  const [passwords, setPasswords] = useState({
    current: "",
    next: "",
    confirm: "",
  });
  const [pwError, setPwError] = useState("");

  const handleSaveProfile = (e) => {
    e.preventDefault();
    updateProfile(form);
  };

  const handlePasswordChange = (e) => {
    e.preventDefault();
    setPwError("");
    if (passwords.next.length < 8) {
      setPwError("New password must be at least 8 characters.");
      return;
    }
    if (passwords.next !== passwords.confirm) {
      setPwError("New passwords do not match.");
      return;
    }
    setPasswords({ current: "", next: "", confirm: "" });
    showToast("Password updated successfully.");
  };

  return (
    <div className="dash-col">
      <section className="dash-card">
        <div className="profile-header-card">
          <div className="profile-avatar-lg">{getInitials(form.name)}</div>
          <div>
            <h2>{form.name}</h2>
            <p>
              Patient ID: {currentUser?.patientId || "MQ-20481"} · {form.city} ·
              Blood Group {form.bloodGroup}
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveProfile}>
          <div className="booking-form-grid">
            <div className="form-field">
              <label htmlFor="prof-name">Full Name</label>
              <input
                id="prof-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="prof-email">Email Address</label>
              <input
                id="prof-email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((p) => ({ ...p, email: e.target.value }))
                }
              />
            </div>
            <div className="form-field">
              <label htmlFor="prof-phone">Phone Number</label>
              <input
                id="prof-phone"
                type="tel"
                value={form.phone}
                onChange={(e) =>
                  setForm((p) => ({ ...p, phone: e.target.value }))
                }
              />
            </div>
            <div className="form-field">
              <label htmlFor="prof-city">City</label>
              <input
                id="prof-city"
                type="text"
                value={form.city}
                onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="prof-age">Age</label>
              <input
                id="prof-age"
                type="number"
                min="1"
                max="120"
                value={form.age}
                onChange={(e) => setForm((p) => ({ ...p, age: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label htmlFor="prof-blood">Blood Group</label>
              <select
                id="prof-blood"
                value={form.bloodGroup}
                onChange={(e) =>
                  setForm((p) => ({ ...p, bloodGroup: e.target.value }))
                }
              >
                {["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((bg) => (
                  <option key={bg} value={bg}>
                    {bg}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="modal-footer">
            <button type="submit" className="btn-primary">
              Save Profile Changes
            </button>
          </div>
        </form>
      </section>

      <section className="dash-card">
        <div className="card-header">
          <div>
            <h3>Change Password</h3>
            <p className="card-subtitle">Keep your MediQ account secure</p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange}>
          {pwError && (
            <div
              style={{
                background: "#fff1f2",
                border: "1px solid #fecdd3",
                color: "#be123c",
                padding: "10px 14px",
                borderRadius: 10,
                fontSize: 13,
                marginBottom: 14,
              }}
            >
              {pwError}
            </div>
          )}
          <div className="booking-form-grid">
            <div className="form-field full">
              <label htmlFor="pw-current">Current Password</label>
              <input
                id="pw-current"
                type="password"
                required
                value={passwords.current}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, current: e.target.value }))
                }
              />
            </div>
            <div className="form-field">
              <label htmlFor="pw-next">New Password</label>
              <input
                id="pw-next"
                type="password"
                required
                value={passwords.next}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, next: e.target.value }))
                }
              />
            </div>
            <div className="form-field">
              <label htmlFor="pw-confirm">Confirm New Password</label>
              <input
                id="pw-confirm"
                type="password"
                required
                value={passwords.confirm}
                onChange={(e) =>
                  setPasswords((p) => ({ ...p, confirm: e.target.value }))
                }
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="submit" className="btn-primary">
              Update Password
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export default MyProfile;
