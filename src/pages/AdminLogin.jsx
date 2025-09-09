import React, { useState } from "react";
import { auth, db } from "../firebase";
import { signInWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import "../App.css";




function AdminLogin() {
  const [formData, setFormData] = useState({
    instituteCode: "",
    email: "",
    password: ""
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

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

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.instituteCode.trim()) {
      newErrors.instituteCode = "Institute code is required";
    }
    
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const verifyInstituteCode = async (instituteCode, userUid) => {
    try {
      // Check if institute exists and user belongs to it
      const instituteDoc = await getDoc(doc(db, "institutes", instituteCode));
      
      if (!instituteDoc.exists()) {
        throw new Error("Invalid institute code");
      }
      
      const instituteData = instituteDoc.data();
      
      // Check if user is authorized for this institute
      if (!instituteData.admins || !instituteData.admins.includes(userUid)) {
        throw new Error("You are not authorized to access this institute");
      }
      
      return instituteData;
    } catch (error) {
      throw error;
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    setErrors({});
    
    try {
      // Sign in with Firebase Auth
      const userCredential = await signInWithEmailAndPassword(
        auth, 
        formData.email, 
        formData.password
      );
      
      const user = userCredential.user;
      
      // Verify institute code and user authorization
      const instituteData = await verifyInstituteCode(formData.instituteCode, user.uid);
      
      // Store institute info in localStorage for the session
      localStorage.setItem('currentInstitute', JSON.stringify({
        code: formData.instituteCode,
        name: instituteData.name,
        type: instituteData.type
      }));
      
      // Navigate to admin dashboard
      navigate("/admin-dashboard");
      
    } catch (error) {
      console.error("Login error:", error);
      
      // Handle specific error cases
      let errorMessage = "Login failed. Please try again.";
      
      switch (error.code) {
        case 'auth/user-not-found':
          errorMessage = "No account found with this email address";
          break;
        case 'auth/wrong-password':
          errorMessage = "Incorrect password";
          break;
        case 'auth/invalid-email':
          errorMessage = "Invalid email format";
          break;
        case 'auth/user-disabled':
          errorMessage = "This account has been disabled";
          break;
        case 'auth/too-many-requests':
          errorMessage = "Too many failed attempts. Please try again later";
          break;
        default:
          if (error.message.includes("Invalid institute code")) {
            errorMessage = "Invalid institute code";
          } else if (error.message.includes("not authorized")) {
            errorMessage = "You are not authorized to access this institute";
          }
      }
      
      setErrors({ general: errorMessage });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    // Navigate to forgot password page or show modal
    navigate("/forgot-password");
  };

  return (
    <div className="page-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Admin Login</h2>
          <p>Sign in to manage your institute's timetable</p>
        </div>

        <form onSubmit={handleLogin} className="auth-form">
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
              autoComplete="organization"
            />
            {errors.instituteCode && (
              <span className="error-message">{errors.instituteCode}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="email">Official Email</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your official email"
              value={formData.email}
              onChange={handleInputChange}
              className={errors.email ? "error" : ""}
              disabled={loading}
              autoComplete="email"
            />
            {errors.email && (
              <span className="error-message">{errors.email}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleInputChange}
              className={errors.password ? "error" : ""}
              disabled={loading}
              autoComplete="current-password"
            />
            {errors.password && (
              <span className="error-message">{errors.password}</span>
            )}
          </div>

          <button 
            type="submit" 
            className="auth-button"
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Signing In...
              </>
            ) : (
              "Sign In"
            )}
          </button>
        </form>

        <div className="auth-links">
          <button 
            type="button"
            className="link-button"
            onClick={handleForgotPassword}
            disabled={loading}
          >
            Forgot Password?
          </button>
          
          <p className="link-text">
            Don't have an account?{" "}
            <span 
              className="link-span"
              onClick={() => !loading && navigate("/admin-signup")}
            >
              Sign Up
            </span>
          </p>
          
          <p className="link-text">
            <span 
              className="link-span"
              onClick={() => !loading && navigate("/")}
            >
              ← Back to Home
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export default AdminLogin;