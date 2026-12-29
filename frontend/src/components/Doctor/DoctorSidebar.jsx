import { NavLink, Link, useNavigate } from "react-router-dom";
import { useMediQ } from "../../context/MediQContext.jsx";
import "../Dashboard/DashboardSidebar.css";

function DoctorSidebar() {
  const navigate = useNavigate();
  const { logout } = useMediQ();

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate("/login");
  };

  const menuItems = [
    { icon: "⌂", name: "Doctor Overview", path: "/doctor" },
    { icon: "◷", name: "Live Queue", path: "/doctor/queue" },
    { icon: "▤", name: "Patient Records", path: "/doctor/patients" },
    { icon: "◎", name: "My Schedule", path: "/doctor/schedule" },
  ];

  return (
    <aside className="patient-sidebar">
      <Link to="/doctor" className="patient-logo">
        <span className="patient-logo-icon">+</span>
        Medi<span>Q</span>
      </Link>

      <p className="sidebar-title">DOCTOR PANEL</p>

      <nav className="patient-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/doctor"}
            className={({ isActive }) =>
              `patient-nav-link ${isActive ? "active" : ""}`
            }
          >
            <span className="patient-nav-icon">{item.icon}</span>
            {item.name}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-support">
        <div className="support-icon">Q</div>
        <h4>Live Token Sync</h4>
        <p>Calling the next token updates every patient screen instantly.</p>
      </div>

      <Link to="/login" className="patient-logout" onClick={handleLogout}>
        <span>⇥</span> Logout
      </Link>
    </aside>
  );
}

export default DoctorSidebar;
