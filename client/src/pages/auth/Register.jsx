import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Shield, Mail, Lock, User, Hash, Building, AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { authService } from '../../services/authService';
import { useAuth } from '../../context/AuthContext';
import Modal from '../../components/common/Modal';

export default function Register() {
  const { loginWithSession } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    full_name: '',
    email: '',
    password: '',
    confirm_password: '',
    role: 'STUDENT',
    vit_id: '',
    department: 'SCOPE',
    year_or_category: '3rd Year B.Tech',
    phone: ''
  });

  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);
  
  // OTP Verification Modal State
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [devOtp, setDevOtp] = useState('');
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const validateLocal = () => {
    const isStudent = formData.role === 'STUDENT';
    const email = formData.email.trim().toLowerCase();

    if (isStudent && !email.endsWith('@vitstudent.ac.in')) {
      return 'Students must register with an @vitstudent.ac.in email address.';
    }

    if (!isStudent && !email.endsWith('@vit.ac.in')) {
      return 'Faculty and staff must register with an @vit.ac.in email address.';
    }

    if (formData.password !== formData.confirm_password) {
      return 'Passwords do not match.';
    }

    if (formData.password.length < 8) {
      return 'Password must be at least 8 characters long.';
    }

    return null;
  };

  const handleRequestOtp = async (e) => {
    e.preventDefault();
    setError('');

    const localError = validateLocal();
    if (localError) {
      setError(localError);
      return;
    }

    setLoading(true);
    try {
      const res = await authService.requestRegistrationOtp(formData);
      if (res.success) {
        if (res.devOtp) setDevOtp(res.devOtp);
        setShowOtpModal(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to dispatch verification code.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setOtpError('');

    if (!otpCode || otpCode.trim().length !== 6) {
      setOtpError('Please enter the 6-digit OTP code.');
      return;
    }

    setOtpLoading(true);
    try {
      const res = await authService.verifyOtpAndRegister({
        ...formData,
        email: formData.email.trim().toLowerCase(),
        otp: otpCode.trim()
      });

      if (res.pendingApproval) {
        setShowOtpModal(false);
        setNotice(res.message);
        return;
      }

      if (res.success && res.token && res.user) {
        loginWithSession(res);
        setShowOtpModal(false);

        if (res.user.role === 'ADMIN') navigate('/admin');
        else if (res.user.role === 'SECURITY_STAFF') navigate('/security');
        else navigate('/dashboard');
      }
    } catch (err) {
      setOtpError(err.response?.data?.message || err.message || 'Verification failed.');
    } finally {
      setOtpLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center py-10 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center">
        <div className="w-12 h-12 rounded-2xl bg-vit-navy flex items-center justify-center text-amber-400 mx-auto shadow-md">
          <Shield className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900 tracking-tight">
          Create VIT Campus Account
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Campus-only platform. Institutional identity verification required via OTP.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-xl">
        <div className="bg-white py-8 px-6 shadow-sm border border-slate-200 sm:rounded-2xl sm:px-10">
          
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-start space-x-2 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {notice && (
            <div role="status" className="mb-5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 flex items-start space-x-2 text-emerald-800 text-xs">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{notice}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleRequestOtp}>
            
            {/* Role Selection */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Institutional Role
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['STUDENT', 'FACULTY', 'SECURITY_STAFF'].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => {
                      setFormData(prev => ({
                        ...prev,
                        role: r,
                        email: r === 'STUDENT' ? prev.email.replace('@vit.ac.in', '@vitstudent.ac.in') : prev.email.replace('@vitstudent.ac.in', '@vit.ac.in')
                      }));
                    }}
                    className={`py-2 px-3 text-xs font-semibold rounded-lg border text-center transition-all ${
                      formData.role === r
                        ? 'bg-vit-navy text-white border-vit-navy shadow-sm'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {r.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="full_name"
                  required
                  placeholder="Aarav Sharma"
                  value={formData.full_name}
                  onChange={handleChange}
                  className="input-field pl-10"
                />
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </div>

            {/* Email */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  VIT Institutional Email
                </label>
                <span className="text-[10px] text-vit-blue font-mono font-semibold">
                  {formData.role === 'STUDENT' ? '@vitstudent.ac.in' : '@vit.ac.in'}
                </span>
              </div>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  required
                  placeholder={formData.role === 'STUDENT' ? '21bce1001@vitstudent.ac.in' : 'name.initial@vit.ac.in'}
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field pl-10"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </div>

            {/* VIT ID & Department */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {formData.role === 'STUDENT' ? 'Registration No.' : 'Employee ID'}
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="vit_id"
                    required
                    placeholder={formData.role === 'STUDENT' ? '21BCE1001' : 'EMP50123'}
                    value={formData.vit_id}
                    onChange={handleChange}
                    className="input-field pl-10 uppercase"
                  />
                  <Hash className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  School / Department
                </label>
                <div className="relative">
                  <input
                    type="text"
                    name="department"
                    required
                    placeholder="e.g. SCOPE, SENSE, Security"
                    value={formData.department}
                    onChange={handleChange}
                    className="input-field pl-10"
                  />
                  <Building className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
              </div>
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    name="password"
                    required
                    placeholder="Min 8 chars, 1 capital, 1 digit"
                    value={formData.password}
                    onChange={handleChange}
                    className="input-field pl-10"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type="password"
                    name="confirm_password"
                    required
                    placeholder="Re-enter password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    className="input-field pl-10"
                  />
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary w-full"
              >
                {loading ? 'Validating institutional domain...' : 'Send Verification OTP'}
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-xs text-slate-500">
            Already have a registered account?{' '}
            <Link to="/login" className="font-semibold text-vit-blue hover:underline">
              Sign In Here
            </Link>
          </div>
        </div>
      </div>

      {/* Step 2: OTP Verification Modal */}
      <Modal
        isOpen={showOtpModal}
        onClose={() => setShowOtpModal(false)}
        title="Verify Institutional Email"
      >
        <div className="space-y-4">
          <div className="text-center">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-vit-blue flex items-center justify-center mx-auto mb-2">
              <KeyRound className="w-6 h-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-900">Enter 6-Digit OTP Code</h4>
            <p className="text-xs text-slate-500 mt-1">
              We dispatched a verification code to <span className="font-semibold font-mono text-slate-800">{formData.email}</span>. Valid for 10 minutes.
            </p>
          </div>

          {devOtp && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-center">
              <span className="text-xs text-amber-800 font-semibold block">Dev Test Simulation Code:</span>
              <span className="text-xl font-mono font-bold tracking-widest text-amber-900">{devOtp}</span>
            </div>
          )}

          {otpError && (
            <div className="p-2.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{otpError}</span>
            </div>
          )}

          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <input
              type="text"
              maxLength="6"
              required
              autoFocus
              placeholder="000000"
              value={otpCode}
              onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, ''))}
              className="w-full text-center text-2xl font-mono font-bold tracking-widest py-3 border-2 border-slate-300 rounded-xl focus:border-vit-blue focus:outline-none"
            />

            <div className="flex space-x-2">
              <button
                type="button"
                onClick={() => setShowOtpModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={otpLoading || otpCode.length !== 6}
                className="btn-primary flex-1"
              >
                {otpLoading ? 'Verifying...' : 'Confirm & Register'}
              </button>
            </div>
          </form>
        </div>
      </Modal>

    </div>
  );
}
