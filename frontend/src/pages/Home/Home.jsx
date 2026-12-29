import { Link } from "react-router-dom";
import { useMediQ } from "../../context/MediQContext.jsx";

function Home() {
  const { doctors, departments, appointments } = useMediQ();

  const liveQueueRooms = doctors.slice(0, 3).map((doc) => {
    const queue = appointments.filter(
      (a) =>
        a.doctorId === doc.id &&
        (a.status === "In Progress" ||
          a.status === "Waiting" ||
          a.status === "Confirmed")
    );
    const serving = queue.find((a) => a.status === "In Progress") || queue[0];
    return {
      doc,
      servingToken: serving ? serving.token : "—",
      waitingCount: queue.length,
    };
  });

  const onlineDoctors = doctors.filter((d) => d.status === "online").length;

  return (
    <>
      {/* HERO */}
      <section className="pub-hero">
        <div className="public-container pub-hero-grid">
          <div>
            <div className="pub-eyebrow">
              ● Live Hospital Queue &amp; Appointment Platform
            </div>
            <h1>
              Skip the Waiting Room.
              <br />
              Book Care with <span>MediQ</span>
            </h1>
            <p className="pub-hero-text">
              Book appointments with certified specialists, receive your digital
              queue token instantly, and track real-time turn updates from home
              before stepping into the clinic.
            </p>

            <div className="pub-hero-ctas">
              <Link to="/signup" className="pub-btn-white">
                Book Appointment →
              </Link>
              <Link to="/live-queue" className="pub-btn-glass">
                View Live Queue Board
              </Link>
            </div>

            <div className="pub-hero-trust">
              <span>
                <strong>{onlineDoctors}</strong> Doctors Online Now
              </span>
              <span>
                <strong>~6 min</strong> Avg. Consultation Time
              </span>
              <span>
                <strong>24/7</strong> Digital Token Access
              </span>
            </div>
          </div>

          {/* LIVE PREVIEW CARD */}
          <div className="hero-live-card">
            <div className="hero-live-top">
              <h3>Live Clinic Queue</h3>
              <span className="live-badge">Live</span>
            </div>

            {liveQueueRooms.map(({ doc, servingToken, waitingCount }) => (
              <div key={doc.id} className="hero-queue-item">
                <div>
                  <strong>{doc.name}</strong>
                  <span>
                    {doc.specialty} · {doc.room} ({waitingCount} in queue)
                  </span>
                </div>
                <div className="hero-token-pill">{servingToken}</div>
              </div>
            ))}

            <Link
              to="/live-queue"
              className="pub-btn-primary"
              style={{ width: "100%" }}
            >
              Open Full Queue Display →
            </Link>
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="pub-stats-strip">
        <div className="public-container">
          <div className="pub-stats-grid">
            <div className="pub-stat-item">
              <strong>{doctors.length}+</strong>
              <span>Expert Specialists</span>
            </div>
            <div className="pub-stat-item">
              <strong>{departments.length}</strong>
              <span>Medical Departments</span>
            </div>
            <div className="pub-stat-item">
              <strong>45%</strong>
              <span>Less Waiting Time</span>
            </div>
            <div className="pub-stat-item">
              <strong>4.9★</strong>
              <span>Patient Satisfaction</span>
            </div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="pub-section">
        <div className="public-container">
          <div className="pub-section-head">
            <span className="pub-section-tag">How It Works</span>
            <h2>Three Simple Steps to Better Care</h2>
            <p>
              Designed for patients, doctors, and hospital admins so everyone
              stays synced in real time.
            </p>
          </div>

          <div className="pub-3-grid">
            <div className="pub-step-card">
              <div className="pub-step-num">1</div>
              <h3>Choose Doctor &amp; Slot</h3>
              <p>
                Browse specialties, compare consultation fees and availability,
                and pick a time slot that fits your day.
              </p>
            </div>
            <div className="pub-step-card">
              <div className="pub-step-num">2</div>
              <h3>Get Your Live Token</h3>
              <p>
                Receive an instant digital queue token like #A-14 and see how
                many patients are ahead of you.
              </p>
            </div>
            <div className="pub-step-card">
              <div className="pub-step-num">3</div>
              <h3>Consult Right on Time</h3>
              <p>
                Arrive right when your token is about to be called, then view
                prescriptions and visit notes in your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* DEPARTMENTS */}
      <section className="pub-section white">
        <div className="public-container">
          <div className="pub-section-head">
            <span className="pub-section-tag">Our Departments</span>
            <h2>Specialized Care Under One Roof</h2>
            <p>
              Every department runs a digital queue directly connected to our
              doctor panels and reception display.
            </p>
          </div>

          <div className="pub-3-grid">
            {departments.map((dept) => (
              <div key={dept.id} className="pub-dept-card">
                <h3>{dept.name}</h3>
                <p>
                  {dept.floor} · Rooms {dept.roomRange}
                </p>
                <div style={{ marginTop: 14 }}>
                  <Link
                    to="/doctors"
                    style={{
                      color: "#075bd5",
                      fontSize: 13.5,
                      fontWeight: 600,
                      textDecoration: "none",
                    }}
                  >
                    Browse doctors →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TOP DOCTORS */}
      <section className="pub-section">
        <div className="public-container">
          <div className="pub-section-head">
            <span className="pub-section-tag">Medical Team</span>
            <h2>Meet Our Top Specialists</h2>
            <p>
              Qualified, compassionate doctors ready to help you with modern
              diagnostic and treatment care.
            </p>
          </div>

          <div className="pub-3-grid">
            {doctors.slice(0, 3).map((doc) => (
              <div key={doc.id} className="pub-doc-card">
                <div className="pub-doc-top">
                  <div className="pub-doc-avatar">{doc.initials}</div>
                  <div>
                    <h3>{doc.name}</h3>
                    <span style={{ fontSize: 13, color: "#5b789f" }}>
                      {doc.specialty} · {doc.experience}
                    </span>
                  </div>
                </div>
                <p style={{ fontSize: 13.5, color: "#4b698e", margin: 0, lineHeight: 1.55 }}>
                  {doc.bio}
                </p>
                <div className="pub-doc-meta">
                  <span>
                    Rating: <strong>★ {doc.rating}</strong>
                  </span>
                  <span>
                    Fee: <strong>{doc.fee}</strong>
                  </span>
                </div>
                <Link
                  to="/login"
                  className="pub-btn-primary"
                  style={{ width: "100%" }}
                >
                  Book Consultation
                </Link>
              </div>
            ))}
          </div>

          <div style={{ textAlign: "center", marginTop: 30 }}>
            <Link to="/doctors" className="pub-btn-ghost">
              View All {doctors.length} Doctors →
            </Link>
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="pub-section white">
        <div className="public-container">
          <div className="pub-section-head">
            <span className="pub-section-tag">Patient Stories</span>
            <h2>Trusted by Patients &amp; Families</h2>
          </div>

          <div className="pub-3-grid">
            <div className="pub-testimonial-card">
              <p>
                &ldquo;Checking my live token from home saved me over an hour at
                the cardiology OPD. I reached Room 204 just five minutes before
                my turn.&rdquo;
              </p>
              <strong>Ayesha Khan</strong>
              <span>Cardiology Patient</span>
            </div>
            <div className="pub-testimonial-card">
              <p>
                &ldquo;Managing my daily patient queue is effortless now. One
                click calls the next token and keeps every patient informed in
                real time.&rdquo;
              </p>
              <strong>Dr. Ahmed Raza</strong>
              <span>Senior Cardiologist</span>
            </div>
            <div className="pub-testimonial-card">
              <p>
                &ldquo;Booking appointments for my kids and reviewing doctor
                notes afterwards in one dashboard has made healthcare stress
                free.&rdquo;
              </p>
              <strong>Hamza Siddiqui</strong>
              <span>MediQ Patient</span>
            </div>
          </div>
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="pub-section">
        <div className="public-container">
          <div className="pub-cta-banner">
            <div>
              <h2>Ready to Experience Smarter Healthcare?</h2>
              <p>
                Create your free MediQ account to book appointments, track live
                tokens, and access visit notes anytime.
              </p>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
              <Link to="/signup" className="pub-btn-white">
                Create Free Account
              </Link>
              <Link to="/contact" className="pub-btn-glass">
                Contact Support
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default Home;
