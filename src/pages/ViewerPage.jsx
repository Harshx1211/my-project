import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

function ViewerPage() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    instituteCode: "",
    userType: "",
    branch: "",
    year: "",
    section: "",
    facultyId: ""
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [timetableData, setTimetableData] = useState(null);

  // Mock data for demo purposes
  const mockBranches = {
    school: ["Grade 1", "Grade 2", "Grade 3", "Grade 4", "Grade 5", "Grade 6", "Grade 7", "Grade 8", "Grade 9", "Grade 10", "Grade 11 Science", "Grade 11 Commerce", "Grade 12 Science", "Grade 12 Commerce"],
    college: ["Computer Science", "Information Technology", "Electronics", "Mechanical", "Civil", "Electrical", "Chemical", "Biotechnology"]
  };

  const mockSections = ["A", "B", "C", "D"];
  const mockYears = ["First Year", "Second Year", "Third Year", "Fourth Year"];

  // Mock timetable data
  const mockTimetable = {
    Monday: [
      { time: "9:00-10:00", subject: "Mathematics", teacher: "Dr. Smith", room: "101" },
      { time: "10:00-11:00", subject: "Physics", teacher: "Prof. Johnson", room: "Lab A" },
      { time: "11:00-11:15", subject: "Break", teacher: "", room: "" },
      { time: "11:15-12:15", subject: "Chemistry", teacher: "Dr. Wilson", room: "Lab B" },
      { time: "12:15-1:15", subject: "English", teacher: "Ms. Davis", room: "102" },
      { time: "1:15-2:00", subject: "Lunch Break", teacher: "", room: "" },
      { time: "2:00-3:00", subject: "Computer Science", teacher: "Mr. Brown", room: "Computer Lab" }
    ],
    Tuesday: [
      { time: "9:00-10:00", subject: "Physics", teacher: "Prof. Johnson", room: "Lab A" },
      { time: "10:00-11:00", subject: "Mathematics", teacher: "Dr. Smith", room: "101" },
      { time: "11:00-11:15", subject: "Break", teacher: "", room: "" },
      { time: "11:15-12:15", subject: "English", teacher: "Ms. Davis", room: "102" },
      { time: "12:15-1:15", subject: "Chemistry", teacher: "Dr. Wilson", room: "Lab B" },
      { time: "1:15-2:00", subject: "Lunch Break", teacher: "", room: "" },
      { time: "2:00-3:00", subject: "Physical Education", teacher: "Mr. Garcia", room: "Playground" }
    ]
    // Add more days as needed
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear specific error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const validateStep1 = () => {
    const newErrors = {};
    
    if (!formData.instituteCode.trim()) {
      newErrors.instituteCode = "Institute code is required";
    }
    
    if (!formData.userType) {
      newErrors.userType = "Please select user type";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    
    if (formData.userType === "student") {
      if (!formData.branch) {
        newErrors.branch = "Please select your class/branch";
      }
      if (formData.userType === "student" && formData.branch && mockBranches.college.includes(formData.branch) && !formData.year) {
        newErrors.year = "Please select your year";
      }
      if (!formData.section) {
        newErrors.section = "Please select your section";
      }
    } else if (formData.userType === "faculty") {
      if (!formData.facultyId.trim()) {
        newErrors.facultyId = "Faculty ID is required";
      }
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleViewTimetable = async (e) => {
    e.preventDefault();
    if (!validateStep2()) {
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In real implementation, fetch timetable from backend
      setTimetableData(mockTimetable);
      setStep(3);
    } catch (error) {
      setErrors({ general: "Failed to load timetable. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const renderStep1 = () => (
    <form onSubmit={handleStep1Submit} className="auth-form">
      {errors.general && (
        <div className="error-message general-error">
          {errors.general}
        </div>
      )}

      <div className="form-group">
        <label htmlFor="instituteCode">Institute Code</label>
        <input
          id="instituteCode"
          name="instituteCode"
          type="text"
          placeholder="Enter your institute code"
          value={formData.instituteCode}
          onChange={handleInputChange}
          className={errors.instituteCode ? "error" : ""}
          disabled={loading}
        />
        {errors.instituteCode && (
          <span className="error-message">{errors.instituteCode}</span>
        )}
        <small style={{color: '#666', fontSize: '0.875rem'}}>
          Get the institute code from your admin or notice board
        </small>
      </div>

      <div className="form-group">
        <label htmlFor="userType">I am a</label>
        <select
          id="userType"
          name="userType"
          value={formData.userType}
          onChange={handleInputChange}
          className={errors.userType ? "error" : ""}
          disabled={loading}
        >
          <option value="">Select user type</option>
          <option value="student">Student</option>
          <option value="faculty">Faculty/Teacher</option>
        </select>
        {errors.userType && (
          <span className="error-message">{errors.userType}</span>
        )}
      </div>

      <button type="submit" className="auth-button" disabled={loading}>
        Next: Select Details
      </button>
    </form>
  );

  const renderStep2 = () => (
    <form onSubmit={handleViewTimetable} className="auth-form">
      {formData.userType === "student" && (
        <>
          <div className="form-group">
            <label htmlFor="branch">Class/Branch</label>
            <select
              id="branch"
              name="branch"
              value={formData.branch}
              onChange={handleInputChange}
              className={errors.branch ? "error" : ""}
              disabled={loading}
            >
              <option value="">Select your class/branch</option>
              {mockBranches.school.map(branch => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
              {mockBranches.college.map(branch => (
                <option key={branch} value={branch}>{branch}</option>
              ))}
            </select>
            {errors.branch && <span className="error-message">{errors.branch}</span>}
          </div>

          {formData.branch && mockBranches.college.includes(formData.branch) && (
            <div className="form-group">
              <label htmlFor="year">Year</label>
              <select
                id="year"
                name="year"
                value={formData.year}
                onChange={handleInputChange}
                className={errors.year ? "error" : ""}
                disabled={loading}
              >
                <option value="">Select your year</option>
                {mockYears.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
              {errors.year && <span className="error-message">{errors.year}</span>}
            </div>
          )}

          <div className="form-group">
            <label htmlFor="section">Section</label>
            <select
              id="section"
              name="section"
              value={formData.section}
              onChange={handleInputChange}
              className={errors.section ? "error" : ""}
              disabled={loading}
            >
              <option value="">Select your section</option>
              {mockSections.map(section => (
                <option key={section} value={section}>Section {section}</option>
              ))}
            </select>
            {errors.section && <span className="error-message">{errors.section}</span>}
          </div>
        </>
      )}

      {formData.userType === "faculty" && (
        <div className="form-group">
          <label htmlFor="facultyId">Faculty ID</label>
          <input
            id="facultyId"
            name="facultyId"
            type="text"
            placeholder="Enter your faculty ID"
            value={formData.facultyId}
            onChange={handleInputChange}
            className={errors.facultyId ? "error" : ""}
            disabled={loading}
          />
          {errors.facultyId && <span className="error-message">{errors.facultyId}</span>}
        </div>
      )}

      <div className="flex gap-2">
        <button 
          type="button" 
          className="secondary-button" 
          onClick={() => setStep(1)}
          disabled={loading}
        >
          Back
        </button>
        <button 
          type="submit" 
          className="auth-button"
          disabled={loading}
          style={{flex: 1}}
        >
          {loading ? (
            <>
              <span className="loading-spinner"></span>
              Loading Timetable...
            </>
          ) : (
            "View My Timetable"
          )}
        </button>
      </div>
    </form>
  );

  const renderTimetable = () => (
    <div className="timetable-container">
      <div className="timetable-header" style={{marginBottom: '2rem', textAlign: 'center'}}>
        <h3>Your Timetable</h3>
        <p style={{color: '#666', marginBottom: '1rem'}}>
          {formData.userType === "student" ? 
            `${formData.branch} - Section ${formData.section}${formData.year ? ` (${formData.year})` : ''}` :
            `Faculty ID: ${formData.facultyId}`
          }
        </p>
        <div className="flex gap-2 justify-center">
          <button 
            className="secondary-button"
            onClick={() => window.print()}
          >
            Print Timetable
          </button>
          <button 
            className="secondary-button"
            onClick={() => {
              // Mock download functionality
              alert("Download feature will be implemented with actual PDF generation");
            }}
          >
            Download PDF
          </button>
        </div>
      </div>

      <table className="timetable-table">
        <thead>
          <tr>
            <th style={{width: '120px'}}>Time</th>
            <th>Monday</th>
            <th>Tuesday</th>
            <th>Wednesday</th>
            <th>Thursday</th>
            <th>Friday</th>
            <th>Saturday</th>
          </tr>
        </thead>
        <tbody>
          {mockTimetable.Monday.map((slot, index) => (
            <tr key={index}>
              <td style={{fontWeight: 'bold', backgroundColor: '#f8f9fa'}}>
                {slot.time}
              </td>
              <td>
                <div className={`timetable-slot ${slot.subject === 'Break' || slot.subject === 'Lunch Break' ? 'break-slot' : slot.room && slot.room.includes('Lab') ? 'lab-slot' : 'subject-slot'}`}>
                  <div style={{fontWeight: 'bold'}}>{slot.subject}</div>
                  {slot.teacher && <div style={{fontSize: '0.8rem'}}>{slot.teacher}</div>}
                  {slot.room && <div style={{fontSize: '0.8rem'}}>{slot.room}</div>}
                </div>
              </td>
              <td>
                <div className={`timetable-slot ${mockTimetable.Tuesday[index]?.subject === 'Break' || mockTimetable.Tuesday[index]?.subject === 'Lunch Break' ? 'break-slot' : mockTimetable.Tuesday[index]?.room && mockTimetable.Tuesday[index]?.room.includes('Lab') ? 'lab-slot' : 'subject-slot'}`}>
                  <div style={{fontWeight: 'bold'}}>{mockTimetable.Tuesday[index]?.subject || '-'}</div>
                  {mockTimetable.Tuesday[index]?.teacher && <div style={{fontSize: '0.8rem'}}>{mockTimetable.Tuesday[index]?.teacher}</div>}
                  {mockTimetable.Tuesday[index]?.room && <div style={{fontSize: '0.8rem'}}>{mockTimetable.Tuesday[index]?.room}</div>}
                </div>
              </td>
              {/* Repeat for other days - for demo showing Monday pattern */}
              <td><div className="timetable-slot subject-slot">Similar classes...</div></td>
              <td><div className="timetable-slot subject-slot">Similar classes...</div></td>
              <td><div className="timetable-slot subject-slot">Similar classes...</div></td>
              <td><div className="timetable-slot subject-slot">Similar classes...</div></td>
            </tr>
          ))}
        </tbody>
      </table>

      <div style={{marginTop: '2rem', textAlign: 'center'}}>
        <button 
          className="auth-button" 
          onClick={() => {
            setStep(1);
            setFormData({
              instituteCode: "",
              userType: "",
              branch: "",
              year: "",
              section: "",
              facultyId: ""
            });
            setTimetableData(null);
          }}
          style={{marginRight: '1rem'}}
        >
          View Another Timetable
        </button>
        <button 
          className="secondary-button" 
          onClick={() => navigate("/")}
        >
          Back to Home
        </button>
      </div>
    </div>
  );

  return (
    <div className="page-container">
      <div className="auth-card" style={step === 3 ? {maxWidth: '1000px'} : {}}>
        <div className="auth-header">
          <h2>View Timetables</h2>
          <p>
            {step === 1 && "Enter your institute code to get started"}
            {step === 2 && "Select your details to view your timetable"}
            {step === 3 && "Your personalized timetable"}
          </p>
        </div>

        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderTimetable()}

        {step < 3 && (
          <div className="auth-links">
            <p className="link-text">
              Need admin access?{" "}
              <span 
                className="link-span"
                onClick={() => navigate("/admin-login")}
              >
                Admin Login
              </span>
            </p>
            
            <p className="link-text">
              <span 
                className="link-span"
                onClick={() => navigate("/")}
              >
                ← Back to Home
              </span>
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ViewerPage;