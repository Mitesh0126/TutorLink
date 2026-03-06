import { useState, useEffect } from "react";
import api from "../api/api";
import { useNavigate } from "react-router-dom";

export default function CompleteProfile() {
  const nav = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (!user) return nav("/login");
    if (user.role !== "tutor") return nav("/");
    if (user.profileCompleted) {
      // already completed profile once -> go to dashboard
      nav("/tutor/dashboard");
    }
  }, [nav]);

  const [form, setForm] = useState({});
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [idProof, setIdProof] = useState(null);
  const [qualificationDoc, setQualificationDoc] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");

    const token = localStorage.getItem("token");
    if (!token) {
      setError("Please login again");
      return;
    }

    if (!profilePhoto || !idProof || !qualificationDoc) {
      setError("Please upload Profile Photo, ID Proof and Qualification Certificate");
      return;
    }

    // Validate required fields
    const requiredFields = ["name", "email", "phone", "address", "qualification", "subjects", "price", "bio"];
    for (const field of requiredFields) {
      if (!form[field] || String(form[field]).trim() === "") {
        setError(`${field.charAt(0).toUpperCase() + field.slice(1)} is required`);
        return;
      }
    }

    try {
      setLoading(true);
      const formData = new FormData();

      // append text fields with trimming
      Object.keys(form).forEach((key) => {
        const value = form[key];
        if (Array.isArray(value)) {
          value.forEach((v) => formData.append(key, String(v).trim()));
        } else {
          formData.append(key, String(value).trim());
        }
      });

      // append files
      formData.append("profilePhoto", profilePhoto);
      formData.append("idProof", idProof);
      formData.append("qualificationDoc", qualificationDoc);

      const res = await api.post("/api/tutors/complete", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      alert(
        "Profile submitted successfully!\n\nYour profile is pending admin approval. You can now access the tutor dashboard."
      );

      // Update user in localStorage with profileCompleted flag returned from server
      if (res.data.user) {
        localStorage.setItem("user", JSON.stringify(res.data.user));
      }

      nav("/tutor/dashboard");
    } catch (err) {
      console.error(err.response?.data || err.message);
      setError(err.response?.data?.message || "Profile submission failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="profile-wrapper">
      <form className="profile-card" onSubmit={submit}>
        <h2>Complete Tutor Profile</h2>

        {error && <div style={{ 
          background: "#fee2e2", 
          color: "#dc2626", 
          padding: "12px", 
          borderRadius: "8px", 
          marginBottom: "16px",
          fontSize: "14px"
        }}>{error}</div>}

        <div className="profile-grid">
          <input 
            placeholder="Full Name" 
            required
            onChange={(e) => setForm({ ...form, name: e.target.value })} 
          />
          <input 
            placeholder="Phone" 
            required
            onChange={(e) => setForm({ ...form, phone: e.target.value })} 
          />
          <input 
            placeholder="Email" 
            type="email"
            required
            onChange={(e) => setForm({ ...form, email: e.target.value })} 
          />
          <input 
            placeholder="Address" 
            required
            onChange={(e) => setForm({ ...form, address: e.target.value })} 
          />
          <input 
            placeholder="Qualification" 
            required
            onChange={(e) => setForm({ ...form, qualification: e.target.value })} 
          />
          <input 
            placeholder="Subjects (Math, Science)" 
            required
            onChange={(e) => setForm({ ...form, subjects: e.target.value.split(",").map(s => s.trim()) })} 
          />
          <input 
            placeholder="Sub-subjects (Algebra, Physics)" 
            onChange={(e) => setForm({ ...form, subSubjects: e.target.value.split(",").map(s => s.trim()) })} 
          />
          <input 
            placeholder="Price per hour" 
            type="number"
            required
            onChange={(e) => setForm({ ...form, price: e.target.value })} 
          />
          <textarea 
            placeholder="Bio" 
            required
            onChange={(e) => setForm({ ...form, bio: e.target.value })} 
          />

          <label>Profile Photo</label>
          <input type="file" accept="image/*" required onChange={(e) => setProfilePhoto(e.target.files[0])} />

          <label>ID Proof</label>
          <input type="file" accept="image/*,.pdf" required onChange={(e) => setIdProof(e.target.files[0])} />

          <label>Qualification Certificate</label>
          <input type="file" accept="image/*,.pdf" required onChange={(e) => setQualificationDoc(e.target.files[0])} />
        </div>

        <button className="profile-btn" type="submit" disabled={loading}>
          {loading ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </div>
  );
}
