import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/api";

export default function Login() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);


  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { email, password } = form;
      const res = await api.post("/api/auth/login", { email, password });

      const { token, user } = res.data;

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      // role-based redirect
      if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else if (user.role === "tutor") {
        // Check if tutor profile is complete (profileCompleted set after submission)
        if (user.profileCompleted === true) {
          navigate("/tutor/dashboard");
        } else {
          navigate("/complete-profile");
        }
      } else {
        navigate("/tutors"); // student - view all tutors
      }

    } catch (err) {
      setError(err.response?.data || "Login failed");
    } finally {
      setLoading(false);
    }
  };

// console.log("LOGIN USER:", user);


  return (
    <div className="login-wrapper">
      <form className="login-card" onSubmit={handleLogin}>

        <h2>Welcome Back 👋</h2>
        <p className="subtitle">Login to continue learning</p>

        {error && <p className="login-error">{error}</p>}

        <input
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(e) =>
            setForm({ ...form, password: e.target.value })
          }
          required
        />

        <button
          type="submit"
          className="login-btn"
          disabled={loading}
        >
          {loading ? "Logging in..." : "Login"}
        </button>

        <p className="switch-text">
          Don’t have an account?{" "}
          <Link to="/register">Register</Link>
        </p>

      </form>
    </div>
  );
}
