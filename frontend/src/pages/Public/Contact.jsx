import { useState } from "react";
import { useMediQ } from "../../context/MediQContext.jsx";
import { apiEndpoints, apiRequest } from "../../services/api.js";

function Contact() {
  const { showToast } = useMediQ();
  const [form, setForm] = useState({
    name: "",
    email: "",
    subject: "",
    message: "",
  });
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    await apiRequest(apiEndpoints.contact, {
      method: "POST",
      body: JSON.stringify(form),
    }).catch(() => {});
    setSent(true);
    setForm({ name: "", email: "", subject: "", message: "" });
    showToast("Support message received! We'll get back to you soon.");
  };

  return (
    <>
      <section className="pub-page-header">
        <div className="public-container">
          <h1>Contact &amp; Support</h1>
          <p>
            Have a question about appointments, tokens, or hospital services?
            Send us a message anytime.
          </p>
        </div>
      </section>

      <section className="pub-section">
        <div className="public-container contact-grid">
          <div className="dash-card" style={{ padding: 28 }}>
            <h3 style={{ margin: "0 0 6px", color: "#0b2d61", fontSize: 20 }}>
              Send a Message
            </h3>
            <p style={{ margin: "0 0 20px", fontSize: 13.5, color: "#5b789f" }}>
              Our support team typically responds within a few hours.
            </p>

            {sent && (
              <div
                style={{
                  background: "#e8faf2",
                  border: "1px solid #a7f3d0",
                  color: "#047857",
                  padding: "12px 14px",
                  borderRadius: 12,
                  fontSize: 13.5,
                  marginBottom: 16,
                }}
              >
                Thank you! Your message has been sent successfully.
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="booking-form-grid">
                <div className="form-field">
                  <label htmlFor="c-name">Full Name</label>
                  <input
                    id="c-name"
                    type="text"
                    required
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                  />
                </div>
                <div className="form-field">
                  <label htmlFor="c-email">Email Address</label>
                  <input
                    id="c-email"
                    type="email"
                    required
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                  />
                </div>
                <div className="form-field full">
                  <label htmlFor="c-subject">Subject</label>
                  <input
                    id="c-subject"
                    type="text"
                    required
                    placeholder="e.g. Appointment reschedule help"
                    value={form.subject}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, subject: e.target.value }))
                    }
                  />
                </div>
                <div className="form-field full">
                  <label htmlFor="c-msg">Message</label>
                  <textarea
                    id="c-msg"
                    rows={4}
                    required
                    placeholder="How can we help you?"
                    value={form.message}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, message: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div style={{ marginTop: 18 }}>
                <button type="submit" className="pub-btn-primary">
                  Send Message →
                </button>
              </div>
            </form>
          </div>

          <aside className="contact-info-card">
            <h3>Hospital Information</h3>
            <div className="contact-detail-item">
              <span>Emergency Helpline (24/7)</span>
              <strong>+92 42 111-633-471</strong>
            </div>
            <div className="contact-detail-item">
              <span>Support Email</span>
              <strong>support@mediq.health</strong>
            </div>
            <div className="contact-detail-item">
              <span>OPD Hours</span>
              <strong>Mon – Sat · 9:00 AM – 7:00 PM</strong>
            </div>
            <div className="contact-detail-item">
              <span>Location</span>
              <strong>Main Boulevard, Gulberg III, Lahore</strong>
            </div>
          </aside>
        </div>
      </section>
    </>
  );
}

export default Contact;
