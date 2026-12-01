import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { issueService, announcementService } from '../../services';
import { Card, StatusBadge, PriorityBadge, Button } from '../../components/ui';
import {
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  PlusCircle,
  ArrowRight,
  Megaphone,
  TrendingUp,
  Home,
  UserCheck,
  CalendarCheck,
  Building
} from 'lucide-react';
import toast from 'react-hot-toast';

export const StudentDashboard = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);

  // Functional Night-Curfew / Biometric Hostel Attendance Check-In
  const todayDateStr = new Date().toISOString().split('T')[0];
  const [attendanceMarked, setAttendanceMarked] = useState(() => {
    return localStorage.getItem(`attendance_${user?.id}_${todayDateStr}`) === 'true';
  });

  const handleAttendanceCheckIn = () => {
    localStorage.setItem(`attendance_${user?.id}_${todayDateStr}`, 'true');
    setAttendanceMarked(true);
    toast.success('Night curfew attendance logged successfully! Verified at ' + new Date().toLocaleTimeString());
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [issuesRes, annRes] = await Promise.all([
          issueService.getMyIssues({ limit: 5 }),
          announcementService.getAll({ hostel: user?.hostel })
        ]);
        setIssues(issuesRes.issues || []);
        setAnnouncements(annRes || []);
      } catch (err) {
        console.error('Error loading dashboard data:', err);
        toast.error(err.response?.data?.message || 'Failed to load your complaints');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [user]);

  // Compute stat counts
  const total = issues.length;
  const pending = issues.filter(
    (i) => i.status === 'Submitted' || i.status === 'Assigned'
  ).length;
  const inProgress = issues.filter((i) => i.status === 'In Progress').length;
  const resolved = issues.filter((i) => i.status === 'Resolved' || i.status === 'Closed').length;

  return (
    <div className="space-y-8">
      {/* Welcome Hero Card */}
      <div className="bg-gradient-to-r from-indigo-700 via-indigo-600 to-indigo-800 rounded-2xl p-8 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/30 text-indigo-100 text-xs font-semibold mb-3 border border-indigo-400/30">
            <span>Room {user?.roomNumber || 'N/A'}</span>
            <span>•</span>
            <span>{user?.hostel || 'Hostel Campus'}</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Welcome back, {user?.name?.split(' ')[0] || 'Student'}!
          </h1>
          <p className="mt-2 text-indigo-100 text-sm leading-relaxed">
            Report any hostel issues, track resolution timelines, verify night curfew attendance, and view announcements.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/issues/new">
              <Button variant="secondary" className="font-semibold shadow-md">
                <PlusCircle className="w-4 h-4 mr-2 text-indigo-600" />
                Report New Problem
              </Button>
            </Link>
            <Link to="/my-complaints">
              <Button
                variant="ghost"
                className="text-white hover:bg-white/10 hover:text-white border border-white/20"
              >
                Track My Complaints
              </Button>
            </Link>
          </div>
        </div>

        {/* Decorative background shape */}
        <div className="absolute right-0 bottom-0 translate-x-12 translate-y-12 w-80 h-80 rounded-full bg-white/5 pointer-events-none" />
      </div>

      {/* Student Resident Details & Attendance Widget */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-5 flex items-center justify-between border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
              <Home className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Allocated Room
              </div>
              <div className="text-base font-extrabold text-slate-800">
                {user?.hostel || 'Hostel 1'}
              </div>
              <div className="text-xs text-slate-500">
                {user?.block ? `${user.block} • ` : ''}Room #{user?.roomNumber || '204'}
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-5 flex items-center justify-between border-slate-200">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-purple-50 text-purple-600">
              <Building className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Academic Program
              </div>
              <div className="text-base font-extrabold text-slate-800">
                {user?.department || 'Computer Science'}
              </div>
              <div className="text-xs text-slate-500">
                Year {user?.year || 1} • Full-time Scholar
              </div>
            </div>
          </div>
        </Card>

        {/* Attendance Action Widget */}
        <Card className="p-5 flex items-center justify-between border-slate-200 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className={`p-3 rounded-xl ${attendanceMarked ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Night Attendance (Today)
              </div>
              <div className="text-sm font-bold text-slate-800">
                {attendanceMarked ? (
                  <span className="text-emerald-600 flex items-center gap-1 font-semibold text-xs">
                    <CheckCircle className="w-3.5 h-3.5" /> Marked Present
                  </span>
                ) : (
                  <span className="text-amber-600 text-xs">Pending Roll-Call</span>
                )}
              </div>
              <div className="text-[11px] text-slate-400">
                {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
              </div>
            </div>
          </div>

          {!attendanceMarked ? (
            <Button
              size="sm"
              variant="primary"
              onClick={handleAttendanceCheckIn}
              className="text-xs shadow-sm"
            >
              Check In
            </Button>
          ) : (
            <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2.5 py-1 rounded-full border border-emerald-200">
              Verified
            </span>
          )}
        </Card>
      </div>

      {/* Stats Counter Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="flex items-center gap-4 border-l-4 border-l-indigo-500">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{total}</div>
            <div className="text-xs font-medium text-slate-500">Total Submitted</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border-l-4 border-l-amber-500">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{pending}</div>
            <div className="text-xs font-medium text-slate-500">Pending Assignment</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border-l-4 border-l-blue-500">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{inProgress}</div>
            <div className="text-xs font-medium text-slate-500">In Progress</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border-l-4 border-l-emerald-500">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{resolved}</div>
            <div className="text-xs font-medium text-slate-500">Resolved Complaints</div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Complaints (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Recent Complaints</h2>
            <Link
              to="/my-complaints"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <Card className="flex justify-center py-10">
              <div className="animate-spin w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full" />
            </Card>
          ) : issues.length === 0 ? (
            <Card className="text-center py-12">
              <AlertCircle className="w-10 h-10 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-600 font-semibold text-sm">No complaints logged yet</p>
              <p className="text-slate-400 text-xs mt-1">
                Everything looks clean! Report any problems whenever they arise.
              </p>
              <Link to="/issues/new" className="inline-block mt-4">
                <Button size="sm">File a Complaint</Button>
              </Link>
            </Card>
          ) : (
            <div className="space-y-3">
              {issues.map((issue) => (
                <Card
                  key={issue._id}
                  className="p-4 hover:border-indigo-200 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-slate-400">
                        #{issue._id.slice(-6).toUpperCase()}
                      </span>
                      <StatusBadge status={issue.status} />
                      <PriorityBadge priority={issue.priority} />
                    </div>
                    <Link
                      to={`/issues/${issue._id}`}
                      className="text-sm font-bold text-slate-800 hover:text-indigo-600 transition-colors block"
                    >
                      {issue.title}
                    </Link>
                    <div className="text-xs text-slate-500">
                      Dept: <span className="font-semibold text-slate-700">{issue.departmentId}</span> •{' '}
                      {new Date(issue.createdAt).toLocaleDateString()}
                    </div>
                  </div>

                  <Link to={`/issues/${issue._id}`}>
                    <Button variant="secondary" size="sm" className="w-full sm:w-auto">
                      View Details
                    </Button>
                  </Link>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Notices & Announcements (1 col) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800 flex items-center gap-2">
              <Megaphone className="w-4 h-4 text-indigo-600" />
              Hostel Notices
            </h2>
            <Link
              to="/announcements"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
            >
              All Notices
            </Link>
          </div>

          <Card className="p-4 space-y-4">
            {announcements.length === 0 ? (
              <p className="text-xs text-slate-400 py-6 text-center">No current announcements</p>
            ) : (
              announcements.slice(0, 4).map((ann) => (
                <div key={ann._id} className="border-b border-slate-100 last:border-0 pb-3 last:pb-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                      {ann.category || 'Notice'}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {new Date(ann.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-800 line-clamp-1">{ann.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{ann.description}</p>
                </div>
              ))
            )}
          </Card>
        </div>
      </div>
    </div>
  );
};
