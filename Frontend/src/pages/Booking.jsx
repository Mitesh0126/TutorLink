import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/api";

export default function Booking() {
  const { tutorId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));

  const [date, setDate] = useState("");
  const [slots, setSlots] = useState([
    "08:00 AM",
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "01:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM",
    "05:00 PM",
    "06:00 AM",
    "07:00 PM",
  ]);

  const [bookedSlots, setBookedSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState("");

  useEffect(() => {
    if (date) fetchBookedSlots();
  }, [date]);

  const fetchBookedSlots = async () => {
    try {
      const res = await api.get(`/api/bookings/slots/${tutorId}/${date}`);
      setBookedSlots(res.data.map((b) => b.timeSlot || b.time || b.timeSlot));
    } catch (err) {
      console.error("Failed to fetch booked slots", err);
      setBookedSlots([]);
    }
  };

  const handleBooking = async () => {
    if (!selectedSlot) return alert("Select a time slot");
    try {
      const token = localStorage.getItem("token");
      if (!token || !user) return navigate("/login");

      // create a pending booking on the server
      const res = await api.post(
        "/api/bookings",
        {
          tutorId,
          studentId: user._id,
          date,
          time: selectedSlot,
          amount: 500,
          status: "pending",
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const booking = res.data.booking || res.data;
      if (!booking || !booking._id) {
        alert("Failed to create booking. Try again.");
        return;
      }

      // redirect to payment page (Payment.jsx expects `bookingId` param)
      navigate(`/booking/${booking._id}/pay`);
    } catch (err) {
      console.error(err);
      alert("Slot already booked or server error");
    }
  };

  return (
    <div>
      <h2>Select Date</h2>
      <input type="date" onChange={(e) => setDate(e.target.value)} />

      <h3>Select Time Slot</h3>
      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        {slots.map((slot) => (
          <button
            key={slot}
            disabled={bookedSlots.includes(slot)}
            onClick={() => setSelectedSlot(slot)}
            style={{
              padding: "10px",
              backgroundColor: bookedSlots.includes(slot)
                ? "gray"
                : selectedSlot === slot
                  ? "green"
                  : "white",
            }}
          >
            {slot}
          </button>
        ))}
      </div>

      <br />
      <button onClick={handleBooking} className="btn-primary">
        Continue to Payment →
      </button>
    </div>
  );
}