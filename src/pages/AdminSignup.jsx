import React, { useState } from "react";
import { auth, db } from "../firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { useNavigate } from "react-router-dom";
import "../App.css";




function AdminSignup() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
    instituteName: "",
    instituteAddress: "",
    instituteType: "",
    instituteSize: "",
    customInstituteCode: ""
  });
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [generatedCode, setGeneratedCode] = useState("");
  const [mobileOtp, setMobileOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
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

  const validateStep1 = () => {
    const newErrors = {};
    
    if (!formData.name.trim()) {
      newErrors.name = "Full name is required";
    } else if (formData.name.trim().length < 2) {
      newErrors.name = "Name must be at least 2 characters";
    }
    
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }
    
    if (!formData.mobile.trim()) {
      newErrors.mobile = "Mobile number is required";
    } else if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      newErrors.mobile = "Please enter a valid 10-digit mobile number";
    }
    
    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      newErrors.password = "Password must be at least 6 characters";
    } else if (!/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(formData.password)) {
      newErrors.password = "Password must contain at least one uppercase letter, one lowercase letter, and one number";
    }
    
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateStep2 = () => {
    const newErrors = {};
    
    if (!formData.instituteName.trim()) {
      newErrors.instituteName = "Institute name is required";
    }
    
    if (!formData.instituteAddress.trim()) {
      newErrors.instituteAddress = "Institute address is required";
    }
    
    if (!formData.instituteType) {
      newErrors.instituteType = "Please select institute type";
    }
    
    if (!formData.instituteSize) {
      newErrors.instituteSize = "Please select institute size";
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const generateInstituteCode = () => {
    const prefix = formData.instituteType.toUpperCase().substring(0, 3);
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}${random}`;
  };

  const checkInstituteCodeExists = async (code) => {
    try {
      const instituteDoc = await getDoc(doc(db, "institutes", code));
      return instituteDoc.exists();
    } catch (error) {
      console.error("Error checking institute code:", error);
      return false;
    }
  };

  const handleSendOtp = async () => {
    // Simulate OTP sending (in real app, integrate with SMS service)
    setLoading(true);
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // In real implementation, send OTP via SMS service
      console.log(`OTP sent to ${formData.mobile}: 123456`); // Demo OTP
      
      setOtpSent(true);
      setErrors({ ...errors, general: "" });
    } catch (error) {
      setErrors({ general: "Failed to send OTP. Please try again." });
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = () => {
    // In real app, verify with SMS service
    if (mobileOtp === "123456") { // Demo OTP
      return true;
    } else {
      setErrors({ otp: "Invalid OTP. Please try again." });
      return false;
    }
  };

  const handleStep1Submit = (e) => {
    e.preventDefault();
    if (validateStep1()) {
      setStep(2);
    }
  };

  const handleStep2Submit = async (e) => {
    e.preventDefault();
    if (validateStep2()) {
      setLoading(true);
      try {
        // Generate unique institute code
        let code;
        let codeExists = true;
        
        if (formData.customInstituteCode.trim()) {
          code = formData.customInstituteCode.toUpperCase();
          codeExists = await checkInstituteCodeExists(code);
          if (codeExists) {
            setErrors({ customInstituteCode: "This institute code is already taken" });
            setLoading(false);
            return;
          }
        } else {
          // Generate unique code
          do {
            code = generateInstituteCode();
            codeExists = await checkInstituteCodeExists(code);
          } while (codeExists);
        }
        
        setGeneratedCode(code);
        setStep(3);
      } catch (error) {
        setErrors({ general: "Failed to generate institute code. Please try again." });
      } finally {
        setLoading(false);
      }
    }
  };

  const handleFinalSubmit = async (e) => {
    e.preventDefault();
    
    if (otpSent && !handleVerifyOtp()) {
      return;
    }
    
    setLoading(true);
    setErrors({});
    
    try {
      // Create user account
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        formData.email,
        formData.password
      );
      const user = userCredential.user;

      // Save institute data
      await setDoc(doc(db, "institutes", generatedCode), {
        name: formData.instituteName,
        address: formData.instituteAddress,
        type: formData.instituteType,
        size: formData.instituteSize,
        code: generatedCode,
        admins: [user.uid],
        createdAt: new Date(),
        createdBy: user.uid,
        setupComplete: false,
        status: "active"
      });

      // Save admin user data
      await setDoc(doc(db, "users", user.uid), {
        uid: user.uid,
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        role: "admin",
        instituteCode: generatedCode,
        createdAt: new Date(),
        lastLogin: new Date()
      });

      // Store institute info in localStorage
      localStorage.setItem('currentInstitute', JSON.stringify({
        code: generatedCode,
        name: formData.instituteName,
        type: formData.instituteType
      }));

      // Navigate to admin dashboard
      navigate("/admin-dashboard");
      
    } catch (error) {
      console.error("Signup error:", error);
      
      let errorMessage = "Signup failed. Please try again.";
      
      switch (error.code) {
        case 'auth/email-already-in-use':
          errorMessage = "An account with this email already exists";
          break;
        case 'auth/weak-password':
          errorMessage = "Password is too weak";
          break;
        case 'auth/invalid-email':
          errorMessage = "Invalid email format";
          break;
        default:
          errorMessage = error.message || errorMessage;
      }
      
      setErrors({ general: errorMessage });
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
        <label htmlFor="name">Full Name</label>
        <input
          id="name"
          name="name"
          type="text"
          placeholder="Enter your full name"
          value={formData.name}
          onChange={handleInputChange}
          className={errors.name ? "error" : ""}
          disabled={loading}
          autoComplete="name"
        />
        {errors.name && <span className="error-message">{errors.name}</span>}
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
        {errors.email && <span className="error-message">{errors.email}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="mobile">Mobile Number</label>
        <input
          id="mobile"
          name="mobile"
          type="tel"
          placeholder="Enter your 10-digit mobile number"
          value={formData.mobile}
          onChange={handleInputChange}
          className={errors.mobile ? "error" : ""}
          disabled={loading}
          autoComplete="tel"
        />
        {errors.mobile && <span className="error-message">{errors.mobile}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          placeholder="Create a strong password"
          value={formData.password}
          onChange={handleInputChange}
          className={errors.password ? "error" : ""}
          disabled={loading}
          autoComplete="new-password"
        />
        {errors.password && <span className="error-message">{errors.password}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="confirmPassword">Confirm Password</label>
        <input
          id="confirmPassword"
          name="confirmPassword"
          type="password"
          placeholder="Confirm your password"
          value={formData.confirmPassword}
          onChange={handleInputChange}
          className={errors.confirmPassword ? "error" : ""}
          disabled={loading}
          autoComplete="new-password"
        />
        {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
      </div>

      <button type="submit" className="auth-button" disabled={loading}>
        Next: Institute Details
      </button>
    </form>
  );

  const renderStep2 = () => (
    <form onSubmit={handleStep2Submit} className="auth-form">
      <div className="form-group">
        <label htmlFor="instituteName">Institute Name</label>
        <input
          id="instituteName"
          name="instituteName"
          type="text"
          placeholder="Enter your institute name"
          value={formData.instituteName}
          onChange={handleInputChange}
          className={errors.instituteName ? "error" : ""}
          disabled={loading}
        />
        {errors.instituteName && <span className="error-message">{errors.instituteName}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="instituteAddress">Institute Address</label>
        <textarea
          id="instituteAddress"
          name="instituteAddress"
          placeholder="Enter complete institute address"
          value={formData.instituteAddress}
          onChange={handleInputChange}
          className={errors.instituteAddress ? "error" : ""}
          disabled={loading}
        />
        {errors.instituteAddress && <span className="error-message">{errors.instituteAddress}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="instituteType">Institute Type</label>
        <select
          id="instituteType"
          name="instituteType"
          value={formData.instituteType}
          onChange={handleInputChange}
          className={errors.instituteType ? "error" : ""}
          disabled={loading}
        >
          <option value="">Select Institute Type</option>
          <option value="school">School</option>
          <option value="college">College</option>
          <option value="university">University</option>
          <option value="other">Other</option>
        </select>
        {errors.instituteType && <span className="error-message">{errors.instituteType}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="instituteSize">Institute Size</label>
        <select
          id="instituteSize"
          name="instituteSize"
          value={formData.instituteSize}
          onChange={handleInputChange}
          className={errors.instituteSize ? "error" : ""}
          disabled={loading}
        >
          <option value="">Select Institute Size</option>
          <option value="small">Small (Up to 500 students)</option>
          <option value="medium">Medium (500-2000 students)</option>
          <option value="large">Large (2000+ students)</option>
        </select>
        {errors.instituteSize && <span className="error-message">{errors.instituteSize}</span>}
      </div>

      <div className="form-group">
        <label htmlFor="customInstituteCode">Custom Institute Code (Optional)</label>
        <input
          id="customInstituteCode"
          name="customInstituteCode"
          type="text"
          placeholder="Leave blank for auto-generated code"
          value={formData.customInstituteCode}
          onChange={handleInputChange}
          className={errors.customInstituteCode ? "error" : ""}
          disabled={loading}
        />
        {errors.customInstituteCode && <span className="error-message">{errors.customInstituteCode}</span>}
        <small style={{color: '#666', fontSize: '0.875rem'}}>
          If left blank, a unique code will be generated automatically
        </small>
      </div>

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
              Generating Code...
            </>
          ) : (
            "Generate Institute Code"
          )}
        </button>
      </div>
    </form>
  );

  const renderStep3 = () => (
    <form onSubmit={handleFinalSubmit} className="auth-form">
      <div className="success-message">
        <strong>Institute Code Generated:</strong> {generatedCode}
        <br />
        <small>Please save this code. Students and faculty will use this to access timetables.</small>
      </div>

      {!otpSent ? (
        <div className="form-group">
          <p>We need to verify your mobile number before completing signup.</p>
          <button 
            type="button"
            className="secondary-button"
            onClick={handleSendOtp}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="loading-spinner"></span>
                Sending OTP...
              </>
            ) : (
              `Send OTP to ${formData.mobile}`
            )}
          </button>
        </div>
      ) : (
        <div className="form-group">
          <label htmlFor="otp">Enter OTP</label>
          <input
            id="otp"
            type="text"
            placeholder="Enter 6-digit OTP"
            value={mobileOtp}
            onChange={(e) => setMobileOtp(e.target.value)}
            className={errors.otp ? "error" : ""}
            maxLength="6"
          />
          {errors.otp && <span className="error-message">{errors.otp}</span>}
          <small style={{color: '#666'}}>
            OTP sent to {formData.mobile}. For demo, use: 123456
          </small>
        </div>
      )}

      <div className="flex gap-2">
        <button 
          type="button" 
          className="secondary-button" 
          onClick={() => setStep(2)}
          disabled={loading}
        >
          Back
        </button>
        <button 
          type="submit" 
          className="auth-button"
          disabled={loading || (!otpSent)}
          style={{flex: 1}}
        >
          {loading ? (
            <>
              <span className="loading-spinner"></span>
              Creating Account...
            </>
          ) : (
            "Complete Signup"
          )}
        </button>
      </div>
    </form>
  );

  return (
    <div className="page-container">
      <div className="auth-card">
        <div className="auth-header">
          <h2>Admin Signup</h2>
          <p>Step {step} of 3: {
            step === 1 ? "Personal Details" : 
            step === 2 ? "Institute Details" : 
            "Verification & Confirmation"
          }</p>
        </div>

        {step === 1 && renderStep1()}
        {step === 2 && renderStep2()}
        {step === 3 && renderStep3()}

        <div className="auth-links">
          <p className="link-text">
            Already have an account?{" "}
            <span 
              className="link-span"
              onClick={() => !loading && navigate("/admin-login")}
            >
              Login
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

export default AdminSignup;