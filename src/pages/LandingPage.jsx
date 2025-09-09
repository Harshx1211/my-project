import React from "react";
import { useNavigate } from "react-router-dom";

function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="page-container">
      <div className="landing-hero">
        <h1>Smart Classroom & Timetable Scheduler</h1>
        <p>
          Streamline your educational institute's scheduling with our intelligent 
          timetable management system. Create optimized schedules, manage resources, 
          and provide seamless access to students and faculty.
        </p>
        
        <div className="role-buttons">
          <div 
            className="role-card"
            onClick={() => navigate("/admin-login")}
          >
            <h3>Admin Access</h3>
            <p>
              Create and manage timetables, configure institute settings, 
              and oversee scheduling operations.
            </p>
          </div>
          
          <div 
            className="role-card"
            onClick={() => navigate("/viewer")}
          >
            <h3>View Timetables</h3>
            <p>
              Access your class schedules, view faculty timetables, 
              and download your personalized schedule.
            </p>
          </div>
        </div>
        
        <div style={{ marginTop: '3rem', color: '#666', fontSize: '0.9rem' }}>
          <p>Supporting Schools, Colleges, and Universities</p>
        </div>
      </div>
    </div>
  );
}

export default LandingPage;