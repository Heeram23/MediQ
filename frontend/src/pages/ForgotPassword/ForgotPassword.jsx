import { useState } from "react";
import { Link } from "react-router-dom";
import "../Login/login.css";
import "./ForgotPassword.css";

function ForgotPassword() {
  const [step, setStep] = useState(1); // 1: Email, 2: OTP, 3: New Password, 4: Done
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSendCode = (e) => {
    e.preventDefault();
    setError("");
    if (!email.trim()) {
      setError("Please enter your registered email address.");
      return;
    }
    setStep(2);
  };

  const handleVerifyOtp = (e) => {
    e.preventDefault();
    setError("");
    if (otp.trim().length < 4) {
      setError("Please enter the 6-digit verification code (demo: 123456).");
      return;
    }
    setStep(3);
  };

  const handleResetPassword = (e) => {
    e.preventDefault();
    setError("");
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setStep(4);
  };

  return (
    <div className="login-page">
      {/* LEFT SIDE */}
      <div className="login-left">
        <div className="brand">
          <svg viewBox="0 0 100 90" className="brand-heart">
            <path
              d="M50 83 C40 72 5 47 5 27 C5 4 33 -3 50 18 C67 -3 95 4 95 27 C95 47 60 72 50 83Z"
              fill="white"
            />
            <path
              d="M10 43 H32 L40 25 L49 59 L59 34 L65 43 H90"
              fill="none"
              stroke="#0865c9"
              strokeWidth="4"
              strokeLinejoin="round"
            />
          </svg>

          <div>
            <h1>MediQ</h1>
            <p>Your Health, Our Priority</p>
          </div>
        </div>

        <div className="brand-line"></div>

        <div className="left-content">
          <h2>
            Recover Access
            <br />
            to Your <span>Account</span>
          </h2>

          <p className="intro">
            Follow three quick steps to verify your email
            <br />
            and securely reset your MediQ password.
          </p>

          <div className="features">
            <div className="feature">
              <div className="feature-icon">
                <svg viewBox="0 0 24 24">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m3 6 9 7 9-7" />
                </svg>
              </div>
              <span>Instant Email Verification</span>
            </div>

            <div className="feature">
              <div className="feature-icon">
                <svg viewBox="0 0 24 24">
                  <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <span>Protected Health Data</span>
            </div>
          </div>
        </div>
      </div>

      {/* RIGHT SIDE */}
      <div className="login-right">
        <div className="login-form-container">
          <div className="login-heading">
            <h2>
              {step === 1 && "Forgot Password?"}
              {step === 2 && "Verify Code"}
              {step === 3 && "Set New Password"}
              {step === 4 && "Password Updated"}
            </h2>
            <p>
              {step === 1 && "Enter your email to receive a reset code"}
              {step === 2 && `We sent a code to ${email}`}
              {step === 3 && "Choose a strong new password for your account"}
              {step === 4 && "You can now sign in with your new password"}
            </p>
            <div className="heading-line"></div>
          </div>

          {step < 4 && (
            <div className="forgot-steps">
              <div
                className={`forgot-step-dot ${
                  step === 1 ? "active" : "done"
                }`}
              >
                {step > 1 ? "✓" : "1"}
              </div>
              <div
                className={`forgot-step-line ${step > 1 ? "done" : ""}`}
              ></div>
              <div
                className={`forgot-step-dot ${
                  step === 2 ? "active" : step > 2 ? "done" : ""
                }`}
              >
                {step > 2 ? "✓" : "2"}
              </div>
              <div
                className={`forgot-step-line ${step > 2 ? "done" : ""}`}
              ></div>
              <div
                className={`forgot-step-dot ${step === 3 ? "active" : ""}`}
              >
                3
              </div>
            </div>
          )}

          {error && <div className="auth-error-banner">{error}</div>}

          {step === 1 && (
            <form onSubmit={handleSendCode}>
              <div className="input-box">
                <svg viewBox="0 0 24 24">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="m3 6 9 7 9-7" />
                </svg>
                <input
                  type="email"
                  placeholder="Registered Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="login-btn">
                Send Reset Code
              </button>
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleVerifyOtp}>
              <div className="forgot-hint">
                Demo mode: enter any 4–6 digit code (e.g. <strong>123456</strong>)
              </div>
              <div className="input-box">
                <svg viewBox="0 0 24 24">
                  <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z" />
                </svg>
                <input
                  type="text"
                  maxLength={6}
                  placeholder="Enter 6-digit code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
              </div>
              <button type="submit" className="login-btn">
                Verify Code
              </button>
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handleResetPassword}>
              <div className="input-box">
                <svg viewBox="0 0 24 24">
                  <rect x="4" y="10" width="16" height="12" rx="2" />
                  <path d="M8 10V6a4 4 0 0 1 8 0v4" />
                </svg>
                <input
                  type="password"
                  placeholder="New Password (min 8 characters)"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="input-box">
                <svg viewBox="0 0 24 24">
                  <rect x="4" y="10" width="16" height="12" rx="2" />
                  <path d="M8 10V6a4 4 0 0 1 8 0v4" />
                  <path d="m9 16 2 2 4-4" />
                </svg>
                <input
                  type="password"
                  placeholder="Confirm New Password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="login-btn">
                Reset Password
              </button>
            </form>
          )}

          {step === 4 && (
            <div className="auth-success-box">
              <div className="auth-success-icon">✓</div>
              <h3>All Set!</h3>
              <p>
                Your password has been updated successfully. Head back to the
                login screen to access your MediQ dashboard.
              </p>
              <Link
                to="/login"
                className="login-btn"
                style={{
                  display: "grid",
                  placeItems: "center",
                  textDecoration: "none",
                }}
              >
                Back to Login
              </Link>
            </div>
          )}

          {step < 4 && (
            <div className="bottom-signup">
              Remembered your password?
              <Link to="/login">Login →</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ForgotPassword;
