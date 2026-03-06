import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function StudentDashboard() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("dashboard"); // dashboard | bookings

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/bookings/student");
      setBookings(res.data || []);
    } catch (err) {
      console.error("Failed to load bookings:", err);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Cancel this booking?")) return;
    try {
      await api.put(`/api/bookings/${id}/status`, { status: "cancelled" });
      fetchBookings();
      alert("Booking cancelled");
    } catch (err) {
      console.error(err);
      alert("Failed to cancel booking");
    }
  };

  const handleReschedule = async (booking) => {
    const newDate = window.prompt("Enter new date (YYYY-MM-DD):", booking.date || "");
    if (!newDate) return;
    try {
      await api.put(`/api/bookings/${booking._id}/status`, { status: "cancelled" });
      fetchBookings();
      alert("To reschedule, please create a new booking for the new date.");
    } catch (err) {
      console.error(err);
      alert("Failed to update booking");
    }
  };

  const handleDemoPayment = async () => {
    try {
      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.onload = () => {
        const options = {
          key: "rzp_test_ABC1234567890",
          amount: 10000,
          currency: "INR",
          name: "TutorLink Demo",
          description: "Demo payment",
          handler: async (response) => {
            try {
              await api.post("/api/payments/pay", {
                amount: 100,
                method: "Razorpay",
                paymentId: response.razorpay_payment_id,
              });
              alert("Payment recorded (demo).");
            } catch (e) {
              alert("Payment completed but recording failed.");
            }
          },
          prefill: { name: user.name || "Student", email: user.email || "" },
        };
        new window.Razorpay(options).open();
      };
      script.onerror = () => alert("Could not load payment script.");
      document.body.appendChild(script);
    } catch (err) {
      alert("Payment error");
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  const activeBookings = bookings.filter((b) => b.status !== "cancelled");

  return (
    <div className="student-dashboard">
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
        className={`dashboard-overlay ${sidebarOpen ? "open" : ""}`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      />
      <aside className={sidebarOpen ? "open" : ""}>
        <h3>Student Panel</h3>
        <nav style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <button type="button" className="btn-outline" onClick={() => { navigate("/profile"); setSidebarOpen(false); }}>
            Profile
          </button>
          <button type="button" className="btn-outline" onClick={() => { navigate("/tutors"); setSidebarOpen(false); }}>
            Book a class
          </button>
          <button type="button" className="btn-outline" onClick={() => { navigate("/"); setSidebarOpen(false); }}>
            Home
          </button>
          <button
            type="button"
            className={`btn-outline ${activeTab === "bookings" ? "active" : ""}`}
            onClick={() => { setActiveTab("bookings"); setSidebarOpen(false); }}
          >
            📅 My Bookings
          </button>
          <button type="button" className="btn-danger" style={{ marginTop: "auto" }} onClick={logout}>
            Logout
          </button>
        </nav>
      </aside>

      <main>
        {activeTab === "dashboard" && (
          <>
            <div className="welcome-banner">
              <h2>Welcome back, {user.name || "Student"}!</h2>
              <p style={{ margin: 0, opacity: 0.95 }}>Your upcoming classes and quick actions.</p>
            </div>

            <section className="stat-cards">
              <div className="stat-card">
                <h4>Upcoming classes</h4>
                <p className="stat-value">{activeBookings.filter(b => b.status === "pending" || b.status === "confirmed").length}</p>
              </div>
              <div className="stat-card">
                <h4>Book a class</h4>
                <button type="button" className="btn-primary" onClick={() => navigate("/tutors")}>
                  Book now
                </button>
              </div>
              <div className="stat-card">
                <h4>Demo payment</h4>
                <button type="button" className="btn-primary" onClick={handleDemoPayment}>
                  Try demo pay
                </button>
              </div>
            </section>

            <section className="bookings-section">
              <h3>Upcoming Classes</h3>
              {loading ? (
                <p>Loading…</p>
              ) : activeBookings.filter(b => b.status === "pending" || b.status === "confirmed").length === 0 ? (
                <p>No upcoming classes. <button type="button" className="btn-primary" onClick={() => navigate("/tutors")}>Book a class</button></p>
              ) : (
                <div>
                  {activeBookings.filter(b => b.status === "pending" || b.status === "confirmed").map((b) => (
                    <div key={b._id} className="booking-row">
                      <div>
                        <strong>{b.tutorId?.name || "Tutor"}</strong>
                        <div style={{ color: "#64748b", fontSize: 14 }}>
                          {b.date ? new Date(b.date).toLocaleDateString() : "—"} · {b.time || b.timeSlot || ""} · {b.status}
                        </div>
                      </div>
                      <div className="booking-actions">
                        <button type="button" className="btn-outline" onClick={() => handleReschedule(b)}>
                          Reschedule
                        </button>
                        <button type="button" className="btn-danger" onClick={() => handleCancel(b._id)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>


          </>
        )}

        {activeTab === "bookings" && (
          <section className="bookings-history">
            <h2>📅 My Bookings History</h2>
            {loading ? (
              <p>Loading bookings...</p>
            ) : bookings.length === 0 ? (
              <p>No bookings yet. <button type="button" className="btn-primary" onClick={() => navigate("/tutors")}>Book a class</button></p>
            ) : (
              <div className="bookings-table">
                <div className="table-header">
                  <div className="col-tutor">Tutor</div>
                  <div className="col-date">Date</div>
                  <div className="col-time">Time</div>
                  <div className="col-status">Status</div>
                  <div className="col-actions">Actions</div>
                </div>
                {bookings.map((b) => (
                  <div key={b._id} className="table-row">
                    <div className="col-tutor"><strong>{b.tutorId?.name || "Tutor"}</strong></div>
                    <div className="col-date">{b.date ? new Date(b.date).toLocaleDateString() : "—"}</div>
                    <div className="col-time">{b.time || b.timeSlot || "—"}</div>
                    <div className="col-status"><span className={`status-badge status-${b.status}`}>{b.status}</span></div>
                    <div className="col-actions">
                      {b.status === "pending" || b.status === "confirmed" ? (
                        <>
                          <button type="button" className="btn-sm btn-outline" onClick={() => handleReschedule(b)}>Reschedule</button>
                          <button type="button" className="btn-sm btn-danger" onClick={() => handleCancel(b._id)}>Cancel</button>
                        </>
                      ) : (
                        <span style={{ color: "#999" }}>No actions</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
