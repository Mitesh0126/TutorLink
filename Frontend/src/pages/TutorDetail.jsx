import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api/api";

export default function TutorDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tutor, setTutor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookingLoading, setBookingLoading] = useState(false);

  useEffect(() => {
    fetchTutorDetail();
  }, [id]);

  const fetchTutorDetail = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.get(`/api/tutors/${id}`);
      console.log("Tutor data fetched:", res.data);
      setTutor(res.data);
    } catch (err) {
      console.error("Error fetching tutor:", err.response?.status, err.response?.data);
      setError(err.response?.data?.message || "Failed to load tutor details");
      setTutor(null);
    } finally {
      setLoading(false);
    }
  };

  const bookTutor = async () => {
    // go to booking creation flow
    navigate(`/book/${tutor._id}`);
  };

  if (loading) {
    return (
      <div className="tutor-detail-container">
        <div className="loading-spinner">Loading tutor details...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tutor-detail-container">
        <div className="error-container">
          <h2>⚠️ Error</h2>
          <p>{error}</p>
          <button onClick={() => navigate("/tutors")}>Back to Tutors</button>
        </div>
      </div>
    );
  }

  if (!tutor) {
    return (
      <div className="tutor-detail-container">
        <div className="error-container">
          <p>Tutor not found</p>
          <button onClick={() => navigate("/tutors")}>Back to Tutors</button>
        </div>
      </div>
    );
  }

  return (
    <div className="tutor-detail-container">
      <button className="back-btn" onClick={() => navigate("/tutors")}>
        ← Back to Tutors
      </button>

      <div className="tutor-detail-card">
        {/* Header Section */}
        <div className="detail-header">
          {/* Profile Photo */}
          <div className="detail-photo-container">
            {tutor.profilePhotoUrl ? (
              <img 
                src={tutor.profilePhotoUrl} 
                alt={tutor.userId?.name || tutor.name} 
                className="detail-profile-photo"
                onError={(e) => {e.target.src = 'https://via.placeholder.com/300?text=No+Photo'}}
              />
            ) : (
              <div className="detail-photo-placeholder">
                <span className="placeholder-initial">
                  {(tutor.userId?.name || tutor.name || 'T')[0].toUpperCase()}
                </span>
              </div>
            )}
          </div>

          <div>
            <h1>{tutor.userId?.name || tutor.name}</h1>
            <p className="tutor-email">{tutor.userId?.email || tutor.email}</p>
          </div>
          <div className="price-badge">
            ₹{tutor.price}<span>/hr</span>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="detail-content">
          {/* Left Column */}
          <div className="detail-left">
            {/* Bio Section */}
            {tutor.bio && (
              <div className="detail-section">
                <h3>About Me</h3>
                <p className="bio-text">{tutor.bio}</p>
              </div>
            )}

            {/* Subjects Section */}
            {tutor.subjects && tutor.subjects.length > 0 && (
              <div className="detail-section">
                <h3>Subjects</h3>
                <div className="subjects-list">
                  {tutor.subjects.map((subject, idx) => (
                    <span key={idx} className="subject-tag">{subject}</span>
                  ))}
                </div>
              </div>
            )}

            {/* Sub-subjects Section */}
            {tutor.subSubjects && tutor.subSubjects.length > 0 && (
              <div className="detail-section">
                <h3>Specializations</h3>
                <div className="subjects-list">
                  {tutor.subSubjects.map((subj, idx) => (
                    <span key={idx} className="subject-tag secondary">{subj}</span>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right Column */}
          <div className="detail-right">
            <div className="info-card">
              <h3>Details</h3>
              
              {tutor.qualification && (
                <div className="info-item">
                  <span className="info-label">Qualification</span>
                  <span className="info-value">{tutor.qualification}</span>
                </div>
              )}

              {tutor.phone && (
                <div className="info-item">
                  <span className="info-label">Phone</span>
                  <span className="info-value">{tutor.phone}</span>
                </div>
              )}

              {tutor.address && (
                <div className="info-item">
                  <span className="info-label">Location</span>
                  <span className="info-value">{tutor.address}</span>
                </div>
              )}

              <div className="info-item">
                <span className="info-label">Hourly Rate</span>
                <span className="info-value" style={{ fontSize: '18px', fontWeight: '700', color: '#f4b400' }}>
                  ₹{tutor.price}/hour
                </span>
              </div>

              <button 
                className="book-now-btn" 
                onClick={bookTutor}
                disabled={bookingLoading}
              >
                {bookingLoading ? "Booking..." : "Book Now"}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
