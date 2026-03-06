import { useEffect, useState } from "react"; 
import { useNavigate } from "react-router-dom";
import api from "../api/api";

export default function Tutors() {
  const navigate = useNavigate();
  const [tutors, setTutors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchTutors();
  }, []);

  const fetchTutors = async () => {
    try {
      setLoading(true);
      const res = await api.get("/api/tutors");
      setTutors(res.data);
      setError(null);
    } catch (err) {
      console.error("Failed to fetch tutors:", err);
      setError("Failed to load tutors. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="tutors-page-container">
        <div className="loading-spinner">Loading tutors...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="tutors-page-container">
        <div className="error-message">
          <p>{error}</p>
          <button onClick={fetchTutors}>Retry</button>
        </div>
      </div>
    );
  }

  return (
    <div className="tutors-page-container" style={{padding: "2rem", height: "90vh"}}>
      <div className="tutors-header" style={{paddingBottom: "2rem"}}>
        <h1>All Tutors</h1>
        <p>Choose from our verified expert tutors and start learning today</p>
      </div>

      {tutors.length === 0 ? (
        <div className="no-tutors">
          <p>No tutors available at the moment. Please check back later!</p>
        </div>
      ) : (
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
                    onError={(e) => {e.target.style.display = 'none'}}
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
      )}
    </div>
  );
}
