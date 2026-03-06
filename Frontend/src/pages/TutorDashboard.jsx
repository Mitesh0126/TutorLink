import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/api";

const PRESET_SLOTS = [
    "09:00 AM", "09:30 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM",
    "12:00 PM", "12:25 PM", "12:30 PM", "01:00 PM", "01:30 PM", "02:00 PM", "02:20 PM",
    "02:30 PM", "03:00 PM", "03:05 PM", "03:30 PM", "04:00 PM", "04:30 PM", "05:00 PM",
    "05:30 PM", "05:55 PM", "06:00 PM", "06:30 PM", "07:00 PM", "07:35 PM", "08:00 PM",
    "08:30 PM", "09:00 PM", "09:30 PM", "10:00 PM", "10:30 PM", "11:00 PM", "11:10 PM",
];

function TimeSlotsEditor({ slots, onChange, onSave }) {
    const [newSlot, setNewSlot] = useState("");

    const add = (slot) => {
        const s = (slot || newSlot).trim();
        if (!s) return;
        if (slots.includes(s)) return;
        onChange([...slots, s].sort());
        setNewSlot("");
    };

    const remove = (slot) => {
        onChange(slots.filter((t) => t !== slot));
    };

    return (
        <div className="time-slots-editor">
            <div className="slot-toolbar">
                <select value={newSlot} onChange={(e) => setNewSlot(e.target.value)}>
                    <option value="">Add a time…</option>
                    {PRESET_SLOTS.filter((t) => !slots.includes(t)).map((t) => (
                        <option key={t} value={t}>{t}</option>
                    ))}
                </select>
                <button type="button" className="btn-primary" onClick={() => add()} disabled={!newSlot}>
                    Add slot
                </button>
            </div>
            <div className="slot-chips">
                {slots.map((slot) => (
                    <span key={slot} className="slot-chip">
                        {slot}
                        <button type="button" className="slot-chip-remove" onClick={() => remove(slot)} aria-label="Remove">×</button>
                    </span>
                ))}
            </div>
            {slots.length === 0 && <p className="slot-empty-msg">No slots added. Students will see default times.</p>}
            <button type="button" className="btn-primary" onClick={onSave}>Save time slots</button>
        </div>
    );
}

export default function TutorDashboard() {
    const navigate = useNavigate();
    const user = JSON.parse(localStorage.getItem("user"));
    const token = localStorage.getItem("token");

    const [activeTab, setActiveTab] = useState("bookings");
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [bookings, setBookings] = useState([]);
    const [tutorProfile, setTutorProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [editingProfile, setEditingProfile] = useState(false);
    const [profileForm, setProfileForm] = useState({});
    const [error, setError] = useState(null);

    // tutor payments data (filled when admin releases payouts)
    const [payments, setPayments] = useState([]);

    // fetch payments for the logged-in tutor
    const fetchPayments = async () => {
        try {
            const res = await api.get("/api/payments/tutor");
            setPayments(res.data || []);
        } catch (err) {
            console.error("Failed to fetch tutor payments:", err);
        }
    };

    // whenever the payments tab is selected, refresh data
    useEffect(() => {
        if (activeTab === "payments") {
            fetchPayments();
        }
    }, [activeTab]);

    // compute summary values shown on payments tab
    const totalEarnings = payments
        .filter((p) => p.payoutStatus === "released")
        .reduce((sum, p) => sum + (p.tutorAmount || 0), 0);
    const pendingAmount = payments
        .filter((p) => p.payoutStatus === "pending")
        .reduce((sum, p) => sum + (p.tutorAmount || 0), 0);
    const now = new Date();
    const thisMonthAmount = payments
        .filter(
            (p) => p.payoutStatus === "released" &&
                new Date(p.createdAt).getMonth() === now.getMonth() &&
                new Date(p.createdAt).getFullYear() === now.getFullYear()
        )
        .reduce((sum, p) => sum + (p.tutorAmount || 0), 0);

    useEffect(() => {
        // Auth checks
        if (!token || !user) {
            navigate("/login");
            return;
        }

        if (user.role !== "tutor") {
            navigate("/");
            return;
        }

        // ⭐ IMPORTANT CHECK
        if (!user.profileCompleted) {
            navigate("/complete-profile");
            return;
        }

        // Fetch tutor data after auth checks pass
        fetchTutorData();

    }, []);

    const fetchTutorData = async () => {
        try {
            setLoading(true);
            setError(null);

            // Fetch tutor profile
            const tutorRes = await api.get(`/api/tutor-profile/profile/${user._id}`);
            const baseUrl = "http://localhost:5000";
            const tutorData = {
                ...tutorRes.data,
                profilePhotoUrl: tutorRes.data.profilePhoto ? `${baseUrl}/${tutorRes.data.profilePhoto.replace(/\\/g, "/")}` : null,
                idProofUrl: tutorRes.data.idProof ? `${baseUrl}/${tutorRes.data.idProof.replace(/\\/g, "/")}` : null,
                qualificationDocUrl: tutorRes.data.qualificationDoc ? `${baseUrl}/${tutorRes.data.qualificationDoc.replace(/\\/g, "/")}` : null,
            };

            setTutorProfile(tutorData);
            // populate profileForm with text fields only (files handled separately)
            setProfileForm({
                name: tutorData.name,
                email: tutorData.email,
                phone: tutorData.phone,
                address: tutorData.address,
                qualification: tutorData.qualification,
                subjects: tutorData.subjects || [],
                subSubjects: tutorData.subSubjects || [],
                bio: tutorData.bio,
                price: tutorData.price,
                timeSlots: tutorData.timeSlots || [],
            });

            // Fetch bookings for this tutor
            const bookingsRes = await api.get(`/api/bookings/tutors/${tutorRes.data._id}`);
            setBookings(bookingsRes.data);
        } catch (err) {
            console.error("Error fetching tutor data:", err);
            setError("Failed to load dashboard data. Please try again.");
            setBookings([]);
            setTutorProfile(null);
        } finally {
            setLoading(false);
        }
    };

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            // If files are present, send multipart/form-data
            const hasFiles = profileForm.profilePhotoFile || profileForm.idProofFile || profileForm.qualificationDocFile;

            let res;
            if (hasFiles) {
                const fd = new FormData();
                // append textual fields
                fd.append('name', profileForm.name || '');
                fd.append('email', profileForm.email || '');
                fd.append('phone', profileForm.phone || '');
                fd.append('address', profileForm.address || '');
                fd.append('qualification', profileForm.qualification || '');
                fd.append('bio', profileForm.bio || '');
                fd.append('price', profileForm.price || '');
                if (Array.isArray(profileForm.subjects)) {
                    fd.append('subjects', profileForm.subjects.join(','));
                } else if (profileForm.subjects) {
                    fd.append('subjects', profileForm.subjects);
                }

                if (profileForm.profilePhotoFile) fd.append('profilePhoto', profileForm.profilePhotoFile);
                if (profileForm.idProofFile) fd.append('idProof', profileForm.idProofFile);
                if (profileForm.qualificationDocFile) fd.append('qualificationDoc', profileForm.qualificationDocFile);
                if (Array.isArray(profileForm.timeSlots) && profileForm.timeSlots.length) {
                    fd.append('timeSlots', JSON.stringify(profileForm.timeSlots));
                }

                res = await api.put(`/api/tutor-profile/profile/${user._id}`, fd, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                const payload = { ...profileForm };
                if (Array.isArray(profileForm.timeSlots)) payload.timeSlots = profileForm.timeSlots;
                res = await api.put(`/api/tutor-profile/profile/${user._id}`, payload);
            }

            // transform returned data to include file URLs
            const baseUrl = "http://localhost:5000";
            const returned = {
                ...res.data,
                profilePhotoUrl: res.data.profilePhoto ? `${baseUrl}/${res.data.profilePhoto.replace(/\\/g, "/")}` : null,
                idProofUrl: res.data.idProof ? `${baseUrl}/${res.data.idProof.replace(/\\/g, "/")}` : null,
                qualificationDocUrl: res.data.qualificationDoc ? `${baseUrl}/${res.data.qualificationDoc.replace(/\\/g, "/")}` : null,
            };

            setTutorProfile(returned);
            setProfileForm({
                name: returned.name,
                email: returned.email,
                phone: returned.phone,
                address: returned.address,
                qualification: returned.qualification,
                subjects: returned.subjects || [],
                subSubjects: returned.subSubjects || [],
                bio: returned.bio,
                price: returned.price,
                timeSlots: returned.timeSlots || [],
            });

            setEditingProfile(false);
            alert("Profile updated successfully!");
        } catch (err) {
            console.error("Error updating profile:", err);
            alert("Failed to update profile");
        }
    };

    const handleBookingStatusUpdate = async (bookingId, newStatus) => {
        try {
            await api.put(`/api/bookings/${bookingId}/status`, { status: newStatus });
            fetchTutorData();
            alert(`Booking ${newStatus} successfully!`);
        } catch (err) {
            console.error("Error updating booking:", err);
            alert("Failed to update booking");
        }
    };

    const logout = () => {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        navigate("/login");
    };

    if (loading) {
        return <div className="dashboard-loading">Loading dashboard...</div>;
    }

    if (error) {
        return (
            <div className="dashboard-loading">
                <div style={{ textAlign: "center", color: "#dc2626" }}>
                    <h2>{error}</h2>
                    <button onClick={fetchTutorData} className="btn-primary" style={{ marginTop: "20px" }}>
                        Retry
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="tutor-dashboard">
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
            <div className={`dashboard-sidebar ${sidebarOpen ? "open" : ""}`}>
                <div className="sidebar-header">
                    <h3>Dashboard</h3>
                    <p className="tutor-name">{user?.name}</p>
                </div>

                <div className="sidebar-tabs">
                    <button
                        className={`sidebar-tab ${activeTab === "bookings" ? "active" : ""}`}
                        onClick={() => { setActiveTab("bookings"); setSidebarOpen(false); }}
                    >
                        📅 Bookings
                    </button>
                    <button
                        className={`sidebar-tab ${activeTab === "history" ? "active" : ""}`}
                        onClick={() => { setActiveTab("history"); setSidebarOpen(false); }}
                    >
                        📋 History
                    </button>
                    <button
                        className={`sidebar-tab ${activeTab === "payments" ? "active" : ""}`}
                        onClick={() => { setActiveTab("payments"); setSidebarOpen(false); }}
                    >
                        💰 Payments
                    </button>
                    <button
                        className={`sidebar-tab ${activeTab === "availability" ? "active" : ""}`}
                        onClick={() => { setActiveTab("availability"); setSidebarOpen(false); }}
                    >
                        🕐 Time Slots
                    </button>
                    <button
                        className={`sidebar-tab ${activeTab === "profile" ? "active" : ""}`}
                        onClick={() => { setActiveTab("profile"); setSidebarOpen(false); }}
                    >
                        👤 Profile
                    </button>
                </div>

                <button className="logout-btn" onClick={logout}>
                    Logout
                </button>
            </div>

            <div className="dashboard-content">
                {/* BOOKINGS TAB */}
                {activeTab === "bookings" && (
                    <div className="tab-content">
                        <h2>Student Bookings</h2>
                        {bookings.length === 0 ? (
                            <div className="empty-state">
                                <p>No bookings yet</p>
                            </div>
                        ) : (
                            <div className="bookings-sections">
                                {/* PENDING */}
                                <section className="booking-section">
                                    <h3 className="section-title">Pending</h3>
                                    <div className="bookings-grid">
                                        {bookings.filter((b) => b.status === "pending").map((booking) => (
                                            <div key={booking._id} className="booking-card">
                                                <div className="booking-header">
                                                    <h3>Booking ID: {booking._id.slice(-6)}</h3>
                                                    <span className={`status-badge status-pending`}>PENDING</span>
                                                </div>
                                                <div className="booking-details">
                                                    <p><strong>Student:</strong> {booking.studentName || booking.studentId?.name || "Unknown"}</p>
                                                    <p><strong>Email:</strong> {booking.studentEmail || booking.studentId?.email || "N/A"}</p>
                                                    <p><strong>Phone:</strong> {booking.studentPhone || "N/A"}</p>
                                                    <p><strong>Grade:</strong> {booking.studentGrade || "N/A"}</p>
                                                    <p><strong>Date:</strong> {new Date(booking.date).toLocaleDateString()}</p>
                                                    <p><strong>Time:</strong> {booking.time || booking.timeSlot || "—"}</p>
                                                </div>
                                                <div className="booking-actions">
                                                    <button className="btn-confirm" onClick={() => handleBookingStatusUpdate(booking._id, "confirmed")}>Confirm</button>
                                                    <button className="btn-cancel" onClick={() => handleBookingStatusUpdate(booking._id, "cancelled")}>Decline</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {bookings.filter((b) => b.status === "pending").length === 0 && (
                                        <p className="section-empty">No pending bookings</p>
                                    )}
                                </section>

                                {/* CONFIRMED */}
                                <section className="booking-section">
                                    <h3 className="section-title">Confirmed</h3>
                                    <div className="bookings-grid">
                                        {bookings.filter((b) => b.status === "confirmed").map((booking) => (
                                            <div key={booking._id} className="booking-card">
                                                <div className="booking-header">
                                                    <h3>Booking ID: {booking._id.slice(-6)}</h3>
                                                    <span className={`status-badge status-confirmed`}>CONFIRMED</span>
                                                </div>
                                                <div className="booking-details">
                                                    <p><strong>Student:</strong> {booking.studentName || booking.studentId?.name || "Unknown"}</p>
                                                    <p><strong>Email:</strong> {booking.studentEmail || booking.studentId?.email || "N/A"}</p>
                                                    <p><strong>Phone:</strong> {booking.studentPhone || "N/A"}</p>
                                                    <p><strong>Date:</strong> {new Date(booking.date).toLocaleDateString()}</p>
                                                    <p><strong>Time:</strong> {booking.time || booking.timeSlot || "—"}</p>
                                                </div>
                                                <div className="booking-actions">
                                                    <button className="btn-confirm" onClick={() => handleBookingStatusUpdate(booking._id, "completed")}>Mark Completed</button>
                                                    <button className="btn-cancel" onClick={() => handleBookingStatusUpdate(booking._id, "cancelled")}>Cancel</button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {bookings.filter((b) => b.status === "confirmed").length === 0 && (
                                        <p className="section-empty">No confirmed bookings</p>
                                    )}
                                </section>

                                {/* COMPLETED */}
                                <section className="booking-section">
                                    <h3 className="section-title">Completed</h3>
                                    <div className="bookings-grid">
                                        {bookings.filter((b) => b.status === "completed").map((booking) => (
                                            <div key={booking._id} className="booking-card">
                                                <div className="booking-header">
                                                    <h3>Booking ID: {booking._id.slice(-6)}</h3>
                                                    <span className={`status-badge status-completed`}>COMPLETED</span>
                                                </div>
                                                <div className="booking-details">
                                                    <p><strong>Student:</strong> {booking.studentName || booking.studentId?.name || "Unknown"}</p>
                                                    <p><strong>Email:</strong> {booking.studentEmail || booking.studentId?.email || "N/A"}</p>
                                                    <p><strong>Date:</strong> {new Date(booking.date).toLocaleDateString()}</p>
                                                    <p><strong>Time:</strong> {booking.time || booking.timeSlot || "—"}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    {bookings.filter((b) => b.status === "completed").length === 0 && (
                                        <p className="section-empty">No completed bookings</p>
                                    )}
                                </section>
                            </div>
                        )}
                    </div>
                )}

                {/* HISTORY TAB */}
                {activeTab === "history" && (
                    <div className="tab-content">
                        <h2>Booking History</h2>
                        {bookings.filter((b) => b.status === "confirmed").length === 0 ? (
                            <div className="empty-state">
                                <p>No completed bookings</p>
                            </div>
                        ) : (
                            <div className="history-table">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Student Name</th>
                                            <th>Email</th>
                                            <th>Date</th>
                                            <th>Status</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {bookings
                                            .filter((b) => b.status === "confirmed")
                                            .map((booking) => (
                                                <tr key={booking._id}>
                                                    <td>{booking.studentId?.name || "Unknown"}</td>
                                                    <td>{booking.studentId?.email || "N/A"}</td>
                                                    <td>{new Date(booking.date).toLocaleDateString()}</td>
                                                    <td>
                                                        <span className="status-confirmed">Completed</span>
                                                    </td>
                                                </tr>
                                            ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* AVAILABILITY / TIME SLOTS TAB */}
                {activeTab === "availability" && (
                    <div className="tab-content">
                        <h2>My Available Time Slots</h2>
                        <p className="slot-empty-msg" style={{ marginBottom: 16 }}>
                            Add when you are available. Students see these when booking.
                        </p>
                        <TimeSlotsEditor
                            slots={profileForm.timeSlots || []}
                            onChange={(timeSlots) => setProfileForm({ ...profileForm, timeSlots })}
                            onSave={async () => {
                                try {
                                    await api.put(`/api/tutor-profile/profile/${user._id}`, {
                                        ...profileForm,
                                        timeSlots: profileForm.timeSlots || [],
                                    });
                                    setTutorProfile((p) => (p ? { ...p, timeSlots: profileForm.timeSlots } : null));
                                    alert("Time slots saved.");
                                } catch (err) {
                                    alert("Failed to save time slots.");
                                }
                            }}
                        />
                    </div>
                )}

                {/* PAYMENTS TAB */}
                {activeTab === "payments" && (
                    <div className="tab-content">
                        <h2>Payment History</h2>

                        <div className="payment-summary">
                            <div className="payment-card">
                                <h3>Total Earnings</h3>
                                <p className="amount">₹{totalEarnings}</p>
                            </div>
                            <div className="payment-card">
                                <h3>This Month</h3>
                                <p className="amount">₹{thisMonthAmount}</p>
                            </div>
                            <div className="payment-card">
                                <h3>Pending</h3>
                                <p className="amount">₹{pendingAmount}</p>
                            </div>
                        </div>

                        {payments.length === 0 ? (
                            <div className="empty-state">
                                <p>No payment history yet</p>
                            </div>
                        ) : (
                            <div className="payments-table">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Booking ID</th>
                                            <th>Amount</th>
                                            <th>Status</th>
                                            <th>Date</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {payments.map((p) => (
                                            <tr key={p._id}>
                                                <td>{p.bookingId || 'N/A'}</td>
                                                <td>₹{p.tutorAmount}</td>
                                                <td>{p.payoutStatus}</td>
                                                <td>{new Date(p.createdAt).toLocaleDateString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                )}

                {/* PROFILE TAB */}
                {activeTab === "profile" && (
                    <div className="tab-content">
                        <h2>My Profile</h2>
                        {editingProfile ? (
                            <form className="profile-form" onSubmit={handleProfileUpdate}>
                                <div className="form-group">
                                    <label>Full Name</label>
                                    <input
                                        type="text"
                                        value={profileForm.name || ""}
                                        onChange={(e) =>
                                            setProfileForm({ ...profileForm, name: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Email</label>
                                    <input
                                        type="email"
                                        value={profileForm.email || ""}
                                        disabled
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Phone</label>
                                    <input
                                        type="tel"
                                        value={profileForm.phone || ""}
                                        onChange={(e) =>
                                            setProfileForm({ ...profileForm, phone: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Address</label>
                                    <input
                                        type="text"
                                        value={profileForm.address || ""}
                                        onChange={(e) =>
                                            setProfileForm({ ...profileForm, address: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Qualification</label>
                                    <input
                                        type="text"
                                        value={profileForm.qualification || ""}
                                        onChange={(e) =>
                                            setProfileForm({
                                                ...profileForm,
                                                qualification: e.target.value,
                                            })
                                        }
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Subjects</label>
                                    <input
                                        type="text"
                                        placeholder="Comma separated (Math, Physics, Chemistry)"
                                        value={profileForm.subjects?.join(", ") || ""}
                                        onChange={(e) =>
                                            setProfileForm({
                                                ...profileForm,
                                                subjects: e.target.value.split(",").map((s) => s.trim()),
                                            })
                                        }
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Bio</label>
                                    <textarea
                                        value={profileForm.bio || ""}
                                        onChange={(e) =>
                                            setProfileForm({ ...profileForm, bio: e.target.value })
                                        }
                                        rows="4"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Hourly Rate (₹)</label>
                                    <input
                                        type="number"
                                        value={profileForm.price || ""}
                                        onChange={(e) =>
                                            setProfileForm({ ...profileForm, price: e.target.value })
                                        }
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Profile Photo</label>
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={(e) =>
                                            setProfileForm({ ...profileForm, profilePhotoFile: e.target.files[0] })
                                        }
                                    />
                                    {tutorProfile?.profilePhotoUrl && (
                                        <div style={{ marginTop: 8 }}>
                                            <img src={tutorProfile.profilePhotoUrl} alt="profile" style={{ width: 100, borderRadius: 8 }} />
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>ID Proof (image / pdf)</label>
                                    <input
                                        type="file"
                                        accept="image/*,.pdf"
                                        onChange={(e) =>
                                            setProfileForm({ ...profileForm, idProofFile: e.target.files[0] })
                                        }
                                    />
                                    {tutorProfile?.idProofUrl && (
                                        <div style={{ marginTop: 8 }}>
                                            <a href={tutorProfile.idProofUrl} target="_blank" rel="noreferrer">View current ID Proof</a>
                                        </div>
                                    )}
                                </div>

                                <div className="form-group">
                                    <label>Qualification Certificate (image / pdf)</label>
                                    <input
                                        type="file"
                                        accept="image/*,.pdf"
                                        onChange={(e) =>
                                            setProfileForm({ ...profileForm, qualificationDocFile: e.target.files[0] })
                                        }
                                    />
                                    {tutorProfile?.qualificationDocUrl && (
                                        <div style={{ marginTop: 8 }}>
                                            <a href={tutorProfile.qualificationDocUrl} target="_blank" rel="noreferrer">View current Certificate</a>
                                        </div>
                                    )}
                                </div>

                                <div className="form-actions">
                                    <button type="submit" className="btn-save">
                                        Save Changes
                                    </button>
                                    <button
                                        type="button"
                                        className="btn-cancel"
                                        onClick={() => {
                                            setEditingProfile(false);
                                            setProfileForm(tutorProfile);
                                        }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <div className="profile-view">
                                <div className="profile-info">
                                    <div className="info-item">
                                        <span className="label">Name:</span>
                                        <span className="value">{tutorProfile?.name}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="label">Email:</span>
                                        <span className="value">{tutorProfile?.email}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="label">Phone:</span>
                                        <span className="value">{tutorProfile?.phone || "N/A"}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="label">Address:</span>
                                        <span className="value">{tutorProfile?.address || "N/A"}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="label">Qualification:</span>
                                        <span className="value">{tutorProfile?.qualification || "N/A"}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="label">Subjects:</span>
                                        <span className="value">
                                            {tutorProfile?.subjects?.join(", ") || "N/A"}
                                        </span>
                                    </div>
                                    <div className="info-item">
                                        <span className="label">Bio:</span>
                                        <span className="value">{tutorProfile?.bio || "N/A"}</span>
                                    </div>
                                    <div className="info-item">
                                        <span className="label">Hourly Rate:</span>
                                        <span className="value">₹{tutorProfile?.price}/hour</span>
                                    </div>
                                </div>

                                <button
                                    className="btn-edit"
                                    onClick={() => setEditingProfile(true)}
                                >
                                    Edit Profile
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
