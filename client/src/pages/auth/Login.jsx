import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, Mail, Lock, AlertCircle, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const from = location.state?.from?.pathname || '/dashboard';

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(formData);
      // Route based on role
      if (user.role === 'ADMIN') {
        navigate('/admin');
      } else if (user.role === 'SECURITY_STAFF') {
        navigate('/security');
      } else {
        navigate(from === '/login' ? '/dashboard' : from);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Quick fill helper for evaluator convenience
  const fillDemoAccount = (email) => {
    setFormData({
      email,
      password: 'Password@123'
    });
    setError('');
  };

  return (
    <div className="min-h-[80vh] flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-12 h-12 rounded-2xl bg-vit-navy flex items-center justify-center text-amber-400 mx-auto shadow-md">
          <Shield className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-2xl font-extrabold text-slate-900 tracking-tight">
          Sign In to VIT Campus Portal
        </h2>
        <p className="mt-1 text-xs text-slate-500">
          Enter your registered institutional credentials to access reports and claims
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm border border-slate-200 sm:rounded-2xl sm:px-10">
          
          {error && (
            <div className="mb-5 p-3 rounded-lg bg-rose-50 border border-rose-200 flex items-start space-x-2 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                VIT Institutional Email
              </label>
              <div className="relative">
                <input
                  type="email"
                  name="email"
                  required
                  placeholder="@vitstudent.ac.in or @vit.ac.in"
                  value={formData.email}
                  onChange={handleChange}
                  className="input-field pl-10"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="block text-xs font-semibold text-slate-700">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-[11px] text-vit-blue hover:underline font-medium"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  type="password"
                  name="password"
                  required
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="input-field pl-10"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full mt-2"
            >
              {loading ? 'Authenticating...' : 'Sign In'}
            </button>
          </form>

          {/* Demo logins: shown by the dev server only, never in a production build */}
          {import.meta.env.DEV && <div className="mt-6 pt-6 border-t border-slate-100">
            <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 text-center">
              Quick Evaluator Demo Logins
            </p>
            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <button
                type="button"
                onClick={() => fillDemoAccount('21bce1001@vitstudent.ac.in')}
                className="p-2 text-left bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 transition-colors"
              >
                <span className="font-bold text-slate-800 block">Student Demo</span>
                <span className="text-slate-500 font-mono text-[10px]">Aarav (21BCE)</span>
              </button>

              <button
                type="button"
                onClick={() => fillDemoAccount('rajesh.kumar@vit.ac.in')}
                className="p-2 text-left bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 transition-colors"
              >
                <span className="font-bold text-slate-800 block">Faculty Demo</span>
                <span className="text-slate-500 font-mono text-[10px]">Dr. Rajesh (SENSE)</span>
              </button>

              <button
                type="button"
                onClick={() => fillDemoAccount('security.ramesh@vit.ac.in')}
                className="p-2 text-left bg-blue-50/60 hover:bg-blue-100/60 rounded border border-blue-200 transition-colors"
              >
                <span className="font-bold text-blue-900 block">Security Staff</span>
                <span className="text-blue-700 font-mono text-[10px]">Officer Ramesh</span>
              </button>

              <button
                type="button"
                onClick={() => fillDemoAccount('admin.portal@vit.ac.in')}
                className="p-2 text-left bg-purple-50/60 hover:bg-purple-100/60 rounded border border-purple-200 transition-colors"
              >
                <span className="font-bold text-purple-900 block">Portal Admin</span>
                <span className="text-purple-700 font-mono text-[10px]">Central Admin</span>
              </button>
            </div>
            <p className="text-[10px] text-slate-400 text-center mt-2">
              Default password: <code className="text-slate-600 font-mono">Password@123</code>
            </p>
          </div>}

          <div className="mt-6 text-center text-xs text-slate-500">
            Don't have a verified account?{' '}
            <Link to="/register" className="font-semibold text-vit-blue hover:underline">
              Register with VIT Email
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
