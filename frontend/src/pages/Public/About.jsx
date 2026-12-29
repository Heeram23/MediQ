import { Link } from "react-router-dom";

function About() {
  return (
    <>
      <section className="pub-page-header">
        <div className="public-container">
          <h1>About MediQ</h1>
          <p>
            A smart hospital queue and appointment management platform built to
            make healthcare faster, transparent, and stress-free.
          </p>
        </div>
      </section>

      <section className="pub-section">
        <div className="public-container">
          <div className="pub-3-grid">
            <div className="pub-step-card">
              <div className="pub-step-num">M</div>
              <h3>Our Mission</h3>
              <p>
                Eliminate crowded waiting rooms by connecting patients, doctors,
                and administrators through a single real-time digital token
                system.
              </p>
            </div>
            <div className="pub-step-card">
              <div className="pub-step-num">V</div>
              <h3>Our Vision</h3>
              <p>
                Deliver predictable, accessible outpatient care where every
                patient knows their exact turn and wait time before arriving.
              </p>
            </div>
            <div className="pub-step-card">
              <div className="pub-step-num">S</div>
              <h3>Core System</h3>
              <p>
                Three unified portals — Patient Dashboard, Doctor Queue Control
                Panel, and Admin Management Center — working together live.
              </p>
            </div>
          </div>

          <div style={{ marginTop: 42, textAlign: "center" }}>
            <Link to="/login" className="pub-btn-primary">
              Explore MediQ Portals →
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}

export default About;
