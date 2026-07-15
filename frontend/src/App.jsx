import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Stethoscope, 
  Calendar, 
  User, 
  Clock, 
  Clipboard, 
  Activity, 
  LogOut, 
  Search, 
  Plus, 
  Trash, 
  AlertCircle, 
  CheckCircle, 
  Sun, 
  Moon, 
  Send, 
  ChevronRight, 
  PlusCircle, 
  UserCheck, 
  FileText, 
  AlertTriangle 
} from 'lucide-react';

const API_BASE = "";

const TypewriterText = ({ text, speed = 50 }) => {
  const [displayedText, setDisplayedText] = useState('');
  
  useEffect(() => {
    let index = 0;
    const words = text.split(' ');
    setDisplayedText(words[0] || '');
    
    const interval = setInterval(() => {
      index++;
      if (index < words.length) {
        setDisplayedText(prev => prev + ' ' + words[index]);
      } else {
        clearInterval(interval);
      }
    }, speed);
    
    return () => clearInterval(interval);
  }, [text, speed]);

  return <>{displayedText}</>;
};

export default function App() {
  // Theme State
  const [theme, setTheme] = useState(localStorage.getItem('theme') || 'light');
  
  // Auth State
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [role, setRole] = useState(localStorage.getItem('role') || '');
  const [userId, setUserId] = useState(localStorage.getItem('userId') || '');
  const [userName, setUserName] = useState(localStorage.getItem('userName') || '');
  const [userEmail, setUserEmail] = useState(localStorage.getItem('userEmail') || '');

  // Navigation State
  const [currentTab, setCurrentTab] = useState('overview'); // overview, book, history, prescriptions, chat, manage-appointments, patient-list
  const [isRegistering, setIsRegistering] = useState(false);
  const [authRole, setAuthRole] = useState('PATIENT'); // PATIENT, DOCTOR

  // Auth Inputs
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authName, setAuthName] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authAge, setAuthAge] = useState('');
  const [authGender, setAuthGender] = useState('Male');
  
  // Doctor-specific Registration Inputs
  const [specialization, setSpecialization] = useState('');
  const [experience, setExperience] = useState('');
  const [hospital, setHospital] = useState('');
  const [qualification, setQualification] = useState('');
  const [licenseNumber, setLicenseNumber] = useState('');

  // Dashboard Data States
  const [doctors, setDoctors] = useState([]);
  const [searchSpec, setSearchSpec] = useState('');
  const [searchName, setSearchName] = useState('');
  const [appointments, setAppointments] = useState([]);
  const [prescriptions, setPrescriptions] = useState([]);
  const [medicalRecords, setMedicalRecords] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState(null); // For doctor viewing patient details

  // Notification Banner
  const [notify, setNotify] = useState(null); // { type: 'success' | 'error' | 'info', message: '' }

  // Modals & Sub-forms
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [bookingDoctor, setBookingDoctor] = useState(null);
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingSymptoms, setBookingSymptoms] = useState('');
  
  const [showRescheduleModal, setShowRescheduleModal] = useState(null); // appointment ID
  const [rescheduleDate, setRescheduleDate] = useState('');
  const [rescheduleTime, setRescheduleTime] = useState('');

  const [showPrescriptionModal, setShowPrescriptionModal] = useState(null); // patient object
  const [newDiagnosis, setNewDiagnosis] = useState('');
  const [newInstructions, setNewInstructions] = useState('');
  const [newMedicines, setNewMedicines] = useState([{ name: '', dosage: '', duration: '', morning: '0', afternoon: '0', night: '0' }]);

  // Patient Medical History Edit Form
  const [allergies, setAllergies] = useState('');
  const [pastDiseases, setPastDiseases] = useState('');
  const [chronicDisorders, setChronicDisorders] = useState('');
  const [surgeries, setSurgeries] = useState('');
  const [currentMedications, setCurrentMedications] = useState('');
  const [patientProfileUpdatedAt, setPatientProfileUpdatedAt] = useState('');

  // Chat State
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', text: 'Hello! I am your AI Health Assistant. How can I help you today?', animate: false }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Active view prescription details for PDF layout
  const [viewingPrescription, setViewingPrescription] = useState(null);
  const [completingAppointmentId, setCompletingAppointmentId] = useState(null);

  // Sync Theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Alert system helper
  const triggerNotification = (type, message) => {
    setNotify({ type, message });
    setTimeout(() => setNotify(null), 5000);
  };

  // Helper Headers
  const getHeaders = () => {
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    };
  };

  // Fetch Dashboard details when token changes or role tab updates
  useEffect(() => {
    if (token) {
      fetchDoctors();
      fetchAppointments();
      fetchPrescriptions();
      if (role === 'DOCTOR') {
        fetchPatientsList();
      } else {
        fetchPatientProfile();
      }
    }
  }, [token, role, currentTab]);

  const fetchPatientProfile = async () => {
    try {
      const res = await fetch(`${API_BASE}/users/${userId}`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setAllergies(data.allergies || '');
        setPastDiseases(data.pastDiseases || '');
        setChronicDisorders(data.chronicDisorders || '');
        setSurgeries(data.surgeries || '');
        setCurrentMedications(data.currentMedications || '');
        setPatientProfileUpdatedAt(data.updatedAt || '');
      }
    } catch (err) {
      console.error("Error fetching patient profile", err);
    }
  };

  const fetchDoctors = async () => {
    try {
      const url = (searchSpec || searchName) 
        ? `${API_BASE}/doctors/search?specialization=${encodeURIComponent(searchSpec)}&name=${encodeURIComponent(searchName)}`
        : `${API_BASE}/doctors`;
      const res = await fetch(url, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setDoctors(data);
      }
    } catch (err) {
      console.error("Error fetching doctors", err);
    }
  };

  const fetchAppointments = async () => {
    try {
      const endpoint = role === 'DOCTOR' 
        ? `${API_BASE}/appointments/doctor/${userId}`
        : `${API_BASE}/appointments/patient/${userId}`;
      const res = await fetch(endpoint, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setAppointments(data);
      }
    } catch (err) {
      console.error("Error fetching appointments", err);
    }
  };

  const fetchPrescriptions = async () => {
    try {
      const endpoint = role === 'DOCTOR'
        ? `${API_BASE}/prescriptions/doctor/${userId}`
        : `${API_BASE}/prescriptions/patient/${userId}`;
      const res = await fetch(endpoint, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        setPrescriptions(data);
      }
    } catch (err) {
      console.error("Error fetching prescriptions", err);
    }
  };

  const fetchPatientsList = async () => {
    try {
      const res = await fetch(`${API_BASE}/users`, { headers: getHeaders() });
      if (res.ok) {
        const data = await res.json();
        // filter out users who have appointments with this doctor or show all patients
        const patients = data.filter(u => u.role === 'PATIENT');
        setAllUsers(patients);
      }
    } catch (err) {
      console.error("Error fetching patient profiles", err);
    }
  };

  // Auth Operations
  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/users/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: authEmail, password: authPassword, role: authRole })
      });
      if (res.ok) {
        const data = await res.json();
        setToken(data.token);
        setRole(data.role);
        setUserId(data.userId);
        setUserName(data.name);
        setUserEmail(data.email);
        
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);
        localStorage.setItem('userId', data.userId);
        localStorage.setItem('userName', data.name);
        localStorage.setItem('userEmail', data.email);

        triggerNotification('success', `Welcome back, ${data.name}!`);
        setCurrentTab('overview');
      } else {
        const errText = await res.text();
        triggerNotification('error', errText || 'Login failed. Check your role & credentials.');
      }
    } catch (err) {
      triggerNotification('error', 'Network error. Make sure the backend is active.');
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: authName,
        email: authEmail,
        password: authPassword,
        phone: authPhone,
        age: parseInt(authAge) || 0,
        gender: authGender,
        role: authRole,
        specialization,
        qualification,
        experience: parseInt(experience) || 0,
        hospital,
        medicalLicenseNumber: licenseNumber
      };

      const res = await fetch(`${API_BASE}/users/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        triggerNotification('success', 'Registration successful! You can now log in.');
        setIsRegistering(false);
      } else {
        const errText = await res.text();
        triggerNotification('error', errText || 'Registration failed.');
      }
    } catch (err) {
      triggerNotification('error', 'Registration error. Make sure backend is active.');
    }
  };

  const handleLogout = () => {
    setToken('');
    setRole('');
    setUserId('');
    setUserName('');
    setUserEmail('');
    
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    localStorage.removeItem('userEmail');
    
    setChatMessages([{ sender: 'bot', text: 'Hello! I am your AI Health Assistant. How can I help you today?', animate: false }]);
    triggerNotification('info', 'Logged out successfully.');
  };

  // Patient Actions
  const handleUpdateMedicalHistory = async (e) => {
    e.preventDefault();
    try {
      const userRes = await fetch(`${API_BASE}/users/${userId}`, { headers: getHeaders() });
      if (!userRes.ok) throw new Error("Could not find user");
      const userObj = await userRes.json();
      
      userObj.allergies = allergies;
      userObj.pastDiseases = pastDiseases;
      userObj.chronicDisorders = chronicDisorders;
      userObj.surgeries = surgeries;
      userObj.currentMedications = currentMedications;

      const res = await fetch(`${API_BASE}/users/${userId}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(userObj)
      });

      if (res.ok) {
        const updated = await res.json();
        setPatientProfileUpdatedAt(updated.updatedAt);
        triggerNotification('success', 'Medical History updated successfully! Change timestamped.');
      } else {
        triggerNotification('error', 'Failed to update medical record.');
      }
    } catch (err) {
      triggerNotification('error', 'Error sending update request.');
    }
  };

  const handleBookAppointment = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        doctorId: bookingDoctor.id,
        patientId: userId,
        patientName: userName,
        doctorName: bookingDoctor.name,
        appointmentDate: bookingDate,
        appointmentTime: bookingTime,
        symptoms: bookingSymptoms,
        status: 'PENDING'
      };

      const res = await fetch(`${API_BASE}/appointments/book`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        triggerNotification('success', `Request sent for the appointment with Dr. ${bookingDoctor.name}!`);
        setShowBookingModal(false);
        fetchAppointments();
      } else {
        triggerNotification('error', 'Request failed.');
      }
    } catch (err) {
      triggerNotification('error', 'Error sending appointment request.');
    }
  };

  const handleCancelAppointment = async (appId) => {
    if (!window.confirm("Are you sure you want to cancel this appointment?")) return;
    try {
      const res = await fetch(`${API_BASE}/appointments/${appId}/status?status=CANCELLED`, {
        method: 'PUT',
        headers: getHeaders()
      });
      if (res.ok) {
        triggerNotification('success', 'Appointment cancelled.');
        fetchAppointments();
      } else {
        triggerNotification('error', 'Cancellation failed.');
      }
    } catch (err) {
      triggerNotification('error', 'Error cancelling appointment.');
    }
  };

  // Doctor Actions
  const handleUpdateStatus = async (appId, newStatus) => {
    try {
      const res = await fetch(`${API_BASE}/appointments/${appId}/status?status=${newStatus}`, {
        method: 'PUT',
        headers: getHeaders()
      });
      if (res.ok) {
        triggerNotification('success', `Appointment marked as ${newStatus}.`);
        fetchAppointments();
      } else {
        triggerNotification('error', 'Failed to update status.');
      }
    } catch (err) {
      triggerNotification('error', 'Error updating status.');
    }
  };

  const handleReschedule = async (e) => {
    e.preventDefault();
    try {
      const appRes = await fetch(`${API_BASE}/appointments/${showRescheduleModal}`, { headers: getHeaders() });
      if (!appRes.ok) throw new Error();
      const appObj = await appRes.json();
      
      appObj.appointmentDate = rescheduleDate;
      appObj.appointmentTime = rescheduleTime;
      appObj.status = 'RESCHEDULED';

      const res = await fetch(`${API_BASE}/appointments/${showRescheduleModal}`, {
        method: 'PUT',
        headers: getHeaders(),
        body: JSON.stringify(appObj)
      });

      if (res.ok) {
        triggerNotification('success', 'Appointment rescheduled.');
        setShowRescheduleModal(null);
        fetchAppointments();
      } else {
        triggerNotification('error', 'Rescheduling failed.');
      }
    } catch (err) {
      triggerNotification('error', 'Error rescheduling appointment.');
    }
  };

  const handleSavePrescription = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        doctorId: userId,
        patientId: showPrescriptionModal.id,
        doctorName: userName,
        patientName: showPrescriptionModal.name,
        prescribedDate: new Date().toLocaleDateString(),
        diagnosis: newDiagnosis,
        instructions: newInstructions,
        appointmentId: completingAppointmentId,
        medicines: newMedicines.map(m => ({
          medicineName: m.name,
          dosage: m.dosage,
          duration: m.duration,
          morning: m.morning,
          afternoon: m.afternoon,
          night: m.night
        }))
      };

      const res = await fetch(`${API_BASE}/prescriptions`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        triggerNotification('success', 'Digital prescription created successfully!');
        setShowPrescriptionModal(null);
        setNewDiagnosis('');
        setNewInstructions('');
        setNewMedicines([{ name: '', dosage: '', duration: '', morning: '0', afternoon: '0', night: '0' }]);
        
        if (completingAppointmentId) {
          await fetch(`${API_BASE}/appointments/${completingAppointmentId}/status?status=COMPLETED`, {
            method: 'PUT',
            headers: getHeaders()
          });
          setCompletingAppointmentId(null);
          fetchAppointments();
        }
        
        fetchPrescriptions();
      } else {
        triggerNotification('error', 'Failed to create prescription.');
      }
    } catch (err) {
      triggerNotification('error', 'Error creating prescription.');
    }
  };

  // AI Chat Room Operations
  const handleSendChatMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = chatInput;
    setChatMessages(prev => [...prev, { sender: 'user', text: userMsg }]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const res = await fetch(`${API_BASE}/chat`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ message: userMsg })
      });

      if (res.ok) {
        const data = await res.json();
        setChatMessages(prev => [...prev, { sender: 'bot', text: data.reply, animate: true }]);
      } else {
        setChatMessages(prev => [...prev, { sender: 'bot', text: 'Pardon me, but I had trouble understanding that. Please ensure I have authentication.', animate: true }]);
      }
    } catch (err) {
      setChatMessages(prev => [...prev, { sender: 'bot', text: 'My connection to the server was interrupted. Please check if the backend is running.', animate: true }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleChipClick = (text) => {
    setChatInput(text);
  };

  return (
    <div className="app-container">
      {/* 1. NOTIFICATION BANNER */}
      {notify && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 10000,
          background: notify.type === 'success' ? '#def7ec' : notify.type === 'error' ? '#fde8e8' : '#e1f5fe',
          color: notify.type === 'success' ? '#03543f' : notify.type === 'error' ? '#9b1c1c' : '#01579b',
          border: `1px solid ${notify.type === 'success' ? '#bcf0da' : notify.type === 'error' ? '#f8b4b4' : '#b3e5fc'}`,
          padding: '16px 24px',
          borderRadius: '12px',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)'
        }}>
          {notify.type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
          <span style={{ fontWeight: 600, fontSize: '14px' }}>{notify.message}</span>
        </div>
      )}

      {/* 2. AUTHENTICATION SCREENS */}
      {!token ? (
        <div className="auth-wrapper" style={{ width: '100%' }}>
          <div className="auth-sidebar">
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
              <div style={{ background: '#3b82f6', width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Stethoscope size={24} color="#fff" />
              </div>
              <h2 style={{ fontSize: '24px', fontWeight: 800 }}>VHA Systems</h2>
            </div>
            <h1 style={{ fontSize: '44px', fontWeight: 800, lineHeight: 1.1, color: '#fff', marginBottom: '16px' }}>
              Advanced Virtual Health Companion
            </h1>
            <p style={{ color: '#93c5fd', fontSize: '16px', maxWidth: '480px' }}>
              Providing role-based accessibility for healthcare professionals and patients. Schedule virtual appointments, manage digital prescriptions, and consult our context-aware AI clinical aid.
            </p>
          </div>

          <div className="auth-container">
            <div className="auth-header">
              <h1 className="auth-title">{isRegistering ? 'Create Account' : 'Welcome Back'}</h1>
              <p className="auth-subtitle">
                {isRegistering ? 'Sign up to register as patient or doctor' : 'Please select your role and enter credentials'}
              </p>
            </div>

            <div className="auth-tabs">
              <div 
                className={`auth-tab ${authRole === 'PATIENT' ? 'active' : ''}`}
                onClick={() => setAuthRole('PATIENT')}
              >
                Patient
              </div>
              <div 
                className={`auth-tab ${authRole === 'DOCTOR' ? 'active' : ''}`}
                onClick={() => setAuthRole('DOCTOR')}
              >
                Doctor
              </div>
            </div>

            <form onSubmit={isRegistering ? handleRegister : handleLogin}>
              {isRegistering && (
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="Dr. John Doe / Jane Smith"
                    value={authName} 
                    onChange={e => setAuthName(e.target.value)} 
                    required 
                  />
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input 
                  type="email" 
                  className="form-control" 
                  placeholder="name@healthcare.com"
                  value={authEmail} 
                  onChange={e => setAuthEmail(e.target.value)} 
                  required 
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <input 
                  type="password" 
                  className="form-control" 
                  placeholder="••••••••"
                  value={authPassword} 
                  onChange={e => setAuthPassword(e.target.value)} 
                  required 
                />
              </div>

              {isRegistering && (
                <>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">Age</label>
                      <input 
                        type="number" 
                        className="form-control" 
                        placeholder="35"
                        value={authAge} 
                        onChange={e => setAuthAge(e.target.value)} 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Gender</label>
                      <select 
                        className="form-control"
                        value={authGender} 
                        onChange={e => setAuthGender(e.target.value)}
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Phone Number</label>
                    <input 
                      type="tel" 
                      className="form-control" 
                      placeholder="+1 (555) 000-0000"
                      value={authPhone} 
                      onChange={e => setAuthPhone(e.target.value)} 
                      required 
                    />
                  </div>

                  {authRole === 'DOCTOR' && (
                    <div style={{
                      marginTop: '20px',
                      padding: '20px',
                      borderRadius: '12px',
                      background: 'var(--bg-color)',
                      border: '1px dashed var(--border-color)'
                    }}>
                      <h4 style={{ marginBottom: '14px', fontSize: '14px', fontWeight: 700, color: 'var(--primary-color)' }}>
                        Doctor Professional Credentials
                      </h4>
                      <div className="form-group">
                        <label className="form-label">Medical License Number</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          placeholder="LIC-998877"
                          value={licenseNumber} 
                          onChange={e => setLicenseNumber(e.target.value)} 
                          required 
                        />
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">Specialization</label>
                          <input 
                            type="text" 
                            className="form-control" 
                            placeholder="Cardiologist"
                            value={specialization} 
                            onChange={e => setSpecialization(e.target.value)} 
                            required 
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Experience (Years)</label>
                          <input 
                            type="number" 
                            className="form-control" 
                            placeholder="10"
                            value={experience} 
                            onChange={e => setExperience(e.target.value)} 
                            required 
                          />
                        </div>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Hospital Affiliation</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          placeholder="General Care Clinic"
                          value={hospital} 
                          onChange={e => setHospital(e.target.value)} 
                          required 
                        />
                      </div>
                    </div>
                  )}
                </>
              )}

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}>
                {isRegistering ? 'Register Profile' : 'Sign In'}
              </button>

              <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px' }}>
                <span style={{ color: 'var(--text-secondary)' }}>
                  {isRegistering ? 'Already have an account? ' : "Don't have an account? "}
                </span>
                <span 
                  style={{ color: 'var(--primary-color)', fontWeight: 700, cursor: 'pointer' }}
                  onClick={() => setIsRegistering(!isRegistering)}
                >
                  {isRegistering ? 'Sign In' : 'Sign Up'}
                </span>
              </div>
            </form>
          </div>
        </div>
      ) : (
        /* 3. CORE LOGGED IN APPLICATION */
        <>
          {/* SIDEBAR NAVIGATION */}
          <div className="sidebar">
            <div className="logo-container">
              <div className="logo-icon">
                <Stethoscope size={22} />
              </div>
              <span className="logo-text">Virtual Health</span>
            </div>

            <div className="user-profile-badge">
              <div className="user-avatar">
                {userName.charAt(0)}
              </div>
              <div className="user-details">
                <div className="user-name">{userName}</div>
                <div className="user-role">{role}</div>
              </div>
            </div>

            <nav className="nav-menu">
              {role === 'PATIENT' ? (
                <>
                  <button 
                    className={`nav-item ${currentTab === 'overview' ? 'active' : ''}`}
                    onClick={() => { setCurrentTab('overview'); setViewingPrescription(null); }}
                  >
                    <Activity size={18} />
                    Overview
                  </button>
                  <button 
                    className={`nav-item ${currentTab === 'book' ? 'active' : ''}`}
                    onClick={() => { setCurrentTab('book'); setViewingPrescription(null); }}
                  >
                    <Calendar size={18} />
                    Book Appointment
                  </button>
                  <button 
                    className={`nav-item ${currentTab === 'history' ? 'active' : ''}`}
                    onClick={() => { setCurrentTab('history'); setViewingPrescription(null); }}
                  >
                    <Clipboard size={18} />
                    Medical History
                  </button>
                  <button 
                    className={`nav-item ${currentTab === 'prescriptions' ? 'active' : ''}`}
                    onClick={() => { setCurrentTab('prescriptions'); setViewingPrescription(null); }}
                  >
                    <FileText size={18} />
                    Prescriptions
                  </button>
                  <button 
                    className={`nav-item ${currentTab === 'chat' ? 'active' : ''}`}
                    onClick={() => { setCurrentTab('chat'); setViewingPrescription(null); }}
                  >
                    <Heart size={18} />
                    AI Health Assistant
                  </button>
                </>
              ) : (
                <>
                  <button 
                    className={`nav-item ${currentTab === 'overview' ? 'active' : ''}`}
                    onClick={() => { setCurrentTab('overview'); setViewingPrescription(null); }}
                  >
                    <Activity size={18} />
                    Overview
                  </button>
                  <button 
                    className={`nav-item ${currentTab === 'manage-appointments' ? 'active' : ''}`}
                    onClick={() => { setCurrentTab('manage-appointments'); setViewingPrescription(null); }}
                  >
                    <Calendar size={18} />
                    Appointments
                  </button>
                  <button 
                    className={`nav-item ${currentTab === 'patient-list' ? 'active' : ''}`}
                    onClick={() => { setCurrentTab('patient-list'); setViewingPrescription(null); }}
                  >
                    <User size={18} />
                    Patient Profiles
                  </button>
                </>
              )}

              <button 
                className="theme-toggle-btn"
                onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
              >
                {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                <span style={{ marginLeft: '12px', fontWeight: 600, fontSize: '14px' }}>Toggle Theme</span>
              </button>

              <button className="nav-item logout" onClick={handleLogout}>
                <LogOut size={18} />
                Sign Out
              </button>
            </nav>
          </div>

          {/* MAIN PAGE BODY */}
          <div className="main-content">
            
            {/* VIEW DIGITAL PRESCRIPTION IN PRINT FORMAT */}
            {viewingPrescription ? (
              <div>
                <button className="btn btn-outline btn-sm" style={{ marginBottom: '20px' }} onClick={() => setViewingPrescription(null)}>
                  &larr; Back to Dashboard
                </button>
                
                <div className="prescription-pdf">
                  <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '2px solid #000', paddingBottom: '16px', marginBottom: '24px' }}>
                    <div>
                      <h2>VIRTUAL HEALTH CLINIC</h2>
                      <p>Affiliated: {viewingPrescription.doctorName}</p>
                      <p>Email: contact@vha-clinic.org</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <h3>DIGITAL RX</h3>
                      <p>Date: {viewingPrescription.prescribedDate}</p>
                      <p>Rx ID: RX-{viewingPrescription.id}</p>
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '32px' }}>
                    <div>
                      <p><strong>PATIENT RECORD:</strong></p>
                      <p>Name: {viewingPrescription.patientName}</p>
                      <p>Patient ID: PAT-{viewingPrescription.patientId}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <p><strong>DOCTOR:</strong></p>
                      <p>{viewingPrescription.doctorName}</p>
                    </div>
                  </div>

                  <div style={{ marginBottom: '32px' }}>
                    <p style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: '12px' }}>Rx (Prescription Details)</p>
                    <table style={{ width: '100%', borderCollapse: 'collapse', borderTop: '1px solid #000' }}>
                      <thead>
                        <tr>
                          <th style={{ borderBottom: '1px solid #000', padding: '10px', textAlign: 'left' }}>Medicine Name</th>
                          <th style={{ borderBottom: '1px solid #000', padding: '10px', textAlign: 'center' }}>Schedule (M-A-N)</th>
                          <th style={{ borderBottom: '1px solid #000', padding: '10px', textAlign: 'center' }}>Dosage</th>
                          <th style={{ borderBottom: '1px solid #000', padding: '10px', textAlign: 'center' }}>Duration</th>
                        </tr>
                      </thead>
                      <tbody>
                        {viewingPrescription.medicines && viewingPrescription.medicines.map((med, idx) => (
                          <tr key={idx}>
                            <td style={{ padding: '10px' }}>
                              {med.medicineName}
                              {med.instructions && <div style={{ fontSize: '12px', fontStyle: 'italic', color: '#555' }}>* {med.instructions}</div>}
                            </td>
                            <td style={{ padding: '10px', textAlign: 'center' }}>
                              {med.morning === '1' ? 'M ' : '- '}
                              {med.afternoon === '1' ? 'A ' : '- '}
                              {med.night === '1' ? 'N' : '-'}
                            </td>
                            <td style={{ padding: '10px', textAlign: 'center' }}>{med.dosage}</td>
                            <td style={{ padding: '10px', textAlign: 'center' }}>{med.duration}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ borderTop: '1px solid #000', paddingTop: '16px', display: 'flex', justifyContent: 'space-between' }}>
                    <div>
                      <p><strong>Diagnosis:</strong> {viewingPrescription.diagnosis || 'None stated'}</p>
                      <p><strong>Instructions:</strong> {viewingPrescription.instructions || 'Follow clinical guidance'}</p>
                    </div>
                    <div style={{ textAlign: 'right', marginTop: '40px' }}>
                      <div style={{ borderTop: '1px solid #000', width: '200px', display: 'inline-block' }}></div>
                      <p>Digital Signature Verified</p>
                      <p>{viewingPrescription.doctorName}</p>
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '20px', display: 'flex', gap: '12px' }}>
                  <button className="btn btn-primary" onClick={() => window.print()}>Print / Download PDF</button>
                  <button className="btn btn-outline" onClick={() => setViewingPrescription(null)}>Close</button>
                </div>
              </div>
            ) : (
              /* STANDARD TABS */
              <>
                {/* 1. PATIENT DASHBOARD VIEWS */}
                {role === 'PATIENT' && (
                  <>
                    {/* A. OVERVIEW */}
                    {currentTab === 'overview' && (
                      <div>
                        <h1>Welcome back, {userName}</h1>
                        <p className="page-subtitle">Your personal healthcare summary and digital clinic</p>

                        <div className="dashboard-grid">
                          <div className="card stat-card">
                            <div>
                              <div className="stat-title">Upcoming Appointment</div>
                              <div style={{ fontWeight: 800, fontSize: '18px', marginTop: '8px' }}>
                                {appointments.some(a => a.status === 'PENDING' || a.status === 'APPROVED' || a.status === 'CONFIRMED' || a.status === 'RESCHEDULED') ? (
                                  appointments.filter(a => a.status === 'PENDING' || a.status === 'APPROVED' || a.status === 'CONFIRMED' || a.status === 'RESCHEDULED')[0].appointmentDate
                                ) : 'No appointments'}
                              </div>
                              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                {appointments.some(a => a.status === 'PENDING' || a.status === 'APPROVED' || a.status === 'CONFIRMED' || a.status === 'RESCHEDULED') ? (
                                  `Dr. ${appointments.filter(a => a.status === 'PENDING' || a.status === 'APPROVED' || a.status === 'CONFIRMED' || a.status === 'RESCHEDULED')[0].doctorName}`
                                ) : 'Use Booking directory'}
                              </p>
                            </div>
                            <div className="stat-icon icon-blue">
                              <Calendar size={24} />
                            </div>
                          </div>

                          <div 
                            className="card stat-card" 
                            style={{ cursor: prescriptions.length > 0 ? 'pointer' : 'default' }}
                            onClick={() => {
                              if (prescriptions.length > 0) {
                                setViewingPrescription(prescriptions[prescriptions.length - 1]);
                              }
                            }}
                          >
                            <div>
                              <div className="stat-title">Recent Prescription</div>
                              <div style={{ fontWeight: 800, fontSize: '18px', marginTop: '8px' }}>
                                {prescriptions.length > 0 ? (
                                  `RX-${prescriptions[prescriptions.length - 1].id}`
                                ) : 'No prescriptions'}
                              </div>
                              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                {prescriptions.length > 0 ? (
                                  `By Dr. ${prescriptions[prescriptions.length - 1].doctorName}`
                                ) : 'No medical updates'}
                              </p>
                            </div>
                            <div className="stat-icon icon-green">
                              <FileText size={24} />
                            </div>
                          </div>

                          <div className="card stat-card">
                            <div>
                              <div className="stat-title">Allergies Status</div>
                              <div style={{ fontWeight: 800, fontSize: '18px', marginTop: '8px', color: allergies ? 'var(--danger-color)' : 'var(--text-primary)' }}>
                                {allergies ? allergies : 'None documented'}
                              </div>
                              <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '4px' }}>
                                Kept in patient profile
                              </p>
                            </div>
                            <div className="stat-icon icon-red">
                              <AlertTriangle size={24} />
                            </div>
                          </div>
                        </div>

                        {/* Recent Prescriptions list */}
                        <div className="card" style={{ marginBottom: '32px' }}>
                          <h3 style={{ marginBottom: '16px' }}>Appointment Requests & Bookings</h3>
                          {appointments.filter(a => a.status !== 'CANCELLED' && a.status !== 'COMPLETED').length > 0 ? (
                            <div className="table-container">
                              <table className="table">
                                <thead>
                                  <tr>
                                    <th>Doctor Name</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Symptoms</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {appointments.filter(a => a.status !== 'CANCELLED' && a.status !== 'COMPLETED').map((app, index) => (
                                    <tr key={index}>
                                      <td><strong>Dr. {app.doctorName}</strong></td>
                                      <td>{app.appointmentDate}</td>
                                      <td>{app.appointmentTime}</td>
                                      <td>{app.symptoms}</td>
                                      <td>
                                        <span className={`badge badge-${app.status.toLowerCase()}`}>
                                          {app.status}
                                        </span>
                                      </td>
                                      <td>
                                        {app.status === 'PENDING' && (
                                          <button className="btn btn-danger btn-sm" onClick={() => handleCancelAppointment(app.id)}>
                                            Cancel
                                          </button>
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                              No active requests or bookings. Choose the 'Book Appointment' tab to start a request.
                            </div>
                          )}
                        </div>

                        {/* Past Appointments list */}
                        <div className="card" style={{ marginBottom: '32px' }}>
                          <h3 style={{ marginBottom: '16px' }}>Past Appointments & History</h3>
                          {appointments.filter(a => a.status === 'COMPLETED' || a.status === 'CANCELLED' || a.status === 'REJECTED').length > 0 ? (
                            <div className="table-container">
                              <table className="table">
                                <thead>
                                  <tr>
                                    <th>Doctor Name</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Symptoms</th>
                                    <th>Status</th>
                                    <th>Diagnosis & Prescribed Medicines</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {appointments.filter(a => a.status === 'COMPLETED' || a.status === 'CANCELLED' || a.status === 'REJECTED').map((app, index) => {
                                    const matchingPrescription = prescriptions.find(p => 
                                      p.appointmentId === app.id || 
                                      (p.doctorName === app.doctorName && p.prescribedDate === app.appointmentDate)
                                    );
                                    return (
                                      <tr key={index}>
                                        <td><strong>Dr. {app.doctorName}</strong></td>
                                        <td>{app.appointmentDate}</td>
                                        <td>{app.appointmentTime}</td>
                                        <td>{app.symptoms}</td>
                                        <td>
                                          <span className={`badge badge-${app.status.toLowerCase()}`}>
                                            {app.status}
                                          </span>
                                        </td>
                                        <td>
                                          {matchingPrescription ? (
                                            <div>
                                              <div style={{ fontWeight: '600', color: 'var(--text-primary)', marginBottom: '4px' }}>
                                                Issue: {matchingPrescription.diagnosis || 'General Consult'}
                                              </div>
                                              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px' }}>
                                                {matchingPrescription.medicines && matchingPrescription.medicines.map((med, idx) => (
                                                  <span 
                                                    key={idx} 
                                                    className="badge" 
                                                    style={{ 
                                                      background: 'rgba(16, 185, 129, 0.1)', 
                                                      color: 'var(--success-color)', 
                                                      border: '1px solid rgba(16, 185, 129, 0.2)',
                                                      fontSize: '11px',
                                                      padding: '2px 6px'
                                                    }}
                                                  >
                                                    {med.medicineName} ({med.dosage})
                                                  </span>
                                                ))}
                                              </div>
                                            </div>
                                          ) : (
                                            <span style={{ color: 'var(--text-muted)', fontSize: '13px' }}>
                                              No prescription details
                                            </span>
                                          )}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                              No past appointments.
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* B. BOOK APPOINTMENT */}
                    {currentTab === 'book' && (
                      <div>
                        <h1>Doctor Directory</h1>
                        <p className="page-subtitle">Search healthcare providers and request appointments</p>

                        <div className="card" style={{ marginBottom: '32px', display: 'flex', gap: '16px', padding: '20px' }}>
                          <div style={{ flex: 1, position: 'relative' }}>
                            <Search size={18} style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-muted)' }} />
                            <input 
                              type="text" 
                              className="form-control" 
                              style={{ paddingLeft: '48px' }} 
                              placeholder="Search by Specialization (e.g. Cardiologist)"
                              value={searchSpec}
                              onChange={e => setSearchSpec(e.target.value)}
                            />
                          </div>
                          <div style={{ flex: 1, position: 'relative' }}>
                            <Search size={18} style={{ position: 'absolute', left: '16px', top: '16px', color: 'var(--text-muted)' }} />
                            <input 
                              type="text" 
                              className="form-control" 
                              style={{ paddingLeft: '48px' }} 
                              placeholder="Search Doctor by Name"
                              value={searchName}
                              onChange={e => setSearchName(e.target.value)}
                            />
                          </div>
                          <button className="btn btn-primary" onClick={fetchDoctors}>Search</button>
                        </div>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px' }}>
                          {doctors.map((doc, index) => (
                            <div className="card doctor-card" key={index}>
                              <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                                <div className="user-avatar" style={{ width: '48px', height: '48px' }}>
                                  {doc.name.charAt(0)}
                                </div>
                                <div>
                                  <h3 style={{ fontSize: '18px', fontWeight: 700 }}>Dr. {doc.name}</h3>
                                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{doc.hospital}</p>
                                </div>
                              </div>
                              <span className="doctor-specialty">{doc.specialization}</span>
                              <div style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>
                                <div><strong>Experience:</strong> {doc.experience} Years</div>
                                <div><strong>Email:</strong> {doc.email}</div>
                                <div><strong>Contact:</strong> {doc.phone}</div>
                              </div>
                              <button className="btn btn-primary" style={{ marginTop: '12px' }} onClick={() => {
                                setBookingDoctor(doc);
                                setShowBookingModal(true);
                              }}>
                                Book Consultation
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* C. MEDICAL HISTORY */}
                    {currentTab === 'history' && (
                      <div>
                        <h1>Medical History Portfolio</h1>
                        <p className="page-subtitle">Secure medical dossiers and chronic disorders tracking. Last updated: {patientProfileUpdatedAt || 'Initial state'}</p>

                        <form onSubmit={handleUpdateMedicalHistory} className="card" style={{ maxWidth: '800px' }}>
                          <div className="form-group">
                            <label className="form-label">Allergies (e.g. Penicillin, Peanuts, Pollen)</label>
                            <textarea 
                              className="form-control" 
                              rows="2" 
                              placeholder="Describe any allergies you have..."
                              value={allergies}
                              onChange={e => setAllergies(e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Past Diseases & Illnesses</label>
                            <textarea 
                              className="form-control" 
                              rows="3" 
                              placeholder="Chickenpox, Pneumonia, etc..."
                              value={pastDiseases}
                              onChange={e => setPastDiseases(e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Chronic Disorders (e.g. Diabetes, Hypertension, Asthma)</label>
                            <textarea 
                              className="form-control" 
                              rows="3" 
                              placeholder="Any conditions requiring continuous management..."
                              value={chronicDisorders}
                              onChange={e => setChronicDisorders(e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Past Surgeries & Procedures</label>
                            <textarea 
                              className="form-control" 
                              rows="2" 
                              placeholder="Appendectomy (2018), Knee surgery (2021), etc..."
                              value={surgeries}
                              onChange={e => setSurgeries(e.target.value)}
                            />
                          </div>

                          <div className="form-group">
                            <label className="form-label">Current Medications</label>
                            <textarea 
                              className="form-control" 
                              rows="3" 
                              placeholder="List current dosage and pill schedules..."
                              value={currentMedications}
                              onChange={e => setCurrentMedications(e.target.value)}
                            />
                          </div>

                          <button type="submit" className="btn btn-primary" style={{ marginTop: '12px' }}>
                            Update History Portfolio
                          </button>
                        </form>
                      </div>
                    )}

                    {/* D. PRESCRIPTIONS */}
                    {currentTab === 'prescriptions' && (
                      <div>
                        <h1>Digital Prescriptions</h1>
                        <p className="page-subtitle">Your prescription timeline and doctor drug guides</p>

                        {prescriptions.length > 0 ? (
                          <div className="table-container">
                            <table className="table">
                              <thead>
                                <tr>
                                  <th>Date</th>
                                  <th>Doctor Name</th>
                                  <th>Diagnosis</th>
                                  <th>Medicines Count</th>
                                  <th>Action</th>
                                </tr>
                              </thead>
                              <tbody>
                                {prescriptions.map((p, idx) => (
                                  <tr key={idx}>
                                    <td>{p.prescribedDate}</td>
                                    <td><strong>Dr. {p.doctorName}</strong></td>
                                    <td>{p.diagnosis || 'General checkup'}</td>
                                    <td>{p.medicines ? p.medicines.length : 0} Medicines</td>
                                    <td>
                                      <button className="btn btn-outline btn-sm" onClick={() => setViewingPrescription(p)}>
                                        Print Prescription
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        ) : (
                          <div className="card" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                            No prescriptions generated. If you had a session recently, ask your provider to submit a digital RX.
                          </div>
                        )}
                      </div>
                    )}

                    {/* E. AI HEALTH CHAT ROOM */}
                    {currentTab === 'chat' && (
                      <div>
                        <h1>Personalized AI Assistant</h1>
                        <p className="page-subtitle">Dynamic health adviser customized using your medical dossiers and active prescriptions</p>

                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
                          <span style={{ fontSize: '13px', fontWeight: 700, display: 'flex', alignItems: 'center', color: 'var(--text-secondary)' }}>
                            Suggestions:
                          </span>
                          <button className="btn btn-outline btn-sm" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleChipClick("Check my symptoms. I have a minor fever.")}>
                            Symptom Checker
                          </button>
                          <button className="btn btn-outline btn-sm" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleChipClick("Give me a healthy diet recommendation based on my chronic disorders.")}>
                            Diet Advice
                          </button>
                          <button className="btn btn-outline btn-sm" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleChipClick("Remind me of my current medications and dosages.")}>
                            Medicine Reminders
                          </button>
                          <button className="btn btn-outline btn-sm" style={{ padding: '6px 12px', fontSize: '12px' }} onClick={() => handleChipClick("Provide exercise and fitness suggestions for my profile.")}>
                            Fitness Guidance
                          </button>
                        </div>

                        <div className="chat-container">
                          <div className="chat-header">
                            <div className="chat-bot-avatar">
                              <Heart size={20} />
                            </div>
                            <div className="chat-header-info">
                              <h3>Dynamic Clinical Assistant</h3>
                              <span>Active Context-Aware Engine</span>
                            </div>
                          </div>

                          <div className="chat-messages">
                            {chatMessages.map((msg, index) => (
                              <div className={`message-bubble ${msg.sender}`} key={index}>
                                <div className="message-avatar">
                                  {msg.sender === 'bot' ? 'AI' : userName.charAt(0)}
                                </div>
                                <div className="message-content">
                                  {msg.sender === 'bot' && msg.animate ? (
                                    <TypewriterText text={msg.text} />
                                  ) : (
                                    msg.text
                                  )}
                                </div>
                              </div>
                            ))}
                            {isChatLoading && (
                              <div className="message-bubble bot">
                                <div className="message-avatar">AI</div>
                                <div className="message-content" style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                  <span className="dot">Analyzing medical records...</span>
                                </div>
                              </div>
                            )}
                          </div>

                          <form onSubmit={handleSendChatMessage} className="chat-input-area">
                            <input 
                              type="text" 
                              className="form-control" 
                              placeholder="Ask anything about symptoms, medication schedules, diets, or emergencies..."
                              value={chatInput}
                              onChange={e => setChatInput(e.target.value)}
                              disabled={isChatLoading}
                            />
                            <button type="submit" className="btn btn-primary" disabled={isChatLoading}>
                              <Send size={18} />
                            </button>
                          </form>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {/* 2. DOCTOR DASHBOARD VIEWS */}
                {role === 'DOCTOR' && (
                  <>
                    {/* A. OVERVIEW */}
                    {currentTab === 'overview' && (
                      <div>
                        <h1>Doctor Control Portal</h1>
                        <p className="page-subtitle">Monitor appointments, prescriptions, and client databases</p>

                        <div className="dashboard-grid">
                          <div className="card stat-card">
                            <div>
                              <div className="stat-title">Pending Consults</div>
                              <div className="stat-value">{appointments.filter(a => a.status === 'PENDING').length}</div>
                            </div>
                            <div className="stat-icon icon-blue">
                              <Calendar size={24} />
                            </div>
                          </div>

                          <div className="card stat-card">
                            <div>
                              <div className="stat-title">Confirmed Appts</div>
                              <div className="stat-value">{appointments.filter(a => a.status === 'APPROVED' || a.status === 'CONFIRMED' || a.status === 'RESCHEDULED').length}</div>
                            </div>
                            <div className="stat-icon icon-green">
                              <UserCheck size={24} />
                            </div>
                          </div>

                          <div className="card stat-card">
                            <div>
                              <div className="stat-title">Total Patients</div>
                              <div className="stat-value">{allUsers.length}</div>
                            </div>
                            <div className="stat-icon icon-sky">
                              <User size={24} />
                            </div>
                          </div>

                          <div className="card stat-card">
                            <div>
                              <div className="stat-title">Recent Prescriptions</div>
                              <div className="stat-value">{prescriptions.length}</div>
                            </div>
                            <div className="stat-icon icon-red">
                              <FileText size={24} />
                            </div>
                          </div>
                        </div>

                        {/* Recent Appointments table */}
                        <div className="card" style={{ marginBottom: '32px' }}>
                          <h3 style={{ marginBottom: '16px' }}>Today's In-Queue Appts</h3>
                          {appointments.filter(a => {
                            if (a.status === 'CANCELLED' || a.status === 'COMPLETED') return false;
                            const localDate = new Date();
                            const year = localDate.getFullYear();
                            const month = String(localDate.getMonth() + 1).padStart(2, '0');
                            const day = String(localDate.getDate()).padStart(2, '0');
                            const todayStr = `${year}-${month}-${day}`;
                            return a.appointmentDate >= todayStr;
                          }).length > 0 ? (
                            <div className="table-container">
                              <table className="table">
                                <thead>
                                  <tr>
                                    <th>Patient Name</th>
                                    <th>Date</th>
                                    <th>Time</th>
                                    <th>Symptoms</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {appointments.filter(a => {
                                    if (a.status === 'CANCELLED' || a.status === 'COMPLETED') return false;
                                    const localDate = new Date();
                                    const year = localDate.getFullYear();
                                    const month = String(localDate.getMonth() + 1).padStart(2, '0');
                                    const day = String(localDate.getDate()).padStart(2, '0');
                                    const todayStr = `${year}-${month}-${day}`;
                                    return a.appointmentDate >= todayStr;
                                  }).map((app, index) => (
                                    <tr key={index}>
                                      <td><strong>{app.patientName}</strong></td>
                                      <td>{app.appointmentDate}</td>
                                      <td>{app.appointmentTime}</td>
                                      <td>{app.symptoms}</td>
                                      <td>
                                        <span className={`badge badge-${app.status.toLowerCase()}`}>
                                          {app.status}
                                        </span>
                                      </td>
                                      <td style={{ display: 'flex', gap: '8px' }}>
                                        {app.status === 'PENDING' && (
                                          <>
                                            <button className="btn btn-secondary btn-sm" onClick={() => handleUpdateStatus(app.id, 'APPROVED')}>
                                              Approve
                                            </button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleUpdateStatus(app.id, 'REJECTED')}>
                                              Reject
                                            </button>
                                          </>
                                        )}
                                        {(app.status === 'APPROVED' || app.status === 'CONFIRMED' || app.status === 'RESCHEDULED') && (
                                          <>
                                            <button 
                                              className="btn btn-primary btn-sm" 
                                              onClick={() => {
                                                setCompletingAppointmentId(app.id);
                                                setShowPrescriptionModal({ id: app.patientId, name: app.patientName });
                                              }}
                                            >
                                              Complete
                                            </button>
                                            <button className="btn btn-outline btn-sm" onClick={() => {
                                              setRescheduleDate(app.appointmentDate);
                                              setRescheduleTime(app.appointmentTime);
                                              setShowRescheduleModal(app.id);
                                            }}>
                                              Reschedule
                                            </button>
                                          </>
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                              No appointments in active pipeline today.
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* B. APPOINTMENT MANAGEMENT */}
                    {currentTab === 'manage-appointments' && (
                      <div>
                        <h1>Consultations Pipeline</h1>
                        <p className="page-subtitle">Approve, reject, reschedule or mark appointments as completed</p>

                        <div className="card">
                          {appointments.length > 0 ? (
                            <div className="table-container">
                              <table className="table">
                                <thead>
                                  <tr>
                                    <th>Patient Name</th>
                                    <th>Scheduled Date</th>
                                    <th>Scheduled Time</th>
                                    <th>Reported Symptoms</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {appointments.map((app, index) => (
                                    <tr key={index}>
                                      <td><strong>{app.patientName}</strong></td>
                                      <td>{app.appointmentDate}</td>
                                      <td>{app.appointmentTime}</td>
                                      <td>{app.symptoms}</td>
                                      <td>
                                        <span className={`badge badge-${app.status.toLowerCase()}`}>
                                          {app.status}
                                        </span>
                                      </td>
                                      <td style={{ display: 'flex', gap: '8px' }}>
                                        {app.status === 'PENDING' && (
                                          <>
                                            <button className="btn btn-secondary btn-sm" onClick={() => handleUpdateStatus(app.id, 'APPROVED')}>
                                              Accept
                                            </button>
                                            <button className="btn btn-danger btn-sm" onClick={() => handleUpdateStatus(app.id, 'REJECTED')}>
                                              Reject
                                            </button>
                                          </>
                                        )}
                                        {app.status !== 'COMPLETED' && app.status !== 'CANCELLED' && app.status !== 'REJECTED' && (
                                          <>
                                            <button 
                                              className="btn btn-primary btn-sm" 
                                              onClick={() => {
                                                setCompletingAppointmentId(app.id);
                                                setShowPrescriptionModal({ id: app.patientId, name: app.patientName });
                                              }}
                                            >
                                              Mark Done
                                            </button>
                                            <button className="btn btn-outline btn-sm" onClick={() => {
                                              setRescheduleDate(app.appointmentDate);
                                              setRescheduleTime(app.appointmentTime);
                                              setShowRescheduleModal(app.id);
                                            }}>
                                              Reschedule
                                            </button>
                                          </>
                                        )}
                                      </td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          ) : (
                            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                              No appointments logged under your ID.
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* C. PATIENT PROFILES LIST */}
                    {currentTab === 'patient-list' && (
                      <div>
                        <h1>Patient Health Records</h1>
                        <p className="page-subtitle">View complete medical files and prescribe digital drugs</p>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '24px' }}>
                          {allUsers.map((pat, idx) => (
                            <div className="card" key={idx}>
                              <div style={{ display: 'flex', gap: '16px', alignItems: 'center', marginBottom: '16px' }}>
                                <div className="user-avatar" style={{ width: '48px', height: '48px', backgroundColor: 'var(--secondary-color)' }}>
                                  {pat.name.charAt(0)}
                                </div>
                                <div>
                                  <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{pat.name}</h3>
                                  <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>Age: {pat.age} | {pat.gender}</p>
                                </div>
                              </div>
                              
                              <div style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
                                <div style={{ marginBottom: '6px' }}>
                                  <strong>Allergies:</strong> {pat.allergies ? pat.allergies : 'None'}
                                </div>
                                <div>
                                  <strong>Chronic Conditions:</strong> {pat.chronicDisorders ? pat.chronicDisorders : 'None reported'}
                                </div>
                              </div>

                              <div style={{ display: 'flex', gap: '8px' }}>
                                <button className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={() => setSelectedPatient(pat)}>
                                  View File
                                </button>
                                <button className="btn btn-primary btn-sm" style={{ flex: 1 }} onClick={() => setShowPrescriptionModal(pat)}>
                                  New RX
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </>
            )}
          </div>
        </>
      )}

      {/* 4. MODALS & FORMS OVERLAYS */}
      
      {/* A. PATIENT BOOKING MODAL */}
      {showBookingModal && bookingDoctor && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 style={{ marginBottom: '8px' }}>Book Appointment</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Consultation request with <strong>Dr. {bookingDoctor.name}</strong> ({bookingDoctor.specialization})
            </p>

            <form onSubmit={handleBookAppointment}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Preferred Date</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={bookingDate}
                    onChange={e => setBookingDate(e.target.value)}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Preferred Time</label>
                  <input 
                    type="time" 
                    className="form-control" 
                    value={bookingTime}
                    onChange={e => setBookingTime(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Symptoms / Brief Reason for Visit</label>
                <textarea 
                  className="form-control" 
                  rows="3" 
                  placeholder="e.g. Mild headache, chest congestion, yearly checkup..."
                  value={bookingSymptoms}
                  onChange={e => setBookingSymptoms(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowBookingModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Send Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* B. DOCTOR RESCHEDULE APPOINTMENT MODAL */}
      {showRescheduleModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h2 style={{ marginBottom: '8px' }}>Reschedule Appointment</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Select a new date and time for this consultation
            </p>

            <form onSubmit={handleReschedule}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">New Date</label>
                  <input 
                    type="date" 
                    className="form-control" 
                    value={rescheduleDate}
                    onChange={e => setRescheduleDate(e.target.value)}
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">New Time</label>
                  <input 
                    type="time" 
                    className="form-control" 
                    value={rescheduleTime}
                    onChange={e => setRescheduleTime(e.target.value)}
                    required 
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" className="btn btn-outline" onClick={() => setShowRescheduleModal(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* C. DOCTOR CREATE PRESCRIPTION MODAL */}
      {showPrescriptionModal && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <h2 style={{ marginBottom: '4px' }}>Write Digital Rx</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '24px' }}>
              Creating prescription guidelines for patient: <strong>{showPrescriptionModal.name}</strong>
            </p>

            <form onSubmit={handleSavePrescription}>
              <div className="form-group">
                <label className="form-label">Diagnosis</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="e.g. Acute Bronchitis"
                  value={newDiagnosis}
                  onChange={e => setNewDiagnosis(e.target.value)}
                  required 
                />
              </div>

              <div style={{ marginBottom: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                  <span className="form-label">Medicines list</span>
                  <button type="button" className="btn btn-outline btn-sm" onClick={() => {
                    setNewMedicines([...newMedicines, { name: '', dosage: '', duration: '', morning: '0', afternoon: '0', night: '0' }]);
                  }}>
                    <Plus size={14} /> Add Medicine
                  </button>
                </div>

                {newMedicines.map((med, idx) => (
                  <div key={idx} style={{
                    padding: '16px',
                    border: '1px solid var(--border-color)',
                    borderRadius: '12px',
                    marginBottom: '12px',
                    background: 'var(--bg-color)',
                    position: 'relative'
                  }}>
                    {newMedicines.length > 1 && (
                      <button 
                        type="button" 
                        style={{
                          position: 'absolute',
                          right: '12px',
                          top: '12px',
                          background: 'transparent',
                          border: 'none',
                          color: 'var(--danger-color)',
                          cursor: 'pointer'
                        }}
                        onClick={() => {
                          setNewMedicines(newMedicines.filter((_, i) => i !== idx));
                        }}
                      >
                        <Trash size={16} />
                      </button>
                    )}

                    <div className="form-group">
                      <label className="form-label">Medicine Name</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="Amoxicillin 500mg"
                        value={med.name}
                        onChange={e => {
                          const updated = [...newMedicines];
                          updated[idx].name = e.target.value;
                          setNewMedicines(updated);
                        }}
                        required 
                      />
                    </div>

                    <div className="form-row">
                      <div className="form-group">
                        <label className="form-label">Dosage</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          placeholder="1 pill"
                          value={med.dosage}
                          onChange={e => {
                            const updated = [...newMedicines];
                            updated[idx].dosage = e.target.value;
                            setNewMedicines(updated);
                          }}
                          required 
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Duration</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          placeholder="7 Days"
                          value={med.duration}
                          onChange={e => {
                            const updated = [...newMedicines];
                            updated[idx].duration = e.target.value;
                            setNewMedicines(updated);
                          }}
                          required 
                        />
                      </div>
                    </div>

                    <div className="form-group">
                      <label className="form-label">Schedule Timing</label>
                      <div style={{ display: 'flex', gap: '20px', marginTop: '6px' }}>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                          <input 
                            type="checkbox" 
                            checked={med.morning === '1'}
                            onChange={e => {
                              const updated = [...newMedicines];
                              updated[idx].morning = e.target.checked ? '1' : '0';
                              setNewMedicines(updated);
                            }}
                          />
                          Morning (Breakfast)
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                          <input 
                            type="checkbox" 
                            checked={med.afternoon === '1'}
                            onChange={e => {
                              const updated = [...newMedicines];
                              updated[idx].afternoon = e.target.checked ? '1' : '0';
                              setNewMedicines(updated);
                            }}
                          />
                          Afternoon (Lunch)
                        </label>
                        <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '14px' }}>
                          <input 
                            type="checkbox" 
                            checked={med.night === '1'}
                            onChange={e => {
                              const updated = [...newMedicines];
                              updated[idx].night = e.target.checked ? '1' : '0';
                              setNewMedicines(updated);
                            }}
                          />
                          Night (Dinner)
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="form-group">
                <label className="form-label">Doctor Instructions / Guidance</label>
                <textarea 
                  className="form-control" 
                  rows="3" 
                  placeholder="e.g. Take with food, complete full course of medication, avoid alcohol..."
                  value={newInstructions}
                  onChange={e => setNewInstructions(e.target.value)}
                />
              </div>

              <div style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '24px' }}>
                <button type="button" className="btn btn-outline" onClick={() => { setShowPrescriptionModal(null); setCompletingAppointmentId(null); }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Save & Publish RX
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* D. PATIENT FULL PORTFOLIO DRAWER / VIEW FILE (DOCTOR VIEW) */}
      {selectedPatient && (
        <div className="modal-overlay">
          <div className="modal-content" style={{ maxWidth: '650px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              <h2>Patient Clinical dossier</h2>
              <button className="btn btn-outline btn-sm" onClick={() => setSelectedPatient(null)}>Close</button>
            </div>

            <div style={{ display: 'flex', gap: '16px', alignItems: 'center', padding: '16px', background: 'var(--bg-color)', borderRadius: '12px', marginBottom: '24px' }}>
              <div className="user-avatar" style={{ width: '48px', height: '48px', fontSize: '18px' }}>{selectedPatient.name.charAt(0)}</div>
              <div>
                <h3 style={{ fontSize: '18px', fontWeight: 700 }}>{selectedPatient.name}</h3>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Email: {selectedPatient.email} | Phone: {selectedPatient.phone}
                </p>
                <p style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                  Age: {selectedPatient.age} | Gender: {selectedPatient.gender}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary-color)', marginBottom: '4px' }}>
                  Allergies
                </h4>
                <p style={{ fontSize: '14px', padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  {selectedPatient.allergies ? selectedPatient.allergies : 'No allergies reported.'}
                </p>
              </div>

              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary-color)', marginBottom: '4px' }}>
                  Past Diseases & Illnesses
                </h4>
                <p style={{ fontSize: '14px', padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  {selectedPatient.pastDiseases ? selectedPatient.pastDiseases : 'No past diseases reported.'}
                </p>
              </div>

              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary-color)', marginBottom: '4px' }}>
                  Chronic Disorders
                </h4>
                <p style={{ fontSize: '14px', padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  {selectedPatient.chronicDisorders ? selectedPatient.chronicDisorders : 'No chronic conditions reported.'}
                </p>
              </div>

              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary-color)', marginBottom: '4px' }}>
                  Past Surgeries & Procedures
                </h4>
                <p style={{ fontSize: '14px', padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  {selectedPatient.surgeries ? selectedPatient.surgeries : 'No surgical records.'}
                </p>
              </div>

              <div>
                <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary-color)', marginBottom: '4px' }}>
                  Current Medications
                </h4>
                <p style={{ fontSize: '14px', padding: '12px', background: 'var(--bg-color)', border: '1px solid var(--border-color)', borderRadius: '8px' }}>
                  {selectedPatient.currentMedications ? selectedPatient.currentMedications : 'No medications documented.'}
                </p>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '32px', borderTop: '1px solid var(--border-color)', paddingTop: '16px' }}>
              <button 
                className="btn btn-primary" 
                style={{ flex: 1 }}
                onClick={() => {
                  setShowPrescriptionModal(selectedPatient);
                  setSelectedPatient(null);
                }}
              >
                Create Digital Rx
              </button>
              <button className="btn btn-outline" style={{ flex: 1 }} onClick={() => setSelectedPatient(null)}>
                Back to Patient List
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
