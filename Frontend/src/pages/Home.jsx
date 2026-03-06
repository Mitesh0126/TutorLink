import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../api/api";

export default function Home() {
  const navigate = useNavigate();
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookings, setBookings] = useState([]);
  const user = JSON.parse(localStorage.getItem("user")) || null;

  useEffect(() => {
    fetchTutors();
    if (user && user.role === 'student') fetchBookings();
  }, []);

  const fetchTutors = async () => {
    try {
      const res = await api.get("/api/tutors");
      setTutors(res.data.slice(0, 3)); // Show only first 3 tutors
      setLoading(false);
    } catch (err) {
      console.error("Failed to fetch tutors:", err);
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      const res = await api.get('/api/bookings/student');
      setBookings(res.data || []);
    } catch (err) {
      console.error('Failed to fetch bookings:', err);
    }
  };

  return (
    <div className="home">

      {/* HERO */}
      <section className="hero">
        <h1>
          Learn From Expert Tutors
        </h1>

        <p>
          Book professional tutors anytime and boost your skills faster.
        </p>

        <div className="hero-buttons">
          <button onClick={() => navigate("/register")} className="btn-primary">
            Get Started
          </button>

          <button onClick={() => navigate("/tutors")} className="btn-outline">
            Browse Tutors
          </button>
        </div>
      </section>

      {/* FEATURED TUTORS */}
      <section className="featured-tutors">
        <h2>Featured Tutors</h2>

        {loading ? (
          <p style={{ textAlign: 'center' }}>Loading tutors...</p>
        ) : tutors.length > 0 ? (
          <>
            <div className="tutors-grid">
              {tutors.map(tutor => (
                <div key={tutor._id} className="tutor-card">
                  {/* Profile Photo */}
                  <div className="tutor-photo-container">
                    {tutor.profilePhotoUrl ? (
                      <img
                        src={tutor.profilePhotoUrl}
                        alt={tutor.name || tutor.userId?.name}
                        className="tutor-profile-photo"
                        onError={(e) => { e.target.style.display = 'none' }}
                      />
                    ) : (
                      <div className="tutor-photo-placeholder">
                        <span className="placeholder-initial">
                          {(tutor.name || tutor.userId?.name || 'T')[0].toUpperCase()}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="tutor-header">
                    <h3>{tutor.name || tutor.userId?.name}</h3>
                    <span className="tutor-rating">Expert</span>
                  </div>

                  <p className="tutor-bio">{tutor.bio || "Expert tutor ready to help you learn"}</p>

                  <div className="tutor-info">
                    {tutor.subjects && tutor.subjects.length > 0 && (
                      <div className="quick-item">
                        <span className="quick-label">Subjects:</span>
                        <span className="quick-value">{tutor.subjects.slice(0, 2).join(", ")}</span>
                      </div>
                    )}

                    <div className="quick-item">
                      <span className="quick-label">Rate:</span>
                      <span className="quick-value price">₹{tutor.price}/hr</span>
                    </div>

                    {tutor.qualification && (
                      <div className="quick-item">
                        <span className="quick-label">Qualification:</span>
                        <span className="quick-value">{tutor.qualification}</span>
                      </div>
                    )}
                  </div>

                  <button
                    className="book-btn"
                    onClick={() => navigate(`/tutors/${tutor._id}`)}
                  >
                    View Profile →
                  </button>
                </div>
              ))}
            </div>

            <div style={{ textAlign: 'center', marginTop: '40px' }}>
              <button
                className="btn-primary"
                onClick={() => navigate("/tutors")}
                style={{ fontSize: '16px', padding: '12px 32px' }}
              >
                View All Tutors →
              </button>
            </div>
          </>
        ) : (
          <p style={{ textAlign: 'center' }}>No tutors available yet.</p>
        )}
      </section>

      {/* FEATURES */}
      <section className="steps" style={{ padding: "3rem", textAlign: "center" }}>

        <h3 style={{ fontSize: "2rem" }}>How it works</h3>
        <div className="features">
          <div className="feature-card">
            <h3>Expert Tutors</h3>
            <p>Verified teachers with real experience.</p>
          </div>

          <div className="feature-card">
            <h3>Quick Booking</h3>
            <p>Book sessions in seconds with one click.</p>
          </div>

          <div className="feature-card">
            <h3>Online Learning</h3>
            <p>Learn from anywhere comfortably.</p>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <div className="cta-left">
          <img src="/2.png" alt="" />
        </div>
        <div className="cta-right">
          <h2>Start Learning with the Right Tutor</h2>
          <p>
            Get personalized support from expert tutors and improve your
            performance with confidence.
          </p>
          <button
            className="btn-primary"
            onClick={() => navigate("/register")}
          >
            Join Now
          </button></div>
      </section>

      {/* MY BOOKINGS (shown for logged-in students) */}
      {user && user.role === 'student' && (
        <section className="my-bookings">
          <h2>My Bookings</h2>
          {bookings.length === 0 ? (
            <p>No bookings yet. <button className="btn-primary" onClick={() => navigate('/tutors')}>Book a class</button></p>
          ) : (
            <div className="bookings-grid">
              {bookings.map((b) => (
                <div key={b._id} className="booking-card">
                  <div className="booking-header">
                    <strong>{b.tutorId?.name || b.tutorName || 'Tutor'}</strong>
                    <span className={`status ${b.status}`}>{b.status}</span>
                  </div>
                  <div className="booking-body">
                    <div><strong>Date:</strong> {b.date ? new Date(b.date).toLocaleString() : '—'}</div>
                    <div><strong>Time:</strong> {b.time || b.timeSlot || '—'}</div>
                    <div><strong>Amount:</strong> ₹{b.amount || b.price || '—'}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <footer className="footer">
        <div className="footer-container">

          <div className="footer-brand">
            <h3>TutorLink</h3>
            <p>
              Connecting students with expert tutors for personalized learning
              anytime, anywhere.
            </p>
          </div>

          <div className="footer-links">
            <h4>Platform</h4>
            <a href="#">Find a Tutor</a>
            <a href="#">Become a Tutor</a>
            <a href="#">Subjects</a>
            <a href="#">Pricing</a>
          </div>

          <div className="footer-links">
            <h4>Company</h4>
            <a href="#">About Us</a>
            <a href="#">Careers</a>
            <a href="#">Blog</a>
            <a href="#">Contact</a>
          </div>

          <div className="footer-links">
            <h4>Support</h4>
            <a href="#">Help Center</a>
            <a href="#">FAQs</a>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
          </div>

        </div>

        <div className="footer-bottom">
          © 2026 TutorLink. All rights reserved.
        </div>
      </footer>

    </div>
  );
}
