import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

export default function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem("user"));
   const [menuOpen, setMenuOpen] = useState(false);

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/");
  };

  

  return (
    <nav className="navbar" style={{ borderBottom: "1px solid #e5e7eb" }}>
      <div className="nav-container">
        <h2 className="logo" onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
          Tutor<span style={{color: "#f4b400"}}>Link</span>
        </h2>

        <div className={`nav-links ${menuOpen ? "active" : ""}`}>

          {/* Show Home and Tutors only for non-admin/tutor users */}
          {!(user && (user.role === "admin" || user.role === "tutor")) && (
            <>
              <Link to="/">Home</Link>
              <Link to="/tutors">Tutors</Link>
            </>
          )}

          {!user ? (
            <>
              <Link to="/login">Login</Link>
              <Link to="/register" className="btn-primary">Register</Link>
            </>
          ) : (
            <>
              {/* Back to public site for admin/tutor */}
              {(user.role === "admin" || user.role === "tutor") && (
                <Link to="/" className="btn-outline">Back to Site</Link>
              )}

              {user.role === "tutor" && (
                <button
                  onClick={() => navigate("/tutor/dashboard")}
                  className="btn-primary"
                >
                  My Dashboard
                </button>
              )}

              {user.role === "admin" && (
                <button
                  onClick={() => navigate("/admin/dashboard")}
                  className="btn-primary"
                >
                  Admin Dashboard
                </button>
              )}

              {user.role === "student" && user.profileCompleted && (
                <>
                  <button
                    onClick={() => navigate("/student/dashboard")}
                    className="btn-outline"
                    style={{ marginRight: 8 }}
                  >
                    Dashboard
                  </button>
                  <button
                    onClick={() => navigate("/profile")}
                    className="btn-primary"
                    style={{ marginRight: 8 }}
                  >
                    My Profile
                  </button>
                </>
              )}

              <button onClick={logout} className="btn-danger">
                Logout
              </button>
              {user.role === "student" && (
                <button
                  onClick={() => navigate("/student/dashboard")}
                  title={user.name}
                  style={{
                    marginLeft: 8,
                    width: 40,
                    height: 40,
                    borderRadius: "50%",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "#6c5ce7",
                    color: "#fff",
                    border: "none",
                    cursor: "pointer",
                  }}
                >
                  {user.name ? user.name.split(" ").map(n=>n[0]).slice(0,2).join("") : "S"}
                </button>
              )}
            </>
          )}
        </div>
        <div
          className={`hamburger ${menuOpen ? "active" : ""}`}
          onClick={() => setMenuOpen(!menuOpen)}
        >
          <span></span>
          <span></span>
          <span></span>
        </div>
      </div>
    </nav>
  );
}
