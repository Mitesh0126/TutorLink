import { useEffect, useState } from "react";
import api from "../api/api";

export default function StudentProfile() {
  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(false);
  const user = JSON.parse(localStorage.getItem("user")) || {};

  useEffect(() => {
    fetchProfile();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProfile = async () => {
    if (!user._id) return;
    try {
      const res = await api.get(`/api/student-profile/profile/${user._id}`);
      setForm(res.data || {});
    } catch (err) {
      console.error("Failed to fetch student profile:", err);
    }
  };

  const handleSave = async () => {
    try {
      if (!user._id) return alert("Not authenticated");
      await api.put(`/api/student-profile/profile/${user._id}`, form);

      // mark user as profileCompleted so Navbar shows profile button
      try {
        const userRes = await api.put(`/api/auth/me`, { name: form.name, profileCompleted: true });
        if (userRes.data) localStorage.setItem("user", JSON.stringify(userRes.data));
      } catch (e) {
        console.warn("Could not update auth user:", e);
      }

      setEditing(false);
      alert("Profile updated");
    } catch (err) {
      console.error("Failed to update profile:", err);
      alert("Update failed");
    }
  };

  return (
    <div className="profile-card">
      <div className="profile-grid">
        <div className="profile-left">
          <div className="avatar-placeholder">{(form.name || user.name || 'S')[0].toUpperCase()}</div>
          <h2 className="profile-name">{form.name || user.name || 'Student'}</h2>
          <p className="profile-email">{form.email || user.email || ''}</p>
        </div>

        <div className="profile-right">
          <h3>Basic Info</h3>
          <div className="row">
            <input
              value={form.name || ""}
              disabled={!editing}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Full name"
              className="input-full"
            />
          </div>

          <div className="two-col">
            <input
              value={form.email || ""}
              disabled={!editing}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Email"
            />
            <input
              value={form.phone || ""}
              disabled={!editing}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone"
            />
          </div>

          <h3>Academic Info</h3>
          <div className="two-col">
            <input
              value={form.grade || ""}
              disabled={!editing}
              onChange={(e) => setForm({ ...form, grade: e.target.value })}
              placeholder="Grade"
            />
            <input
              value={form.school || ""}
              disabled={!editing}
              onChange={(e) => setForm({ ...form, school: e.target.value })}
              placeholder="School"
            />
          </div>

          <input
            value={Array.isArray(form.subjects) ? form.subjects.join(", ") : form.subjects || ""}
            disabled={!editing}
            onChange={(e) =>
              setForm({ ...form, subjects: e.target.value.split(",").map((s) => s.trim()) })
            }
            placeholder="Subjects (comma separated)"
          />

          <h3>Schedule</h3>
          <div className="two-col">
            <input
              value={form.preferredTime || ""}
              disabled={!editing}
              onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
              placeholder="Preferred Time"
            />
            <input
              value={form.timezone || ""}
              disabled={!editing}
              onChange={(e) => setForm({ ...form, timezone: e.target.value })}
              placeholder="Timezone"
            />
          </div>

          <div className="profile-actions">
            {!editing ? (
              <button className="btn-primary" onClick={() => setEditing(true)}>Edit Profile</button>
            ) : (
              <>
                <button className="btn-primary" onClick={handleSave}>Save</button>
                <button className="btn-outline" onClick={() => { setEditing(false); fetchProfile(); }}>Cancel</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
