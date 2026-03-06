import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function AdminDashboard() {
  const [stats, setStats] = useState({ tutors: 0, students: 0, bookings: 0 });
  const [tutors, setTutors] = useState([]);
  const [students, setStudents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedTutor, setSelectedTutor] = useState(null);

  const navigate = useNavigate();

  /* ================= AUTH CHECK ================= */
  useEffect(() => {
    const user = localStorage.getItem("user");
    const token = localStorage.getItem("token");

    if (!token || !user) {
      navigate("/login");
      return;
    }

    const userData = JSON.parse(user);
    if (userData.role !== "admin") {
      alert("Unauthorized access");
      navigate("/");
      return;
    }

    fetchDashboardData();
  }, [navigate]);

  /* ================= FETCH DATA ================= */
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const statsRes = await api.get("/api/admin/stats");
      let tutorsRes = await api.get("/api/admin/tutors");
      const studentsRes = await api.get("/api/admin/students");
      const bookingsRes = await api.get("/api/admin/bookings");
      const paymentsRes = await api.get("/api/admin/payments");

      // Transform tutors to include profile photo URLs
      const baseUrl = "http://localhost:5000";
      tutorsRes.data = tutorsRes.data.map(tutor => ({
        ...tutor,
        profilePhotoUrl: tutor.profilePhoto ? `${baseUrl}/${tutor.profilePhoto.replace(/\\/g, "/")}` : null,
        idProofUrl: tutor.idProof ? `${baseUrl}/${tutor.idProof.replace(/\\/g, "/")}` : null,
        qualificationDocUrl: tutor.qualificationDoc ? `${baseUrl}/${tutor.qualificationDoc.replace(/\\/g, "/")}` : null,
      }));

      setStats(statsRes.data);
      setTutors(tutorsRes.data);
      setStudents(studentsRes.data);
      setBookings(bookingsRes.data);
      setPayments(paymentsRes.data || []);
      setLoading(false);
    } catch (err) {
      console.error("Dashboard error:", err);
      setError("Failed to load admin dashboard");
      setLoading(false);
    }
  };

  /* ================= VIEW FULL PROFILE ================= */
  const viewTutorProfile = async (id) => {
    try {
      const res = await api.get(`/api/admin/tutors/${id}`);
      const baseUrl = "http://localhost:5000";
      const tutorData = {
        ...res.data,
        profilePhotoUrl: res.data.profilePhoto ? `${baseUrl}/${res.data.profilePhoto.replace(/\\/g, "/")}` : null,
        idProofUrl: res.data.idProof ? `${baseUrl}/${res.data.idProof.replace(/\\/g, "/")}` : null,
        qualificationDocUrl: res.data.qualificationDoc ? `${baseUrl}/${res.data.qualificationDoc.replace(/\\/g, "/")}` : null,
      };
      setSelectedTutor(tutorData);
    } catch {
      alert("Failed to load tutor profile");
    }
  };

  /* ================= APPROVE / REJECT ================= */
  const updateTutorStatus = async (id, status) => {
    try {
      await api.put(`/api/admin/tutors/${id}/status`, { status });

      setTutors((prev) =>
        prev.map((t) => (t._id === id ? { ...t, isApproved: status === "approved" } : t))
      );

      setSelectedTutor(null);
      alert(`Tutor ${status} successfully`);
    } catch (err) {
      console.error(err);
      alert("Failed to update status");
    }
  };

  /* ================= DELETE ================= */
  const handleDeleteTutor = async (id) => {
    if (!window.confirm("Delete this tutor?")) return;

    try {
      await api.delete(`/api/admin/tutors/${id}`);
      setTutors(tutors.filter((t) => t._id !== id));
    } catch {
      alert("Failed to delete tutor");
    }
  };

  /* ================= DELETE STUDENT ================= */
  const handleDeleteStudent = async (id) => {
    if (!window.confirm("Delete this student?")) return;

    try {
      await api.delete(`/api/admin/student/${id}`);
      setStudents(students.filter((s) => s._id !== id));
      alert("Student deleted successfully");
    } catch {
      alert("Failed to delete student");
    }
  };

  /* ================= DELETE BOOKING ================= */
  const handleDeleteBooking = async (id) => {
    if (!window.confirm("Delete this booking?")) return;

    try {
      await api.delete(`/api/admin/booking/${id}`);
      setBookings(bookings.filter((b) => b._id !== id));
      alert("Booking deleted successfully");
    } catch {
      alert("Failed to delete booking");
    }
  };

  /* ================= UPDATE BOOKING STATUS ================= */
  const updateBookingStatus = async (id, status) => {
    try {
      await api.put(`/api/admin/booking/${id}/status`, { status });
      setBookings((prev) =>
        prev.map((b) => (b._id === id ? { ...b, status } : b))
      );
      alert(`Booking ${status} successfully`);
    } catch {
      alert("Failed to update booking status");
    }
  };

  /* ================= LOGOUT ================= */
  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  if (loading) return <h2 style={{ textAlign: "center" }}>Loading...</h2>;
  if (error) return <h2 style={{ color: "red" }}>{error}</h2>;

  return (
    <div className="admin-container">
      <button
        type="button"
        className={`dashboard-menu-btn ${sidebarOpen ? "active" : ""}`}
        onClick={() => setSidebarOpen(!sidebarOpen)}
        aria-label="Toggle menu"
      >
        <span />
        <span />
        <span />
      </button>
      <div
        className={`admin-overlay dashboard-overlay ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
      {/* ================= SIDEBAR ================= */}
      <aside className={`admin-sidebar ${sidebarOpen ? "open" : ""}`}>
        <h2>Admin Panel</h2>
        <button
          className={activeTab === "overview" ? "active" : ""}
          onClick={() => { setActiveTab("overview"); setSidebarOpen(false); }}
        >
          Overview
        </button>
        <button
          className={activeTab === "tutors" ? "active" : ""}
          onClick={() => { setActiveTab("tutors"); setSidebarOpen(false); }}
        >
          Tutors
        </button>
        <button
          className={activeTab === "students" ? "active" : ""}
          onClick={() => { setActiveTab("students"); setSidebarOpen(false); }}
        >
          Students
        </button>
        <button
          className={activeTab === "bookings" ? "active" : ""}
          onClick={() => { setActiveTab("bookings"); setSidebarOpen(false); }}
        >
          Bookings
        </button>
        <button
          className={activeTab === "payments" ? "active" : ""}
          onClick={() => { setActiveTab("payments"); setSidebarOpen(false); }}
        >
          Payouts
        </button>
        <button
          className="logout-btn"
          onClick={handleLogout}
        >
          Logout
        </button>
      </aside>

      {/* ================= CONTENT ================= */}
      <main className="admin-content">
        {/* OVERVIEW */}
        {activeTab === "overview" && (
          <>
            <h1>Dashboard Overview</h1>
            <div className="stats-grid">
              <div className="stat-card">
                <h3>Tutors</h3>
                <p>{stats.tutors}</p>
              </div>
              <div className="stat-card">
                <h3>Students</h3>
                <p>{stats.students}</p>
              </div>
              <div className="stat-card">
                <h3>Bookings</h3>
                <p>{stats.bookings}</p>
              </div>
            </div>
          </>
        )}

        {/* TUTORS */}
        {activeTab === "tutors" && (
          <>
            <h1>Manage Tutors</h1>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Subjects</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tutors.map((tutor) => (
                  <tr key={tutor._id}>
                    <td>{tutor.name}</td>
                    <td>{tutor.email}</td>
                    <td>{tutor.subjects?.join(", ") || 'N/A'}</td>
                    <td>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor: tutor.isApproved ? '#d4edda' : '#f8d7da',
                        color: tutor.isApproved ? '#155724' : '#856404'
                      }}>
                        {tutor.isApproved ? 'Approved' : 'Pending'}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-primary" onClick={() => viewTutorProfile(tutor._id)}>
                        View
                      </button>
                      <button className="btn btn-danger" onClick={() => handleDeleteTutor(tutor._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* STUDENTS */}
        {activeTab === "students" && (
          <>
            <h1>Manage Students</h1>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor: '#e3f2fd',
                        color: '#1976d2'
                      }}>
                        {student.role}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-danger" onClick={() => handleDeleteStudent(student._id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* BOOKINGS */}
        {activeTab === "bookings" && (
          <>
            <h1>Manage Bookings</h1>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Student Name</th>
                  <th>Tutor Name</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>{booking.studentId?.name || 'N/A'}</td>
                    <td>{booking.tutorId?.name || 'N/A'}</td>
                    <td>{booking.date || 'N/A'}</td>
                    <td>
                      <span style={{
                        padding: '4px 8px',
                        borderRadius: '4px',
                        backgroundColor:
                          booking.status === 'confirmed' ? '#d4edda' :
                            booking.status === 'pending' ? '#fff3cd' :
                              '#f8d7da',
                        color:
                          booking.status === 'confirmed' ? '#155724' :
                            booking.status === 'pending' ? '#856404' :
                              '#721c24'
                      }}>
                        {booking.status?.charAt(0).toUpperCase() + booking.status?.slice(1) || 'N/A'}
                      </span>
                    </td>
                    <td>
                      {booking.status === 'pending' && (
                        <button className="btn btn-success" onClick={() => updateBookingStatus(booking._id, 'confirmed')}>
                          Confirm
                        </button>
                      )}
                      {booking.status === 'confirmed' && (
                        <button className="btn btn-warning" onClick={() => updateBookingStatus(booking._id, 'pending')}>
                          Pending
                        </button>
                      )}
                      <button className="btn btn-danger" onClick={() => handleDeleteBooking(booking._id)}>
                        Cancel
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

        {/* PAYMENTS / PAYOUTS */}
        {activeTab === "payments" && (
          <>
            <h1>Payments / Payouts</h1>
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Booking ID</th>
                  <th>Tutor</th>
                  <th>Amount</th>
                  <th>Admin Commission</th>
                  <th>Tutor Amount</th>
                  <th>Payout Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p._id}>
                    <td>{p.bookingId}</td>
                    <td>{p.tutorId?.name || 'N/A'}</td>
                    <td>₹{p.amount}</td>
                    <td>₹{p.adminCommission}</td>
                    <td>₹{p.tutorAmount}</td>
                    <td>{p.payoutStatus}</td>
                    <td>
                      {p.payoutStatus === 'pending' && (
                        <button className="btn btn-success" onClick={async()=>{
                          try{
                            await api.put(`/api/payments/${p._id}/release`);
                            fetchDashboardData();
                            alert('Payout released');
                          }catch(e){ console.error(e); alert('Release failed'); }
                        }}>Release</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}
      </main>

      {/* ================= MODAL ================= */}
      {selectedTutor && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>{selectedTutor.name}</h2>
            <p><b>Email:</b> {selectedTutor.email}</p>
            <p><b>Phone:</b> {selectedTutor.phone || 'N/A'}</p>
            <p><b>Subjects:</b> {selectedTutor.subjects?.join(", ") || 'N/A'}</p>
            <p><b>Qualification:</b> {selectedTutor.qualification || 'N/A'}</p>
            <p><b>Price:</b> ₹{selectedTutor.price}/hr</p>
            <p><b>Bio:</b> {selectedTutor.bio}</p>
            <p><b>Status:</b> <strong>{selectedTutor.isApproved ? 'Approved ✓' : 'Pending ⏳'}</strong></p>

            <hr style={{ margin: "15px 0" }} />

            <h3>Documents</h3>

            {selectedTutor.profilePhotoUrl && (
              <div>
                <b>Profile Photo:</b><br />
                <img
                  src={selectedTutor.profilePhotoUrl}
                  alt="Profile"
                  style={{ width: "120px", borderRadius: "8px" }}
                />
              </div>
            )}

            {selectedTutor.idProofUrl && (
              <div>
                <b>ID Proof:</b><br />
                <a
                  href={selectedTutor.idProofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View ID Proof
                </a>
              </div>
            )}

            {selectedTutor.qualificationDocUrl && (
              <div>
                <b>Qualification Certificate:</b><br />
                <a
                  href={selectedTutor.qualificationDocUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  View Qualification Certificate
                </a>
              </div>
            )}


            <div className="modal-actions">
              {!selectedTutor.isApproved && (
                <button
                  className="btn btn-success"
                  onClick={() => updateTutorStatus(selectedTutor._id, "approved")}
                >
                  Approve
                </button>
              )}
              <button
                className="btn btn-danger"
                onClick={() => updateTutorStatus(selectedTutor._id, "rejected")}
              >
                Reject
              </button>
              <button className="btn btn-secondary" onClick={() => setSelectedTutor(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
