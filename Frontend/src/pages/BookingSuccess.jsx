import { useParams, useNavigate } from "react-router-dom";

export default function BookingSuccess() {
    const { bookingId } = useParams();
    const navigate = useNavigate();

    return (
        <div style={{ maxWidth: 800, margin: 24 }}>
            <h2>Booking Confirmed 🎉</h2>
            <p>Your booking ID: <strong>{bookingId}</strong></p>
            <p>9️⃣ Your slot is now reserved and locked.</p>
            <button onClick={() => navigate('/student/dashboard')} className="btn-primary">Go to Dashboard</button>
        </div>
    );
}
