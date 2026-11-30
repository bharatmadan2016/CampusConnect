import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  ShieldAlert,
  Wrench,
  Building,
  GraduationCap,
  Eye,
  EyeOff,
  Lock,
  Mail,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import toast from 'react-hot-toast';

export const RoleLogin = ({ targetRole }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [forgotPasswordMsg, setForgotPasswordMsg] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const roleMeta = {
    Admin: {
      title: 'Administrator Login',
      badge: 'System Admin Portal',
      description: 'Sign in to access platform governance, user roles, and departmental oversight.',
      icon: ShieldAlert,
      themeColor: 'rose',
      borderAccent: 'border-rose-200',
      badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
      btnClass: 'bg-rose-600 hover:bg-rose-700 focus:ring-rose-500 shadow-rose-600/25',
      defaultDashboard: '/admin-dashboard'
    },
    Staff: {
      title: 'Staff & Technician Login',
      badge: 'Maintenance Portal',
      description: 'Sign in to review assigned hostel tickets, update progress, and log resolutions.',
      icon: Wrench,
      themeColor: 'blue',
      borderAccent: 'border-blue-200',
      badgeClass: 'bg-blue-50 text-blue-700 border-blue-200',
      btnClass: 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500 shadow-blue-600/25',
      defaultDashboard: '/staff-dashboard'
    },
    Warden: {
      title: 'Hostel Warden Login',
      badge: 'Supervisory Portal',
      description: 'Sign in to monitor hostel resident complaints, manage rooms, and post notices.',
      icon: Building,
      themeColor: 'purple',
      borderAccent: 'border-purple-200',
      badgeClass: 'bg-purple-50 text-purple-700 border-purple-200',
      btnClass: 'bg-purple-600 hover:bg-purple-700 focus:ring-purple-500 shadow-purple-600/25',
      defaultDashboard: '/warden-dashboard'
    },
    Student: {
      title: 'Student Resident Login',
      badge: 'Resident Portal',
      description: 'Sign in to submit complaints, track live progress, and view hostel updates.',
      icon: GraduationCap,
      themeColor: 'indigo',
      borderAccent: 'border-indigo-200',
      badgeClass: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      btnClass: 'bg-indigo-600 hover:bg-indigo-700 focus:ring-indigo-500 shadow-indigo-600/25',
      defaultDashboard: '/dashboard'
    }
  };

  const meta = roleMeta[targetRole] || roleMeta.Student;
  const RoleIcon = meta.icon;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error('Please enter both email and password');
      return;
    }

    try {
      setIsLoading(true);
      const res = await login(email.trim(), password);

      // Verify the authenticated account's actual role against targetRole
      const actualRole = res.user?.role;
      if (actualRole !== targetRole) {
        toast((t) => (
          <span className="text-xs">
            Notice: You are signed in as <strong>{actualRole}</strong>. Redirecting to your authorized dashboard.
          </span>
        ), { icon: 'ℹ️' });
      } else {
        toast.success(`Welcome, ${res.user?.name}!`);
      }

      // Determine destination based on verified actual role
      let destination = '/dashboard';
      if (actualRole === 'Staff') destination = '/staff-dashboard';
      if (actualRole === 'Warden') destination = '/warden-dashboard';
      if (actualRole === 'Admin') destination = '/admin-dashboard';

      const origin = location.state?.from?.pathname || destination;
      navigate(origin, { replace: true });
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Invalid credentials or server unavailable';
      toast.error(errMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-between p-4 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-600/15 rounded-full blur-3xl pointer-events-none" />

      {/* Top back navigation */}
      <header className="relative z-10 max-w-5xl mx-auto w-full py-4">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Role Selection</span>
        </Link>
      </header>

      {/* Form Card */}
      <div className="relative z-10 w-full max-w-md mx-auto my-auto bg-white rounded-2xl shadow-2xl border border-slate-100 p-8">
        <div className="text-center mb-6">
          <div
            className={`inline-flex h-12 w-12 rounded-xl items-center justify-center font-bold text-xl shadow-md mb-3 border ${meta.badgeClass}`}
          >
            <RoleIcon className="w-6 h-6" />
          </div>
          <div className="flex justify-center mb-1">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}
            >
              {meta.badge}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            {meta.title}
          </h1>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            {meta.description}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail className="h-4 w-4" />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={`${targetRole.toLowerCase()}@campus.edu`}
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock className="h-4 w-4" />
              </div>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-600 focus:border-transparent transition-all"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          {/* Remember Me & Forgot Password */}
          <div className="flex items-center justify-between text-xs pt-1">
            <label className="flex items-center gap-2 cursor-pointer text-slate-600 font-medium">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 h-3.5 w-3.5"
              />
              <span>Remember me</span>
            </label>

            <button
              type="button"
              onClick={() => setForgotPasswordMsg(!forgotPasswordMsg)}
              className="text-indigo-600 hover:text-indigo-800 font-semibold"
            >
              Forgot password?
            </button>
          </div>

          {forgotPasswordMsg && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-800 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                Please contact the Hostel Warden or IT Administration desk to issue a verified password reset credential.
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full mt-2 text-white font-semibold py-2.5 px-4 rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 transition-all flex items-center justify-center gap-2 shadow-md disabled:opacity-50 ${meta.btnClass}`}
          >
            {isLoading ? (
              <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>
                <span>Sign in as {targetRole}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Student registration or alternate role switch */}
        <div className="mt-6 pt-5 border-t border-slate-100 text-center space-y-2">
          {targetRole === 'Student' ? (
            <p className="text-xs text-slate-500">
              New resident student without an account?{' '}
              <Link
                to="/register"
                className="font-bold text-indigo-600 hover:text-indigo-800 transition-colors"
              >
                Register here
              </Link>
            </p>
          ) : (
            <p className="text-xs text-slate-500">
              Need account provisioning? Contact your Campus Administrator.
            </p>
          )}

          <div className="pt-2">
            <Link
              to="/"
              className="text-[11px] font-semibold text-slate-400 hover:text-slate-600 block"
            >
              ← Choose a different role
            </Link>
          </div>
        </div>
      </div>

      <footer className="relative z-10 text-center text-xs text-slate-600 py-4">
        Campus Connect • Secure Role-Based Access
      </footer>
    </div>
  );
};
