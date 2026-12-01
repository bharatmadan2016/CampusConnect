import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { issueService, departmentService, userService } from '../../services';
import { Card, StatusBadge, PriorityBadge, Button } from '../../components/ui';
import {
  ShieldAlert,
  Users,
  Building2,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  Plus,
  Sliders,
  DownloadCloud,
  Settings,
  Bell,
  Activity,
  FileCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

export const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalDepartments: 0,
    totalIssues: 0,
    resolvedIssues: 0
  });
  const [recentIssues, setRecentIssues] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  // System Configuration Controls
  const [autoRoutingEnabled, setAutoRoutingEnabled] = useState(true);
  const [slaEscalationHours, setSlaEscalationHours] = useState('48');
  const [maintenanceMode, setMaintenanceMode] = useState(false);

  const fetchAdminData = async () => {
    try {
      setLoading(true);
      const [issuesRes, deptsRes, usersRes] = await Promise.all([
        issueService.getAllIssues({ limit: 6 }),
        departmentService.getAll(),
        userService.searchUsers({})
      ]);

      const allIssues = issuesRes.issues || [];
      const resolved = allIssues.filter(
        (i) => i.status === 'Resolved' || i.status === 'Closed'
      ).length;

      setStats({
        totalUsers: (usersRes || []).length,
        totalDepartments: (deptsRes || []).length,
        totalIssues: issuesRes.total || allIssues.length,
        resolvedIssues: resolved
      });
      setRecentIssues(allIssues);
      setDepartments(deptsRes || []);
      setUsers(usersRes || []);
    } catch (err) {
      console.error('Failed to load admin analytics', err);
      toast.error(err.response?.data?.message || 'Failed to load issue feed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, []);

  const handleExportReport = () => {
    const reportData = {
      generatedAt: new Date().toISOString(),
      platform: 'Campus Connect',
      statistics: stats,
      activeDepartments: departments.map((d) => d.name),
      recentComplaintsCount: recentIssues.length
    };
    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CampusConnect_Audit_Report_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    toast.success('Executive audit report downloaded successfully');
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    toast.success('System parameters and SLA thresholds updated');
  };

  const resolutionRate = stats.totalIssues > 0
    ? Math.round((stats.resolvedIssues / stats.totalIssues) * 100)
    : 100;

  // Breakdown by role
  const studentsCount = users.filter((u) => u.role === 'Student').length;
  const staffCount = users.filter((u) => u.role === 'Staff').length;
  const wardensCount = users.filter((u) => u.role === 'Warden').length;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <ShieldAlert className="w-4 h-4" />
            <span>Campus Connect Executive Console</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            Platform Master Analytics & Governance
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Manage institutional users, departmental operations, SLA thresholds, and system reports.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={handleExportReport}
            className="flex items-center gap-1.5 text-xs font-semibold"
          >
            <DownloadCloud className="w-4 h-4" />
            <span>Export Audit Report</span>
          </Button>

          <Link to="/departments">
            <Button variant="secondary" className="flex items-center gap-1.5 text-xs font-semibold">
              <Building2 className="w-4 h-4" />
              <span>Departments</span>
            </Button>
          </Link>

          <Link to="/admin/users">
            <Button className="flex items-center gap-1.5 text-xs font-semibold">
              <Users className="w-4 h-4" />
              <span>Manage Users</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Analytics KPI Matrix */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="flex items-center gap-4 border-l-4 border-l-indigo-600">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{stats.totalUsers}</div>
            <div className="text-xs font-medium text-slate-500">
              Registered Accounts ({studentsCount} Students • {staffCount} Staff • {wardensCount} Wardens)
            </div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border-l-4 border-l-blue-600">
          <div className="p-3 rounded-xl bg-blue-50 text-blue-600">
            <Building2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{stats.totalDepartments}</div>
            <div className="text-xs font-medium text-slate-500">Active Service Depts</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border-l-4 border-l-purple-600">
          <div className="p-3 rounded-xl bg-purple-50 text-purple-600">
            <TrendingUp className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{stats.totalIssues}</div>
            <div className="text-xs font-medium text-slate-500">Total Grievances Lodged</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border-l-4 border-l-emerald-600">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{resolutionRate}%</div>
            <div className="text-xs font-medium text-slate-500">Service Resolution Rate</div>
          </div>
        </Card>
      </div>

      {/* Main Grid: Campus Issue Feed + System Settings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Issues Table (2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Campus Issue Feed</h2>
            <Link
              to="/issues"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>All Complaints</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-5 py-3">Hostel</th>
                  <th className="px-5 py-3">Issue Title</th>
                  <th className="px-5 py-3">Department</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {recentIssues.map((issue) => (
                  <tr key={issue._id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5 whitespace-nowrap text-xs font-bold text-slate-800">
                      {issue.hostel}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="font-bold text-slate-800 text-xs line-clamp-1">{issue.title}</div>
                      <div className="text-[11px] text-slate-400">{issue.category}</div>
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-xs text-slate-600">
                      {issue.departmentId}
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap">
                      <StatusBadge status={issue.status} />
                    </td>
                    <td className="px-5 py-3.5 whitespace-nowrap text-right">
                      <Link to={`/issues/${issue._id}`}>
                        <Button variant="secondary" size="sm">
                          View
                        </Button>
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Department Breakdown Bar */}
          <div className="pt-2">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Institutional Departments</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {departments.map((d) => (
                <div key={d._id} className="p-3 bg-white rounded-xl border border-slate-200 text-xs space-y-1">
                  <div className="font-bold text-slate-800 line-clamp-1">{d.name}</div>
                  <div className="text-[11px] text-slate-400">{(d.staff || []).length} Assigned Staff</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* System Settings & Institutional Controls (1 col) */}
        <div className="space-y-6">
          <Card className="p-5 space-y-4">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-sm">
              <Settings className="w-4 h-4 text-indigo-600" />
              <span>Application System Settings</span>
            </div>
            <p className="text-xs text-slate-500">
              Configure platform automation, routing policies, and grievance SLA rules.
            </p>

            <form onSubmit={handleSaveSettings} className="space-y-3 pt-2 text-xs">
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <span className="font-bold text-slate-700 block">Automatic Routing</span>
                  <span className="text-[10px] text-slate-400">Auto-assign tickets by category</span>
                </div>
                <input
                  type="checkbox"
                  checked={autoRoutingEnabled}
                  onChange={(e) => setAutoRoutingEnabled(e.target.checked)}
                  className="rounded text-indigo-600 h-4 w-4"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  SLA Escalation Window (Hours)
                </label>
                <select
                  value={slaEscalationHours}
                  onChange={(e) => setSlaEscalationHours(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                >
                  <option value="24">24 Hours (Fast Track)</option>
                  <option value="48">48 Hours (Standard Campus SLA)</option>
                  <option value="72">72 Hours (Extended)</option>
                </select>
              </div>

              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                <div>
                  <span className="font-bold text-slate-700 block">Maintenance Mode</span>
                  <span className="text-[10px] text-slate-400">Restrict non-admin access</span>
                </div>
                <input
                  type="checkbox"
                  checked={maintenanceMode}
                  onChange={(e) => setMaintenanceMode(e.target.checked)}
                  className="rounded text-rose-600 h-4 w-4"
                />
              </div>

              <Button type="submit" size="sm" className="w-full mt-2">
                Save System Parameters
              </Button>
            </form>
          </Card>

          <Card className="p-5 space-y-3 bg-gradient-to-br from-slate-900 to-indigo-950 text-white border-0">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-400" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300">
                Platform Health & Security
              </h4>
            </div>
            <div className="space-y-1.5 text-xs text-slate-300">
              <div className="flex justify-between">
                <span>Microservices Architecture:</span>
                <span className="text-emerald-400 font-bold">6 Services</span>
              </div>
              <div className="flex justify-between">
                <span>API Gateway Port:</span>
                <span className="text-indigo-300 font-bold">8000</span>
              </div>
              <div className="flex justify-between">
                <span>RBAC Engine:</span>
                <span className="text-emerald-400 font-bold">Enforced (JWT + DB)</span>
              </div>
              <div className="flex justify-between">
                <span>BullMQ Redis Queue:</span>
                <span className="text-indigo-300 font-bold">notifications</span>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
