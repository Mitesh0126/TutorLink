import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/api";

const DEFAULT_SLOTS = [
  "12:25 PM",
  "02:20 PM",
  "03:05 PM",
  "04:00 PM",
  "05:55 PM",
  "07:35 PM",
  "09:30 PM",
  "11:10 PM",
];

export default function CreateBooking() {
  const { tutorId } = useParams();
  const navigate = useNavigate();
  const [tutor, setTutor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ subject: "", date: "", time: "" });
  const [bookedSlots, setBookedSlots] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/api/tutors/${tutorId}`);
        setTutor(res.data);
        setForm((f) => ({ ...f, subject: res.data.subjects?.[0] || "" }));
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    })();
  }, [tutorId]);

  useEffect(() => {
    if (!tutorId || !form.date) {
      setBookedSlots([]);
      return;
    }
    (async () => {
      try {
        const res = await api.get(`/api/bookings/slots/${tutorId}/${form.date}`);
        setBookedSlots(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        console.error(err);
        setBookedSlots([]);
      }
    })();
  }, [tutorId, form.date]);

  const slots = (tutor?.timeSlots && tutor.timeSlots.length > 0)
    ? tutor.timeSlots
    : DEFAULT_SLOTS;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("token");
    const user = JSON.parse(localStorage.getItem("user"));
    if (!token || !user) return navigate("/login");
    if (!form.time) {
      alert("Please select a time slot.");
      return;
    }

    try {
      setSubmitting(true);

      const check = await api.post("/api/bookings/check", {
        tutorId,
        date: form.date,
        time: form.time,
      });

      if (!check.data.available) {
        alert("This slot was just booked. Please choose another time.");
        setBookedSlots((prev) => [...prev, form.time].filter(Boolean));
        setForm((f) => ({ ...f, time: "" }));
        setSubmitting(false);
        return;
      }

      const amount = tutor?.price || 0;
      const res = await api.post("/api/bookings", {
        tutorId,
        subject: form.subject,
        date: form.date,
        time: form.time,
        timeSlot: form.time,
        amount,
        studentId: user._id,
      });

      const booking = res.data.booking;
      if (!booking?._id) {
        alert("Failed to create booking.");
        setSubmitting(false);
        return;
      }

      navigate(`/booking/${booking._id}/pay`);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Failed to create booking");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <p>Loading...</p>;
  if (!tutor) return <p>Tutor not found</p>;

  return (
    <div className="create-booking-page" style={{ maxWidth: 800, margin: "24px auto", padding: "0 16px" }}>
      <h2>Book {tutor.name || tutor.userId?.name}</h2>
    
      <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>Subject</label>
          <select
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
          >
            {(tutor.subjects || []).map((s, i) => (
              <option key={i} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div>
          <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>Date</label>
          <input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value, time: "" })}
            required
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
          />
        </div>

        {form.date && (
          <div>
            <label style={{ display: "block", marginBottom: 6, fontWeight: 600 }}>
              Time slot (green = available, grey = booked)
            </label>
            <div
              className="slot-grid"
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              {slots.map((slot) => {
                const isBooked = bookedSlots.includes(slot);
                const isSelected = form.time === slot;
                return (
                  <button
                    key={slot}
                    type="button"
                    disabled={isBooked}
                    onClick={() => !isBooked && setForm({ ...form, time: slot })}
                    className={`slot-btn ${isBooked ? "slot-booked" : "slot-available"} ${isSelected ? "slot-selected" : ""}`}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      padding: "12px 16px",
                      minWidth: 100,
                      border: "1px solid #e0e0e0",
                      borderRadius: 6,
                      background: isBooked ? "#f5f5f5" : "#fff",
                      cursor: isBooked ? "not-allowed" : "pointer",
                      position: "relative",
                      borderLeft: `4px solid ${isBooked ? "#9e9e9e" : isSelected ? "#2e7d32" : "#4caf50"}`,
                      boxShadow: isSelected ? "0 0 0 2px rgba(46,125,50,0.3)" : "none",
                    }}
                  >
                    {slot}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
          <div>
            <strong>Amount:</strong> ₹{tutor.price ?? 0}/hr
          </div>
          <button
            className="btn-primary"
            type="submit"
            disabled={submitting || !form.date || !form.time}
          >
            {submitting ? "Creating booking…" : "Continue to Payment →"}
          </button>
        </div>
      </form>
    </div>
  );
}
