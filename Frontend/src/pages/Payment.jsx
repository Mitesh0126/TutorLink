import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import api from "../api/api";

export default function Payment() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [method, setMethod] = useState("");
  const [booking, setBooking] = useState(null);
  const [step, setStep] = useState("idle"); // idle w| paying | verifying | confirming | success | error
  const [error, setError] = useState("");
  const [upiId, setUpiId] = useState("");
  const [cardInfo, setCardInfo] = useState({ number: "", name: "", expiry: "", cvv: "" });
  const [netBankingBank, setNetBankingBank] = useState("");
  const [payLaterContact, setPayLaterContact] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get(`/api/bookings/${bookingId}`);
        setBooking(res.data.booking || res.data);
      } catch (err) {
        console.error("Failed to fetch booking", err);
        setError("Could not load booking.");
      }
    })();
  }, [bookingId]);

  const handlePay = async () => {
    if (!booking) return;
    setError("");

    // Validate required fields per method
    if (!method) {
      setError("Please select a payment method.");
      return;
    }

    if (method === "UPI" && !upiId.trim()) {
      setError("Please enter your UPI ID.");
      return;
    }

    if (method === "Card") {
      if (!cardInfo.number.trim() || !cardInfo.name.trim() || !cardInfo.expiry.trim() || !cardInfo.cvv.trim()) {
        setError("Please enter complete card details.");
        return;
      }
    }

    if (method === "NetBanking" && !netBankingBank.trim()) {
      setError("Please select your bank for net banking.");
      return;
    }

    if (method === "PayLater" && !payLaterContact.trim()) {
      setError("Please provide contact for Pay Later.");
      return;
    }

    setStep("paying");

    try {
      const amount = booking?.amount ?? booking?.price ?? 500;

      // Simulate 2 second processing for payment gateway
      await new Promise((r) => setTimeout(r, 2000));

      const payload = {
        bookingId,
        method,
        amount,
        payerName: cardInfo.name || booking.studentName || undefined,
        payerEmail: booking.studentEmail || undefined,
        payerDetails:
          method === "UPI"
            ? { upiId }
            : method === "Card"
              ? { ...cardInfo }
              : method === "NetBanking"
                ? { bank: netBankingBank }
                : method === "PayLater"
                  ? { contact: payLaterContact }
                  : {},
      };

      const paymentRes = await api.post("/api/payments/pay", payload);

      if (!paymentRes.data?.success || !paymentRes.data?.paymentId) {
        setStep("error");
        setError(paymentRes.data?.message || "Payment failed. Please try again.");
        return;
      }

      setStep("verifying");
      const paymentId = paymentRes.data.paymentId;

      const verifyRes = await api.get(`/api/payments/verify/${paymentId}`);
      if (!verifyRes.data?.verified) {
        setStep("error");
        setError("Payment verification failed.");
        return;
      }

      setStep("confirming");
      await api.post("/api/bookings/confirm", {
        bookingId,
        paymentId,
      });

      setStep("success");
      setTimeout(() => {
        navigate(`/booking/${bookingId}/success`);
      }, 1200);
    } catch (err) {
      console.error(err);
      setStep("error");
      setError(err.response?.data?.message || "Payment error");
    }
  };

  if (!booking && !error) {
    return (
      <div style={{ maxWidth: 520, margin: "24px auto", padding: 24 }}>
        <p>Loading booking...</p>
      </div>
    );
  }

  if (error && !booking) {
    return (
      <div style={{ maxWidth: 520, margin: "24px auto", padding: 24 }}>
        <p style={{ color: "#c62828" }}>{error}</p>
        <button className="btn-primary" onClick={() => navigate(-1)}>Go back</button>
      </div>
    );
  }

  const loadingMessage =
    step === "paying"
      ? "Processing payment…"
      : step === "verifying"
        ? "Verifying payment…"
        : step === "confirming"
          ? "Confirming booking & locking slot…"
          : "";

  return (
    <div className="payment-page" style={{ maxWidth: 520, margin: "24px auto", padding: 24 }}>
      <h2>Complete Payment</h2>
      <p style={{ color: "#666", marginBottom: 24 }}>
        6️⃣ Choose method → 7️⃣ Pay → 8️⃣ Confirm → 9️⃣ Slot locked
      </p>

      <div
        style={{
          border: "1px solid #e0e0e0",
          borderRadius: 12,
          padding: 20,
          marginBottom: 24,
          background: "#fafafa",
        }}
      >
        <div style={{ marginBottom: 8 }}>
          <strong>Tutor:</strong> {booking.tutorId?.name ?? booking.tutorName ?? booking.tutor?.name ?? "—"}
        </div>
        <div style={{ marginBottom: 8 }}>
          <strong>Date:</strong> {booking.date}
        </div>
        <div style={{ marginBottom: 8 }}>
          <strong>Time:</strong> {booking.time ?? booking.timeSlot ?? "—"}
        </div>
        <div>
          <strong>Amount:</strong> ₹{booking.amount ?? booking.price ?? 500}
        </div>
      </div>

      <label style={{ display: "block", marginBottom: 8, fontWeight: 600 }}>
        Select Payment Method
      </label>
      <select
        value={method}
        onChange={(e) => setMethod(e.target.value)}
        disabled={step !== "idle" && step !== "error"}
        style={{
          width: "100%",
          padding: 12,
          borderRadius: 8,
          border: "1px solid #ddd",
          marginBottom: 20,
        }}
      >
        <option value="">Select</option>
        <option value="UPI">UPI</option>
        <option value="Card">Card</option>
        <option value="NetBanking">Net Banking</option>
        <option value="PayLater">Pay Later</option>
      </select>

      {/* Method-specific fields */}
      {method === "UPI" && (
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontWeight: 600 }}>UPI ID (example: name@bank)</label>
          <input
            type="text"
            value={upiId}
            onChange={(e) => setUpiId(e.target.value)}
            placeholder="yourupi@bank"
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ddd", marginTop: 8 }}
          />
        </div>
      )}

      {method === "Card" && (
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontWeight: 600 }}>Card details</label>
          <input
            type="text"
            value={cardInfo.number}
            onChange={(e) => setCardInfo({ ...cardInfo, number: e.target.value })}
            placeholder="Card number"
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ddd", marginTop: 8 }}
          />
          <input
            type="text"
            value={cardInfo.name}
            onChange={(e) => setCardInfo({ ...cardInfo, name: e.target.value })}
            placeholder="Name on card"
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ddd", marginTop: 8 }}
          />
          <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
            <input
              type="text"
              value={cardInfo.expiry}
              onChange={(e) => setCardInfo({ ...cardInfo, expiry: e.target.value })}
              placeholder="MM/YY"
              style={{ flex: 1, padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
            />
            <input
              type="password"
              value={cardInfo.cvv}
              onChange={(e) => setCardInfo({ ...cardInfo, cvv: e.target.value })}
              placeholder="CVV"
              style={{ width: 120, padding: 10, borderRadius: 8, border: "1px solid #ddd" }}
            />
          </div>
        </div>
      )}

      {method === "NetBanking" && (
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontWeight: 600 }}>Select Bank</label>
          <input
            type="text"
            value={netBankingBank}
            onChange={(e) => setNetBankingBank(e.target.value)}
            placeholder="Bank name"
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ddd", marginTop: 8 }}
          />
        </div>
      )}

      {method === "PayLater" && (
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontWeight: 600 }}>Contact for Pay Later</label>
          <input
            type="text"
            value={payLaterContact}
            onChange={(e) => setPayLaterContact(e.target.value)}
            placeholder="Phone or email"
            style={{ width: "100%", padding: 10, borderRadius: 8, border: "1px solid #ddd", marginTop: 8 }}
          />
        </div>
      )}

      {step === "success" && (
        <p style={{ color: "#2e7d32", fontWeight: 600, marginBottom: 16 }}>
          Booking confirmed. Redirecting…
        </p>
      )}

      {(step === "paying" || step === "verifying" || step === "confirming") && (
        <p style={{ color: "#1565c0", marginBottom: 16 }}>{loadingMessage}</p>
      )}

      {step === "error" && (
        <p style={{ color: "#c62828", marginBottom: 16 }}>{error}</p>
      )}

      <button
        className="btn-primary"
        onClick={handlePay}
        disabled={step !== "idle" && step !== "error"}
      >
        {step === "idle" || step === "error" ? "Pay Now" : "Please wait…"}
      </button>
    </div>
  );
}
