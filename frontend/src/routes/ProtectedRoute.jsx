import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useMediQ } from "../context/MediQContext.jsx";

function getHomeByRole(role) {
  if (role === "doctor") return "/doctor";
  if (role === "admin") return "/admin";
  return "/dashboard";
}

function ProtectedRoute({ allowedRoles, children }) {
  const { currentUser, logout } = useMediQ();
  const location = useLocation();
  const navigate = useNavigate();

  if (!currentUser) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location.pathname,
          notice: `Please login${
            allowedRoles?.length ? ` as ${allowedRoles.join(" / ")}` : ""
          } to open ${location.pathname}.`,
        }}
      />
    );
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    const requiredLabel = allowedRoles
      .map((r) => r.charAt(0).toUpperCase() + r.slice(1))
      .join(" / ");

    return (
      <div
        style={{
          minHeight: "100vh",
          display: "grid",
          placeItems: "center",
          padding: 24,
          background: "#f2f7fc",
          fontFamily: '"Segoe UI", system-ui, sans-serif',
        }}
      >
        <div
          style={{
            maxWidth: 460,
            width: "100%",
            background: "#fff",
            border: "1px solid #d9e7f8",
            borderRadius: 20,
            padding: 32,
            textAlign: "center",
            boxShadow: "0 16px 40px rgba(7, 59, 128, 0.08)",
          }}
        >
          <div
            style={{
              width: 58,
              height: 58,
              margin: "0 auto 14px",
              borderRadius: 16,
              background: "#fff7e6",
              color: "#b45309",
              display: "grid",
              placeItems: "center",
              fontSize: 26,
              fontWeight: 800,
            }}
          >
            !
          </div>
          <h2 style={{ margin: "0 0 8px", color: "#0b2d61", fontSize: 22 }}>
            {requiredLabel} Account Required
          </h2>
          <p style={{ margin: "0 0 22px", color: "#5b789f", fontSize: 14.5, lineHeight: 1.55 }}>
            You are currently logged in as{" "}
            <strong style={{ color: "#0b2d61" }}>
              {currentUser.name} ({currentUser.role})
            </strong>
            . To open <code>{location.pathname}</code>, please switch to a{" "}
            <strong>{requiredLabel}</strong> account.
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
            <Link
              to={getHomeByRole(currentUser.role)}
              style={{
                padding: "10px 18px",
                borderRadius: 10,
                border: "1px solid #c9dfff",
                color: "#075bd5",
                textDecoration: "none",
                fontWeight: 600,
                fontSize: 13.5,
              }}
            >
              Back to My Dashboard
            </Link>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate("/login", {
                  state: {
                    notice: `Login with a ${requiredLabel} account to open ${location.pathname}.`,
                  },
                });
              }}
              style={{
                padding: "10px 18px",
                borderRadius: 10,
                border: "none",
                background: "linear-gradient(100deg, #075bd5, #12a4ef)",
                color: "#fff",
                fontWeight: 600,
                fontSize: 13.5,
                cursor: "pointer",
              }}
            >
              Switch Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}

export default ProtectedRoute;
