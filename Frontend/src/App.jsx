import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import "./App.css";
import "./tutor-detail.css";

import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Tutors from "./pages/Tutors";
import CreateTutor from "./pages/CreateTutor";
import CompleteProfile from "./pages/CompleteProfile";
import AdminDashboard from "./pages/AdminDashboard";
import TutorDetail from "./pages/TutorDetail";
import TutorDashboard from "./pages/TutorDashboard";
import StudentProfile from "./pages/StudentProfile";
import StudentDashboard from "./pages/StudentDashboard";
import CreateBooking from "./pages/CreateBooking";
import Payment from "./pages/Payment";
import Booking from "./pages/Booking";
import BookingSuccess from "./pages/BookingSuccess";


function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/tutors" element={<Tutors />} />
        <Route path="/create-tutor" element={<CreateTutor />} />
        <Route path="/complete-profile" element={<CompleteProfile />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
        <Route path="/tutors/:id" element={<TutorDetail />} />
        <Route path="/tutor/dashboard" element={<TutorDashboard />} />
        <Route path="/student/dashboard" element={<StudentDashboard />} />
        <Route path="/book/:tutorId" element={<CreateBooking />} />
        <Route path="/booking/:bookingId/pay" element={<Payment />} />
        <Route path="/booking/:bookingId/success" element={<BookingSuccess />} />
        <Route path="/profile" element={<StudentProfile />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
