import React, { useState, useEffect } from "react";
import { auth } from "../firebase";
import { signOut } from "firebase/auth";
import { useNavigate } from "react-router-dom";

function AdminDashboard() {
  const navigate = useNavigate();
  const [currentInstitute, setCurrentInstitute] = useState(null);
  const [activeTab, setActiveTab] = useState("overview");
  const [setupProgress, setSetupProgress] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [instituteData, setInstituteData] = useState({
    academicYear: "",
    startDate: "",
    endDate: "",
    workingDays: [],
    timeSlots: [],
    departments: [],
    classrooms: [],
    faculty: [],
    subjects: []
  });

  useEffect(() => {
    // Get institute info from localStorage
    const institute = localStorage.getItem('currentInstitute');
    if (institute) {
      setCurrentInstitute(JSON.parse(institute));
    }

    // Calculate setup progress
    calculateSetupProgress();

    // Mock notifications
    setNotifications([
      { id: 1, type: "info", message: "Welcome to your admin dashboard!" },
      { id: 2, type: "warning", message: "Complete institute setup to start creating timetables" }
    ]);
  }, []);

  const calculateSetupProgress = () => {
    let completed = 0;
    const total = 6; // Total setup steps

    if (instituteData.academicYear) completed++;
    if (instituteData.workingDays.length > 0) completed++;
    if (instituteData.timeSlots.length > 0) completed++;
    if (instituteData.departments.length > 0) completed++;
    if (instituteData.classrooms.length > 0) completed++;
    if (instituteData.faculty.length > 0) completed++;

    setSetupProgress((completed / total) * 100);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      localStorage.removeItem('currentInstitute');
      navigate("/");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleInputChange = (e, category) => {
    const { name, value } = e.target;
    setInstituteData(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [name]: value
      }
    }));
  };

  const addArrayItem = (category, item) => {
    setInstituteData(prev => ({
      ...prev,
      [category]: [...prev[category], item]
    }));
  };

  const removeArrayItem = (category, index) => {
    setInstituteData(prev => ({
      ...prev,
      [category]: prev[category].filter((_, i) => i !== index)
    }));
  };

  const renderOverview = () => (
    <div className="dashboard-grid">
      <div className="dashboard-card">
        <h3>Institute Setup</h3>
        <div className="progress-bar">
          <div 
            className="progress-fill" 
            style={{width: `${setupProgress}%`}}
          ></div>
        </div>
        <p>{Math.round(setupProgress)}% Complete</p>
        <button 
          className="secondary-button mt-2"
          onClick={() => setActiveTab("setup")}
        >
          Continue Setup
        </button>
      </div>

      <div className="dashboard-card">
        <h3>Quick Stats</h3>
        <div style={{display: 'flex', flexDirection: 'column', gap: '1rem'}}>
          <div style={{display: 'flex', justifyContent: 'space-between'}}>
            <span>Departments:</span>
            <strong>{instituteData.departments.length}</strong>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between'}}>
            <span>Faculty:</span>
            <strong>{instituteData.faculty.length}</strong>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between'}}>
            <span>Classrooms:</span>
            <strong>{instituteData.classrooms.length}</strong>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between'}}>
            <span>Subjects:</span>
            <strong>{instituteData.subjects.length}</strong>
          </div>
        </div>
      </div>

      <div className="dashboard-card">
        <h3>Timetable Status</h3>
        <p style={{color: '#f57c00'}}>Not Generated</p>
        <button 
          className="auth-button mt-2"
          onClick={() => setActiveTab("generate")}
          disabled={setupProgress < 100}
        >
          {setupProgress < 100 ? "Complete Setup First" : "Generate Timetable"}
        </button>
      </div>

      <div className="dashboard-card">
        <h3>Recent Activity</h3>
        <div style={{display: 'flex', flexDirection: 'column', gap: '0.5rem'}}>
          <p style={{fontSize: '0.9rem', color: '#666'}}>Account created</p>
          <p style={{fontSize: '0.9rem', color: '#666'}}>Institute profile updated</p>
          <p style={{fontSize: '0.9rem', color: '#666'}}>Setup in progress</p>
        </div>
      </div>
    </div>
  );

  const renderSetup = () => (
    <div style={{maxWidth: '800px'}}>
      <div className="dashboard-card">
        <h3>Academic Year Setup</h3>
        <div className="form-row">
          <div className="form-group">
            <label>Academic Year</label>
            <input
              type="text"
              name="academicYear"
              placeholder="e.g., 2024-2025"
              value={instituteData.academicYear}
              onChange={(e) => setInstituteData(prev => ({...prev, academicYear: e.target.value}))}
            />
          </div>
          <div className="form-group">
            <label>Start Date</label>
            <input
              type="date"
              name="startDate"
              value={instituteData.startDate}
              onChange={(e) => setInstituteData(prev => ({...prev, startDate: e.target.value}))}
            />
          </div>
          <div className="form-group">
            <label>End Date</label>
            <input
              type="date"
              name="endDate"
              value={instituteData.endDate}
              onChange={(e) => setInstituteData(prev => ({...prev, endDate: e.target.value}))}
            />
          </div>
        </div>
      </div>

      <div className="dashboard-card">
        <h3>Working Days</h3>
        <div style={{display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem'}}>
          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'].map(day => (
            <label key={day} style={{display: 'flex', alignItems: 'center', gap: '0.5rem'}}>
              <input
                type="checkbox"
                checked={instituteData.workingDays.includes(day)}
                onChange={(e) => {
                  if (e.target.checked) {
                    addArrayItem('workingDays', day);
                  } else {
                    const index = instituteData.workingDays.indexOf(day);
                    if (index > -1) removeArrayItem('workingDays', index);
                  }
                }}
              />
              {day}
            </label>
          ))}
        </div>
      </div>

      <DepartmentSection 
        departments={instituteData.departments}
        onAdd={(dept) => addArrayItem('departments', dept)}
        onRemove={(index) => removeArrayItem('departments', index)}
      />

      <ClassroomSection 
        classrooms={instituteData.classrooms}
        onAdd={(classroom) => addArrayItem('classrooms', classroom)}
        onRemove={(index) => removeArrayItem('classrooms', index)}
      />

      <FacultySection 
        faculty={instituteData.faculty}
        departments={instituteData.departments}
        onAdd={(faculty) => addArrayItem('faculty', faculty)}
        onRemove={(index) => removeArrayItem('faculty', index)}
      />

      <SubjectSection 
        subjects={instituteData.subjects}
        departments={instituteData.departments}
        onAdd={(subject) => addArrayItem('subjects', subject)}
        onRemove={(index) => removeArrayItem('subjects', index)}
      />
    </div>
  );

  const renderGenerate = () => (
    <div className="dashboard-card" style={{maxWidth: '600px'}}>
      <h3>Generate Timetable</h3>
      {setupProgress < 100 ? (
        <div>
          <p style={{color: '#e74c3c', marginBottom: '1rem'}}>
            Please complete the institute setup before generating timetables.
          </p>
          <button 
            className="secondary-button"
            onClick={() => setActiveTab("setup")}
          >
            Go to Setup
          </button>
        </div>
      ) : (
        <div>
          <p style={{marginBottom: '2rem'}}>
            Your institute setup is complete. You can now generate optimized timetables.
          </p>
          <div className="form-group" style={{marginBottom: '2rem'}}>
            <label>Timetable Type</label>
            <select defaultValue="">
              <option value="">Select timetable type</option>
              <option value="weekly">Weekly Timetable</option>
              <option value="monthly">Monthly Timetable</option>
              <option value="semester">Semester Timetable</option>
            </select>
          </div>
          <div className="flex gap-2">
            <button className="auth-button">Generate Timetable</button>
            <button className="secondary-button">Preview Settings</button>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="dashboard-container">
      {/* Header */}
      <div className="dashboard-header">
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
          <div>
            <h1>Admin Dashboard</h1>
            <p>
              {currentInstitute ? 
                `Welcome to ${currentInstitute.name} (${currentInstitute.code})` : 
                'Welcome to your institute dashboard'
              }
            </p>
          </div>
          <div style={{display: 'flex', gap: '1rem', alignItems: 'center'}}>
            <button 
              className="secondary-button"
              onClick={() => navigate("/viewer")}
            >
              View Timetables
            </button>
            <button 
              className="link-button"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      {notifications.length > 0 && (
        <div style={{marginBottom: '2rem'}}>
          {notifications.map(notification => (
            <div 
              key={notification.id}
              className={notification.type === 'warning' ? 'general-error' : 'success-message'}
              style={{marginBottom: '1rem'}}
            >
              {notification.message}
            </div>
          ))}
        </div>
      )}

      {/* Navigation Tabs */}
      <div style={{marginBottom: '2rem'}}>
        <div style={{display: 'flex', gap: '0', borderBottom: '2px solid #e1e8ed'}}>
          {[
            {key: 'overview', label: 'Overview'},
            {key: 'setup', label: 'Institute Setup'},
            {key: 'generate', label: 'Generate Timetable'},
            {key: 'manage', label: 'Manage Users'},
            {key: 'settings', label: 'Settings'}
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '1rem 2rem',
                border: 'none',
                background: activeTab === tab.key ? '#4A90E2' : 'transparent',
                color: activeTab === tab.key ? 'white' : '#666',
                cursor: 'pointer',
                borderRadius: '8px 8px 0 0',
                fontWeight: '500'
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'overview' && renderOverview()}
        {activeTab === 'setup' && renderSetup()}
        {activeTab === 'generate' && renderGenerate()}
        {activeTab === 'manage' && <ManageUsersTab />}
        {activeTab === 'settings' && <SettingsTab />}
      </div>
    </div>
  );
}

// Department Section Component
const DepartmentSection = ({ departments, onAdd, onRemove }) => {
  const [newDept, setNewDept] = useState({ name: "", code: "", type: "" });

  const handleAdd = () => {
    if (newDept.name && newDept.code) {
      onAdd({...newDept, id: Date.now()});
      setNewDept({ name: "", code: "", type: "" });
    }
  };

  return (
    <div className="dashboard-card">
      <h3>Departments/Classes</h3>
      <div className="form-row" style={{marginBottom: '1rem'}}>
        <div className="form-group">
          <label>Department Name</label>
          <input
            type="text"
            placeholder="e.g., Computer Science"
            value={newDept.name}
            onChange={(e) => setNewDept(prev => ({...prev, name: e.target.value}))}
          />
        </div>
        <div className="form-group">
          <label>Code</label>
          <input
            type="text"
            placeholder="e.g., CS"
            value={newDept.code}
            onChange={(e) => setNewDept(prev => ({...prev, code: e.target.value}))}
          />
        </div>
        <div className="form-group">
          <label>Type</label>
          <select
            value={newDept.type}
            onChange={(e) => setNewDept(prev => ({...prev, type: e.target.value}))}
          >
            <option value="">Select type</option>
            <option value="academic">Academic</option>
            <option value="practical">Practical</option>
            <option value="research">Research</option>
          </select>
        </div>
      </div>
      <button className="secondary-button" onClick={handleAdd}>Add Department</button>
      
      {departments.length > 0 && (
        <div style={{marginTop: '1rem'}}>
          {departments.map((dept, index) => (
            <div key={dept.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', backgroundColor: '#f8f9fa', marginBottom: '0.5rem', borderRadius: '4px'}}>
              <span>{dept.name} ({dept.code})</span>
              <button 
                onClick={() => onRemove(index)}
                style={{background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer'}}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Classroom Section Component
const ClassroomSection = ({ classrooms, onAdd, onRemove }) => {
  const [newRoom, setNewRoom] = useState({ name: "", capacity: "", type: "", equipment: "" });

  const handleAdd = () => {
    if (newRoom.name && newRoom.capacity) {
      onAdd({...newRoom, id: Date.now()});
      setNewRoom({ name: "", capacity: "", type: "", equipment: "" });
    }
  };

  return (
    <div className="dashboard-card">
      <h3>Classrooms & Labs</h3>
      <div className="form-row" style={{marginBottom: '1rem'}}>
        <div className="form-group">
          <label>Room Name/Number</label>
          <input
            type="text"
            placeholder="e.g., Room 101"
            value={newRoom.name}
            onChange={(e) => setNewRoom(prev => ({...prev, name: e.target.value}))}
          />
        </div>
        <div className="form-group">
          <label>Capacity</label>
          <input
            type="number"
            placeholder="e.g., 40"
            value={newRoom.capacity}
            onChange={(e) => setNewRoom(prev => ({...prev, capacity: e.target.value}))}
          />
        </div>
        <div className="form-group">
          <label>Type</label>
          <select
            value={newRoom.type}
            onChange={(e) => setNewRoom(prev => ({...prev, type: e.target.value}))}
          >
            <option value="">Select type</option>
            <option value="classroom">Classroom</option>
            <option value="lab">Laboratory</option>
            <option value="auditorium">Auditorium</option>
            <option value="library">Library</option>
          </select>
        </div>
      </div>
      <button className="secondary-button" onClick={handleAdd}>Add Room</button>
      
      {classrooms.length > 0 && (
        <div style={{marginTop: '1rem'}}>
          {classrooms.map((room, index) => (
            <div key={room.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', backgroundColor: '#f8f9fa', marginBottom: '0.5rem', borderRadius: '4px'}}>
              <span>{room.name} (Capacity: {room.capacity})</span>
              <button 
                onClick={() => onRemove(index)}
                style={{background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer'}}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Faculty Section Component
const FacultySection = ({ faculty, departments, onAdd, onRemove }) => {
  const [newFaculty, setNewFaculty] = useState({ 
    name: "", 
    email: "", 
    department: "", 
    designation: "",
    subjects: []
  });

  const handleAdd = () => {
    if (newFaculty.name && newFaculty.email && newFaculty.department) {
      onAdd({...newFaculty, id: Date.now()});
      setNewFaculty({ name: "", email: "", department: "", designation: "", subjects: [] });
    }
  };

  return (
    <div className="dashboard-card">
      <h3>Faculty Members</h3>
      <div className="form-row" style={{marginBottom: '1rem'}}>
        <div className="form-group">
          <label>Faculty Name</label>
          <input
            type="text"
            placeholder="e.g., Dr. John Smith"
            value={newFaculty.name}
            onChange={(e) => setNewFaculty(prev => ({...prev, name: e.target.value}))}
          />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            placeholder="john.smith@institute.edu"
            value={newFaculty.email}
            onChange={(e) => setNewFaculty(prev => ({...prev, email: e.target.value}))}
          />
        </div>
        <div className="form-group">
          <label>Department</label>
          <select
            value={newFaculty.department}
            onChange={(e) => setNewFaculty(prev => ({...prev, department: e.target.value}))}
          >
            <option value="">Select department</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.code}>{dept.name}</option>
            ))}
          </select>
        </div>
      </div>
      <button className="secondary-button" onClick={handleAdd}>Add Faculty</button>
      
      {faculty.length > 0 && (
        <div style={{marginTop: '1rem'}}>
          {faculty.map((member, index) => (
            <div key={member.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', backgroundColor: '#f8f9fa', marginBottom: '0.5rem', borderRadius: '4px'}}>
              <span>{member.name} - {member.department}</span>
              <button 
                onClick={() => onRemove(index)}
                style={{background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer'}}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Subject Section Component
const SubjectSection = ({ subjects, departments, onAdd, onRemove }) => {
  const [newSubject, setNewSubject] = useState({ 
    name: "", 
    code: "", 
    department: "", 
    credits: "",
    type: ""
  });

  const handleAdd = () => {
    if (newSubject.name && newSubject.code && newSubject.department) {
      onAdd({...newSubject, id: Date.now()});
      setNewSubject({ name: "", code: "", department: "", credits: "", type: "" });
    }
  };

  return (
    <div className="dashboard-card">
      <h3>Subjects</h3>
      <div className="form-row" style={{marginBottom: '1rem'}}>
        <div className="form-group">
          <label>Subject Name</label>
          <input
            type="text"
            placeholder="e.g., Data Structures"
            value={newSubject.name}
            onChange={(e) => setNewSubject(prev => ({...prev, name: e.target.value}))}
          />
        </div>
        <div className="form-group">
          <label>Subject Code</label>
          <input
            type="text"
            placeholder="e.g., CS201"
            value={newSubject.code}
            onChange={(e) => setNewSubject(prev => ({...prev, code: e.target.value}))}
          />
        </div>
        <div className="form-group">
          <label>Department</label>
          <select
            value={newSubject.department}
            onChange={(e) => setNewSubject(prev => ({...prev, department: e.target.value}))}
          >
            <option value="">Select department</option>
            {departments.map(dept => (
              <option key={dept.id} value={dept.code}>{dept.name}</option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label>Type</label>
          <select
            value={newSubject.type}
            onChange={(e) => setNewSubject(prev => ({...prev, type: e.target.value}))}
          >
            <option value="">Select type</option>
            <option value="theory">Theory</option>
            <option value="practical">Practical</option>
            <option value="project">Project</option>
          </select>
        </div>
      </div>
      <button className="secondary-button" onClick={handleAdd}>Add Subject</button>
      
      {subjects.length > 0 && (
        <div style={{marginTop: '1rem'}}>
          {subjects.map((subject, index) => (
            <div key={subject.id} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', backgroundColor: '#f8f9fa', marginBottom: '0.5rem', borderRadius: '4px'}}>
              <span>{subject.name} ({subject.code}) - {subject.department}</span>
              <button 
                onClick={() => onRemove(index)}
                style={{background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer'}}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

// Manage Users Tab Component
const ManageUsersTab = () => (
  <div className="dashboard-card">
    <h3>Manage Users</h3>
    <p style={{marginBottom: '2rem'}}>Invite and manage admin users for your institute.</p>
    
    <div className="form-row" style={{marginBottom: '2rem'}}>
      <div className="form-group">
        <label>Email Address</label>
        <input type="email" placeholder="Enter email to invite" />
      </div>
      <div className="form-group">
        <label>Role</label>
        <select>
          <option value="">Select role</option>
          <option value="admin">Admin</option>
          <option value="moderator">Moderator</option>
          <option value="viewer">Viewer</option>
        </select>
      </div>
    </div>
    
    <button className="secondary-button">Send Invitation</button>
    
    <div style={{marginTop: '2rem'}}>
      <h4>Current Users</h4>
      <div style={{padding: '1rem', backgroundColor: '#f8f9fa', borderRadius: '4px', marginTop: '1rem'}}>
        <p>You (Admin)</p>
        <small style={{color: '#666'}}>Primary administrator account</small>
      </div>
    </div>
  </div>
);

// Settings Tab Component
const SettingsTab = () => (
  <div className="dashboard-card">
    <h3>Institute Settings</h3>
    <div className="form-row" style={{marginBottom: '2rem'}}>
      <div className="form-group">
        <label>Institute Name</label>
        <input type="text" placeholder="Update institute name" />
      </div>
      <div className="form-group">
        <label>Contact Email</label>
        <input type="email" placeholder="Update contact email" />
      </div>
    </div>
    
    <div className="form-group" style={{marginBottom: '2rem'}}>
      <label>Institute Address</label>
      <textarea placeholder="Update institute address" rows="3"></textarea>
    </div>
    
    <div className="flex gap-2">
      <button className="auth-button">Save Changes</button>
      <button className="secondary-button">Reset to Default</button>
    </div>
  </div>
);

export default AdminDashboard;