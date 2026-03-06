import { useState } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

export default function CreateTutor() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    subjects: "",
    price: "",
    bio: ""
  });
  const [profileImage, setProfileImage] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please login first");
      setLoading(false);
      return;
    }

    if (!form.subjects.trim() || !form.price || !form.bio.trim()) {
      setError("Please fill all fields");
      setLoading(false);
      return;
    }

    try {
      await api.post("/api/tutors", {
        subjects: form.subjects.split(",").map(s => s.trim()),
        price: parseFloat(form.price),
        bio: form.bio
      });

      alert("Tutor profile created! Waiting for admin approval.");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-tutor-wrapper">
      <div className="tutor-card">

        {/* LEFT IMAGE */}
        <div className="tutor-image">
          <img
            src={
              profileImage
                ? `http://localhost:5000/${profileImage}`
                : "/default-tutor.png"
            }
            alt="Tutor"
          />

          <span className="live-badge">LIVE</span>
        </div>

        {/* RIGHT FORM */}
        <form className="tutor-form" onSubmit={submit}>
          <h2>Create Tutor Profile</h2>
          <p className="subtitle"> your profile to get approved</p>

          {error && <p className="error-message">{error}</p>}

          <input
            type="text"
            placeholder="Subjects (Maths, Physics, Chemistry)"
            value={form.subjects}
            onChange={(e) => setForm({ ...form, subjects: e.target.value })}
          />

          <input
            type="number"
            placeholder="Price per hour (₹)"
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
          />

          <textarea
            placeholder="Your bio & experience"
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
            rows="4"
          />

          <button type="submit" disabled={loading}>
            {loading ? "Creating..." : "Create Profile"}
          </button>
        </form>

      </div>
    </div>
  );
}
