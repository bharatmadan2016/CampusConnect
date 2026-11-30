import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { issueService } from '../../services';
import { Card, StatusBadge, PriorityBadge, Button } from '../../components/ui';
import {
  Wrench,
  CheckCircle,
  Clock,
  AlertTriangle,
  ArrowRight,
  Filter,
  UserCheck,
  Calendar,
  Briefcase,
  UploadCloud
} from 'lucide-react';
import toast from 'react-hot-toast';

export const StaffDashboard = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  // Daily Duty Shift Tracker
  const todayStr = new Date().toISOString().split('T')[0];
  const [shiftClockedIn, setShiftClockedIn] = useState(() => {
    return localStorage.getItem(`staff_shift_${user?.id}_${todayStr}`) === 'true';
  });

  const handleToggleShift = () => {
    const nextState = !shiftClockedIn;
    setShiftClockedIn(nextState);
    localStorage.setItem(`staff_shift_${user?.id}_${todayStr}`, nextState ? 'true' : 'false');
    if (nextState) {
      toast.success('Duty Shift started! Active status broadcast to Warden desk.');
    } else {
      toast('Duty Shift concluded.', { icon: '🏁' });
    }
  };

  const fetchDepartmentIssues = async () => {
    try {
      setLoading(true);
      const params = {};
      if (filterStatus) params.status = filterStatus;
      const res = await issueService.getAllIssues(params);
      setIssues(res.issues || []);
    } catch (err) {
      console.error('Failed to load staff queue', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDepartmentIssues();
  }, [filterStatus]);

  const handleQuickStatus = async (issueId, targetStatus) => {
    try {
      await issueService.updateIssueStatus(issueId, {
        newStatus: targetStatus,
        remarks: `Quick status update to ${targetStatus} by staff ${user?.name || ''}`
      });
      toast.success(`Complaint status set to ${targetStatus}`);
      fetchDepartmentIssues();
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const pending = issues.filter((i) => i.status === 'Submitted' || i.status === 'Assigned').length;
  const inProgress = issues.filter((i) => i.status === 'In Progress').length;
  const resolved = issues.filter((i) => i.status === 'Resolved' || i.status === 'Closed').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <Wrench className="w-4 h-4" />
            <span>Staff Resolution Dashboard</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            {user?.department || 'Department Maintenance'} Workorders
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            View assigned hostel complaints, update progress notes, and upload resolution proof.
          </p>
        </div>

        {/* Duty Shift Clock-In Button */}
        <div className="flex items-center gap-3">
          <Button
            variant={shiftClockedIn ? 'secondary' : 'primary'}
            onClick={handleToggleShift}
            className="flex items-center gap-2 text-xs font-bold"
          >
            <UserCheck className="w-4 h-4" />
            <span>{shiftClockedIn ? 'End Shift Log' : 'Clock In for Duty'}</span>
          </Button>
        </div>
      </div>

      {/* Staff Profile & Duty Summary Banner */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <Card className="p-4 flex items-center gap-3 border-slate-200">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Department Assigned
            </div>
            <div className="text-sm font-bold text-slate-800">
              {user?.department || 'General Maintenance'}
            </div>
            <div className="text-xs text-slate-500">{user?.name} (Staff ID #{user?.id?.slice(-4)})</div>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3 border-slate-200">
          <div className={`p-3 rounded-xl ${shiftClockedIn ? 'bg-emerald-50 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Shift Status
            </div>
            <div className="text-sm font-bold text-slate-800">
              {shiftClockedIn ? (
                <span className="text-emerald-600 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Active on Shift
                </span>
              ) : (
                <span className="text-slate-500">Off-Duty / Standby</span>
              )}
            </div>
            <div className="text-xs text-slate-400">
              {new Date().toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
          </div>
        </Card>

        <Card className="p-4 flex items-center gap-3 border-slate-200">
          <div className="p-3 rounded-xl bg-purple-50 text-purple-600">
            <Calendar className="w-5 h-5" />
          </div>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Service SLA Standard
            </div>
            <div className="text-sm font-bold text-slate-800">24-48 Hour Window</div>
            <div className="text-xs text-slate-500">Critical items expedited first</div>
          </div>
        </Card>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <Card className="flex items-center gap-4 border-l-4 border-l-amber-500">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{pending}</div>
            <div className="text-xs font-medium text-slate-500">Assigned / Pending Work</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border-l-4 border-l-blue-500">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{inProgress}</div>
            <div className="text-xs font-medium text-slate-500">Currently in Progress</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border-l-4 border-l-emerald-500">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{resolved}</div>
            <div className="text-xs font-medium text-slate-500">Resolved Workorders</div>
          </div>
        </Card>
      </div>

      {/* Issue Queue */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800">Assigned Issues Queue</h2>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-slate-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            >
              <option value="">All Statuses</option>
              <option value="Submitted">Submitted</option>
              <option value="Assigned">Assigned</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>

        {loading ? (
          <Card className="flex justify-center py-12">
            <div className="animate-spin w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full" />
          </Card>
        ) : issues.length === 0 ? (
          <Card className="text-center py-12">
            <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto mb-2" />
            <h3 className="text-sm font-bold text-slate-700">No pending issues!</h3>
            <p className="text-xs text-slate-400 mt-1">
              Your department worklist is completely clear.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {issues.map((issue) => (
              <Card key={issue._id} className="p-5 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-slate-400">
                      #{issue._id.slice(-6).toUpperCase()}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <PriorityBadge priority={issue.priority} />
                      <StatusBadge status={issue.status} />
                    </div>
                  </div>

                  <h3 className="text-base font-bold text-slate-800 line-clamp-1">
                    {issue.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {issue.description}
                  </p>

                  <div className="text-xs text-slate-500 pt-2 border-t border-slate-100 flex items-center justify-between">
                    <span>
                      {issue.hostel} • Rm {issue.roomNumber || 'Common'}
                    </span>
                    <span>{new Date(issue.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    {['Submitted', 'Assigned', 'On Hold', 'Reopened'].includes(issue.status) && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleQuickStatus(issue._id, 'In Progress')}
                      >
                        Start Work
                      </Button>
                    )}
                    {['Submitted', 'Assigned', 'In Progress', 'On Hold', 'Reopened'].includes(issue.status) && (
                      <Button
                        size="sm"
                        variant="primary"
                        className="bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => handleQuickStatus(issue._id, 'Resolved')}
                      >
                        Mark Resolved
                      </Button>
                    )}
                  </div>

                  <Link to={`/issues/${issue._id}`}>
                    <Button size="sm" variant="ghost">
                      Details →
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
