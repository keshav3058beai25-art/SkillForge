import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import FormInput from '../components/FormInput';
import { useToast } from '../context/ToastContext';
import { validateRegistrationForm, hasFormErrors } from '../utils/validation';
import './Register.css';

const STORAGE_KEY = 'skillforge_student_profile';

/**
 * Register Page Component
 * Demonstrates a complete Student Registration Form with field-level validation,
 * password rules, confirmation matching, terms checkbox, localStorage persistence,
 * and Toast notifications.
 */
function Register() {
  const { showToast } = useToast();

  const [savedProfile, setSavedProfile] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const [formData, setFormData] = useState({
    fullName: savedProfile?.fullName || '',
    email: savedProfile?.email || '',
    password: '',
    confirmPassword: '',
    track: savedProfile?.track || 'Frontend',
    agreeTerms: false,
  });

  const [errors, setErrors] = useState({});

  const trackOptions = [
    { value: 'Frontend', label: 'Frontend Engineering (HTML, CSS, JS, React)' },
    { value: 'Computer Science', label: 'Computer Science & DSA' },
    { value: 'Full Stack', label: 'Full Stack Web Development' },
  ];

  const handleFieldChange = (field) => (e) => {
    const value =
      e.target.type === 'checkbox' ? e.target.checked : e.target.value;
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validateRegistrationForm(formData);
    setErrors(validationErrors);

    if (hasFormErrors(validationErrors)) {
      showToast('Please fix the highlighted registration errors.', 'error');
      return;
    }

    const profile = {
      fullName: formData.fullName.trim(),
      email: formData.email.trim(),
      track: formData.track,
      registeredAt: new Date().toISOString().split('T')[0],
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    setSavedProfile(profile);
    setFormData((prev) => ({ ...prev, password: '', confirmPassword: '' }));
    showToast(`Welcome to SkillForge, ${profile.fullName}!`, 'success');
  };

  const handleResetProfile = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSavedProfile(null);
    setFormData({
      fullName: '',
      email: '',
      password: '',
      confirmPassword: '',
      track: 'Frontend',
      agreeTerms: false,
    });
    setErrors({});
    showToast('Student registration cleared.', 'info');
  };

  return (
    <div className="register-page page-container">
      <header className="page-header">
        <span className="page-tag">🎓 Student Onboarding</span>
        <h1 className="page-title">Student Registration</h1>
        <p className="page-subtitle">
          Create your SkillForge learner profile and select your primary study track.
        </p>
      </header>

      <div className="register-layout">
        <section className="register-card">
          <h2 className="register-card-title">
            {savedProfile ? 'Update Registration' : 'Create Student Account'}
          </h2>

          <form onSubmit={handleSubmit} noValidate>
            <FormInput
              label="Full Name"
              name="fullName"
              value={formData.fullName}
              onChange={handleFieldChange('fullName')}
              placeholder="e.g. Keshav Sharma"
              error={errors.fullName}
              required
            />

            <FormInput
              label="Email Address"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleFieldChange('email')}
              placeholder="e.g. keshav@college.edu"
              error={errors.email}
              required
            />

            <FormInput
              label="Preferred Learning Track"
              name="track"
              type="select"
              value={formData.track}
              onChange={handleFieldChange('track')}
              options={trackOptions}
              error={errors.track}
              required
            />

            <FormInput
              label="Password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleFieldChange('password')}
              placeholder="Min 8 chars, 1 uppercase & 1 number"
              error={errors.password}
              required
            />

            <FormInput
              label="Confirm Password"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleFieldChange('confirmPassword')}
              placeholder="Re-enter your password"
              error={errors.confirmPassword}
              required
            />

            <div className="register-checkbox-group">
              <label className="register-checkbox-label">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={handleFieldChange('agreeTerms')}
                />
                <span>
                  I agree to the SkillForge academic integrity & study guidelines.
                </span>
              </label>
              {errors.agreeTerms && (
                <span className="form-input-error" role="alert">
                  {errors.agreeTerms}
                </span>
              )}
            </div>

            <button type="submit" className="btn-register-submit">
              {savedProfile ? 'Update Profile' : 'Complete Registration'}
            </button>
          </form>
        </section>

        <aside className="register-summary-card">
          <h2 className="register-card-title">Learner Status</h2>
          {savedProfile ? (
            <div className="registered-profile-box">
              <span className="registered-badge">Registered ✅</span>
              <h3>{savedProfile.fullName}</h3>
              <p className="registered-email">{savedProfile.email}</p>
              <p className="registered-meta">
                Track: <strong>{savedProfile.track}</strong>
              </p>
              <p className="registered-meta">
                Joined: {savedProfile.registeredAt}
              </p>

              <div className="registered-actions">
                <Link to="/dashboard" className="dash-btn-primary">
                  Go to Dashboard →
                </Link>
                <button
                  type="button"
                  className="sf-btn-cancel"
                  onClick={handleResetProfile}
                >
                  Clear Registration
                </button>
              </div>
            </div>
          ) : (
            <div className="register-empty-state">
              <p>
                Fill out the registration form to save your learner profile and
                preferred curriculum track locally.
              </p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

export default Register;
