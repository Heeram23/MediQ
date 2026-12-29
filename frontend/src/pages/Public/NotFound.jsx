import { Link } from "react-router-dom";

function NotFound() {
  return (
    <div className="notfound-wrap">
      <div>
        <div className="notfound-code">404</div>
        <h2 style={{ color: "#0b2d61", margin: "0 0 8px", fontSize: 26 }}>
          Page Not Found
        </h2>
        <p
          style={{
            color: "#5b789f",
            maxWidth: 420,
            margin: "0 auto 24px",
            fontSize: 15,
          }}
        >
          The page you&apos;re looking for doesn&apos;t exist or may have been
          moved.
        </p>
        <Link to="/" className="pub-btn-primary">
          Back to Home →
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
