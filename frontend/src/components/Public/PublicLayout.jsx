import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import { useMediQ } from "../../context/MediQContext.jsx";
import "../../pages/Public/Public.css";

function getDashboardPath(role) {
  if (role === "doctor") return "/doctor";
  if (role === "admin") return "/admin";
  return "/dashboard";
}

function PublicLayout() {
  const { currentUser } = useMediQ();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="public-site">
      <header className="pub-navbar">
        <div className="public-container pub-nav-inner">
          <Link to="/" className="pub-brand" onClick={closeMenu}>
            <span className="pub-brand-icon">+</span>
            <span>
              Medi<span className="accent">Q</span>
            </span>
          </Link>

          <nav className={`pub-nav-links ${menuOpen ? "open" : ""}`}>
            <NavLink to="/" end className="pub-nav-link" onClick={closeMenu}>
              Home
            </NavLink>
            <NavLink to="/doctors" className="pub-nav-link" onClick={closeMenu}>
              Doctors
            </NavLink>
            <NavLink
              to="/live-queue"
              className="pub-nav-link"
              onClick={closeMenu}
            >
              Live Queue
            </NavLink>
            <NavLink to="/about" className="pub-nav-link" onClick={closeMenu}>
              About
            </NavLink>
            <NavLink to="/contact" className="pub-nav-link" onClick={closeMenu}>
              Contact
            </NavLink>

            {menuOpen && (
              <div style={{ display: "flex", gap: 10, marginTop: 8 }}>
                {currentUser ? (
                  <Link
                    to={getDashboardPath(currentUser.role)}
                    className="pub-btn-primary"
                    onClick={closeMenu}
                  >
                    Open Dashboard
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/login"
                      className="pub-btn-ghost"
                      onClick={closeMenu}
                    >
                      Login
                    </Link>
                    <Link
                      to="/signup"
                      className="pub-btn-primary"
                      onClick={closeMenu}
                    >
                      Sign Up
                    </Link>
                  </>
                )}
              </div>
            )}
          </nav>

          <div className="pub-nav-actions">
            {currentUser ? (
              <Link
                to={getDashboardPath(currentUser.role)}
                className="pub-btn-primary"
              >
                Dashboard →
              </Link>
            ) : (
              <>
                <Link to="/login" className="pub-btn-ghost">
                  Login
                </Link>
                <Link to="/signup" className="pub-btn-primary">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            className="pub-mobile-toggle"
            aria-label="Toggle Menu"
            onClick={() => setMenuOpen((prev) => !prev)}
          >
            {menuOpen ? "×" : "☰"}
          </button>
        </div>
      </header>

      <Outlet />

      <footer className="pub-footer">
        <div className="public-container">
          <div className="pub-footer-grid">
            <div>
              <Link to="/" className="pub-brand" style={{ color: "#ffffff" }}>
                <span className="pub-brand-icon">+</span>
                <span>
                  Medi<span className="accent">Q</span>
                </span>
              </Link>
              <p>
                Smart hospital appointment booking and real-time queue token
                management built to reduce waiting time for patients and
                streamline clinic operations.
              </p>
            </div>

            <div>
              <h4>Quick Links</h4>
              <ul>
                <li>
                  <Link to="/">Home</Link>
                </li>
                <li>
                  <Link to="/doctors">Find Doctors</Link>
                </li>
                <li>
                  <Link to="/live-queue">Live Queue Display</Link>
                </li>
                <li>
                  <Link to="/about">About Us</Link>
                </li>
              </ul>
            </div>

            <div>
              <h4>Portals</h4>
              <ul>
                <li>
                  <Link to="/login">Patient Login</Link>
                </li>
                <li>
                  <Link to="/signup">Create Account</Link>
                </li>
                <li>
                  <Link to="/login">Doctor Panel</Link>
                </li>
                <li>
                  <Link to="/login">Admin Center</Link>
                </li>
              </ul>
            </div>

            <div>
              <h4>Contact & Hours</h4>
              <ul>
                <li>Emergency: +92 42 111-633-471</li>
                <li>Email: support@mediq.health</li>
                <li>OPD: Mon–Sat, 9:00 AM – 7:00 PM</li>
                <li>Main Boulevard, Gulberg III, Lahore</li>
              </ul>
            </div>
          </div>

          <div className="pub-footer-bottom">
            <span>© {new Date().getFullYear()} MediQ Healthcare. All rights reserved.</span>
            <span>Smart Queue & Appointment System</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default PublicLayout;
