import { NavLink, Link, useNavigate } from "react-router-dom";
import { useMediQ } from "../../context/MediQContext.jsx";
import "../Dashboard/DashboardSidebar.css";

function AdminSidebar() {
  const navigate = useNavigate();
  const { logout } = useMediQ();

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    navigate("/login");
  };

  const menuItems = [
    { icon: "⌂", name: "Overview", path: "/admin" },
    { icon: "✚", name: "Manage Doctors", path: "/admin/doctors" },
    { icon: "▤", name: "Departments", path: "/admin/departments" },
    { icon: "◷", name: "Appointments", path: "/admin/appointments" },
    { icon: "◎", name: "Manage Users", path: "/admin/users" },
  ];

  return (
    <aside className="patient-sidebar">
      <Link to="/admin" className="patient-logo">
        <span className="patient-logo-icon">+</span>
        Medi<span>Q</span>
      </Link>

      <p className="sidebar-title">ADMIN PANEL</p>

      <nav className="patient-nav">
        {menuItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === "/admin"}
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
        <div className="support-icon">A</div>
        <h4>System Control</h4>
        <p>Manage doctors, departments, live queues, and registered users.</p>
      </div>

      <Link to="/login" className="patient-logout" onClick={handleLogout}>
        <span>⇥</span> Logout
      </Link>
    </aside>
  );
}

export default AdminSidebar;
