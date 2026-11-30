import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldAlert,
  Wrench,
  Building,
  GraduationCap,
  ArrowRight,
  CheckCircle,
  Building2,
  Clock,
  Sparkles,
  Lock,
  PhoneCall,
  Megaphone
} from 'lucide-react';
import { Footer } from '../../components/common/Footer';

export const HomePage = () => {
  const navigate = useNavigate();

  const roles = [
    {
      id: 'Admin',
      title: 'Administrator',
      subtitle: 'System & Institutional Governance',
      description:
        'Manage the entire application, users, permissions, departmental routing, and institutional system settings.',
      icon: ShieldAlert,
      badge: 'Full Access',
      color: 'rose',
      borderHover: 'hover:border-rose-400',
      bgGradient: 'from-rose-500/10 via-rose-500/5 to-transparent',
      accentBg: 'bg-rose-50 text-rose-600 border-rose-200',
      buttonBg: 'bg-rose-600 hover:bg-rose-700 text-white shadow-rose-600/25',
      route: '/login/admin',
      features: ['User & Role Management', 'Service Analytics', 'Hostel Infrastructure']
    },
    {
      id: 'Staff',
      title: 'Staff / Technician',
      subtitle: 'Departmental Task Resolution',
      description:
        'Access staff-specific features, maintenance work orders, progress tracking, and resolution proof.',
      icon: Wrench,
      badge: 'Workforce',
      color: 'blue',
      borderHover: 'hover:border-blue-400',
      bgGradient: 'from-blue-500/10 via-blue-500/5 to-transparent',
      accentBg: 'bg-blue-50 text-blue-600 border-blue-200',
      buttonBg: 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-600/25',
      route: '/login/staff',
      features: ['Active Work Queue', 'Status Timeline Updates', 'Resolution Remarks']
    },
    {
      id: 'Warden',
      title: 'Hostel Warden',
      subtitle: 'Hostel Operations & Safety',
      description:
        'Manage hostel operations, student records, room allocations, complaint escalations, and official notices.',
      icon: Building,
      badge: 'Supervisory',
      color: 'purple',
      borderHover: 'hover:border-purple-400',
      bgGradient: 'from-purple-500/10 via-purple-500/5 to-transparent',
      accentBg: 'bg-purple-50 text-purple-600 border-purple-200',
      buttonBg: 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-600/25',
      route: '/login/warden',
      features: ['Block & Room Oversight', 'Escalation Monitor', 'Campus Bulletins']
    },
    {
      id: 'Student',
      title: 'Resident Student',
      subtitle: 'Hostel Resident Services',
      description:
        'Access personal profile, room details, lodging complaints, tracking real-time resolution, and notices.',
      icon: GraduationCap,
      badge: 'Resident',
      color: 'indigo',
      borderHover: 'hover:border-indigo-400',
      bgGradient: 'from-indigo-500/10 via-indigo-500/5 to-transparent',
      accentBg: 'bg-indigo-50 text-indigo-600 border-indigo-200',
      buttonBg: 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/25',
      route: '/login/student',
      features: ['Report Hostel Problems', 'Real-time Timeline', 'Resolution Verification']
    }
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-between selection:bg-indigo-500 selection:text-white relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[900px] h-[450px] bg-indigo-600/20 blur-[140px] pointer-events-none rounded-full" />
      <div className="absolute bottom-40 right-0 w-[500px] h-[350px] bg-purple-600/15 blur-[120px] pointer-events-none rounded-full" />
      <div className="absolute top-1/2 left-0 w-[400px] h-[300px] bg-rose-600/10 blur-[120px] pointer-events-none rounded-full" />

      {/* Modern Landing Header */}
      <header className="relative z-10 max-w-7xl mx-auto w-full px-6 py-6 flex items-center justify-between border-b border-slate-800/60">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-indigo-400 flex items-center justify-center text-white font-extrabold text-xl shadow-lg shadow-indigo-500/30">
            CC
          </div>
          <div>
            <div className="font-bold text-white text-lg tracking-tight leading-none">
              Campus Connect
            </div>
            <div className="text-xs text-slate-400 font-medium mt-0.5">
              Hostel Management & Resolution Platform
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <Link
            to="/register"
            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white transition-colors"
          >
            Student Onboarding
          </Link>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            24/7 Portal Active
          </span>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="relative z-10 max-w-7xl mx-auto w-full px-6 py-12 lg:py-16 flex-1 flex flex-col justify-center">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-12 lg:mb-16">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-slate-800 text-xs font-semibold text-indigo-400 mb-4 shadow-inner">
            <Sparkles className="w-3.5 h-3.5" />
            Centralized Grievance & Facility Portal
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
            Who are you?
          </h1>
          <p className="mt-4 text-slate-400 text-base sm:text-lg leading-relaxed">
            Select your assigned institutional role to access your dedicated dashboard, tools, and operational workflows.
          </p>
        </div>

        {/* 4 Role Selection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {roles.map((role) => {
            const Icon = role.icon;
            return (
              <div
                key={role.id}
                onClick={() => navigate(role.route)}
                className={`group relative bg-slate-900/80 hover:bg-slate-900 backdrop-blur-md rounded-2xl p-6 border border-slate-800 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl cursor-pointer flex flex-col justify-between ${role.borderHover}`}
              >
                {/* Top Subtle Gradient */}
                <div
                  className={`absolute inset-0 bg-gradient-to-b ${role.bgGradient} rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none`}
                />

                <div className="relative z-10 space-y-4">
                  {/* Top Bar with Icon & Badge */}
                  <div className="flex items-center justify-between">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center border shadow-sm transition-transform duration-300 group-hover:scale-110 ${role.accentBg}`}
                    >
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-slate-800 text-slate-300 border border-slate-700">
                      {role.badge}
                    </span>
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-white tracking-tight group-hover:text-indigo-300 transition-colors">
                      {role.title}
                    </h2>
                    <p className="text-xs font-semibold text-slate-400 mt-0.5">
                      {role.subtitle}
                    </p>
                  </div>

                  <p className="text-xs text-slate-300/90 leading-relaxed min-h-[48px]">
                    {role.description}
                  </p>

                  {/* Bullet features */}
                  <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
                    {role.features.map((feat, i) => (
                      <div key={i} className="flex items-center gap-2 text-[11px] text-slate-400">
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Action Button */}
                <div className="relative z-10 mt-6 pt-4 border-t border-slate-800/60">
                  <button
                    type="button"
                    className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-2 shadow-md ${role.buttonBg}`}
                  >
                    <span>Sign in as {role.title.split(' ')[0]}</span>
                    <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Shared Footer (Dark Variant) */}
      <Footer variant="dark" />
    </div>
  );
};
