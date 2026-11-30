import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Heart, ExternalLink, HelpCircle, PhoneCall, Mail } from 'lucide-react';

export const Footer = ({ variant = 'light' }) => {
  const isDark = variant === 'dark';

  return (
    <footer
      className={`border-t transition-colors ${
        isDark
          ? 'bg-slate-950 text-slate-400 border-slate-800/80'
          : 'bg-white text-slate-500 border-slate-200/80'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-6">
          {/* Brand Info */}
          <div className="space-y-3 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-extrabold text-sm shadow-md">
                CC
              </div>
              <span className={`font-bold text-base ${isDark ? 'text-white' : 'text-slate-900'}`}>
                Campus Connect
              </span>
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              A centralized hostel issue management & resolution platform ensuring transparent operations for students, wardens, and staff.
            </p>
          </div>

          {/* Quick Links */}
          <div className="space-y-2 text-xs">
            <div className={`font-bold uppercase tracking-wider text-[11px] ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>
              Platform Navigation
            </div>
            <ul className="space-y-1.5">
              <li>
                <Link to="/" className="hover:text-indigo-500 transition-colors">
                  Role Selector
                </Link>
              </li>
              <li>
                <Link to="/announcements" className="hover:text-indigo-500 transition-colors">
                  Hostel Circulars
                </Link>
              </li>
              <li>
                <Link to="/issues/new" className="hover:text-indigo-500 transition-colors">
                  Report a Problem
                </Link>
              </li>
              <li>
                <Link to="/departments" className="hover:text-indigo-500 transition-colors">
                  Service Departments
                </Link>
              </li>
            </ul>
          </div>

          {/* Support & Contacts */}
          <div className="space-y-2 text-xs">
            <div className={`font-bold uppercase tracking-wider text-[11px] ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>
              Hostel Helpdesk
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <PhoneCall className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>Emergency: +91 (800) 123-4567</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>warden.desk@campus.edu</span>
              </div>
              <div className="flex items-center gap-2">
                <HelpCircle className="w-3.5 h-3.5 text-indigo-500 shrink-0" />
                <span>Hours: 24/7 Hostel Resolution Cell</span>
              </div>
            </div>
          </div>

          {/* System Status / Security Badge */}
          <div className="space-y-3 text-xs">
            <div className={`font-bold uppercase tracking-wider text-[11px] ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>
              Compliance & Security
            </div>
            <div
              className={`p-3 rounded-xl border text-[11px] space-y-1 ${
                isDark ? 'bg-slate-900 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold text-emerald-500">
                <ShieldCheck className="w-4 h-4" />
                <span>RBAC & JWT Guarded</span>
              </div>
              <p className="text-[10px] text-slate-400">
                Microservices backend with independent database segregation & Redis queue tracking.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className={`pt-6 border-t flex flex-col sm:flex-row items-center justify-between text-[11px] gap-2 ${
          isDark ? 'border-slate-800/60 text-slate-500' : 'border-slate-100 text-slate-400'
        }`}>
          <div>
            © {new Date().getFullYear()} Campus Connect – Hostel Issue Management Platform. All rights reserved.
          </div>
          <div className="flex items-center gap-1">
            <span>Built for higher transparency and rapid resolution</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
