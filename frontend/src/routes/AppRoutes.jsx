import { BrowserRouter, Routes, Route } from "react-router-dom";
import { MediQProvider } from "../context/MediQContext.jsx";
import ProtectedRoute from "./ProtectedRoute.jsx";

import PublicLayout from "../components/Public/PublicLayout.jsx";
import Home from "../pages/Home/Home.jsx";
import PublicDoctors from "../pages/Public/PublicDoctors.jsx";
import LiveQueueBoard from "../pages/Public/LiveQueueBoard.jsx";
import About from "../pages/Public/About.jsx";
import Contact from "../pages/Public/Contact.jsx";
import NotFound from "../pages/Public/NotFound.jsx";

import Login from "../pages/Login/login.jsx";
import Signup from "../pages/Signup/Signup.jsx";
import ForgotPassword from "../pages/ForgotPassword/ForgotPassword.jsx";

import PatientLayout from "../components/Dashboard/PatientLayout.jsx";
import Dashboard from "../pages/Dashboard/Dashboard.jsx";
import BookAppointment from "../pages/BookAppointment/BookAppointment.jsx";
import MyAppointments from "../pages/MyAppointments/MyAppointments.jsx";
import MyToken from "../pages/MyToken/MyToken.jsx";
import FindDoctors from "../pages/FindDoctors/FindDoctors.jsx";
import MyProfile from "../pages/MyProfile/MyProfile.jsx";

import DoctorDashboard from "../pages/Doctor/DoctorDashboard.jsx";
import AdminDashboard from "../pages/Admin/AdminDashboard.jsx";

function Approutes() {
  return (
    <MediQProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Website Routes */}
          <Route element={<PublicLayout />}>
            <Route path="/" element={<Home />} />
            <Route path="/doctors" element={<PublicDoctors />} />
            <Route path="/live-queue" element={<LiveQueueBoard />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* Auth Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Patient Portal Routes */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={["patient"]}>
                <PatientLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Dashboard />} />
            <Route path="book-appointment" element={<BookAppointment />} />
            <Route path="appointments" element={<MyAppointments />} />
            <Route path="token" element={<MyToken />} />
            <Route path="doctors" element={<FindDoctors />} />
            <Route path="profile" element={<MyProfile />} />
          </Route>

          {/* Doctor Portal Routes */}
          <Route
            path="/doctor/*"
            element={
              <ProtectedRoute allowedRoles={["doctor"]}>
                <DoctorDashboard />
              </ProtectedRoute>
            }
          />

          {/* Admin Portal Routes */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
        </Routes>
      </BrowserRouter>
    </MediQProvider>
  );
}

export default Approutes;
