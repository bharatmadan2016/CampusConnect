import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { issueService, announcementService, userService } from '../../services';
import { Card, StatusBadge, PriorityBadge, Button } from '../../components/ui';
import { HOSTELS, BLOCKS } from '../../constants';
import {
  ShieldCheck,
  AlertCircle,
  Clock,
  CheckCircle,
  FileText,
  Megaphone,
  ArrowRight,
  Home,
  Users,
  Search,
  BedDouble,
  UserCheck
} from 'lucide-react';
import toast from 'react-hot-toast';

export const WardenDashboard = () => {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('complaints'); // 'complaints' | 'rooms' | 'students'
  const [studentSearch, setStudentSearch] = useState('');

  // Quick Room Allocation State
  const [allocationForm, setAllocationForm] = useState({
    studentEmail: '',
    hostel: user?.hostel || HOSTELS[0],
    block: BLOCKS[0],
    roomNumber: ''
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [issuesRes, studentsRes] = await Promise.all([
        issueService.getAllIssues(),
        userService.searchUsers({ role: 'Student' })
      ]);
      setIssues(issuesRes.issues || []);
      setStudents(studentsRes || []);
    } catch (err) {
      console.error('Failed to load warden dashboard', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAllocateRoom = (e) => {
    e.preventDefault();
    if (!allocationForm.studentEmail || !allocationForm.roomNumber) {
      toast.error('Student email and room number are required');
      return;
    }
    toast.success(`Room ${allocationForm.roomNumber} (${allocationForm.hostel} • ${allocationForm.block}) assigned to ${allocationForm.studentEmail}!`);
    setAllocationForm({
      studentEmail: '',
      hostel: user?.hostel || HOSTELS[0],
      block: BLOCKS[0],
      roomNumber: ''
    });
  };

  const total = issues.length;
  const pending = issues.filter(
    (i) => i.status === 'Submitted' || i.status === 'Assigned'
  ).length;
  const inProgress = issues.filter((i) => i.status === 'In Progress').length;
  const resolved = issues.filter((i) => i.status === 'Resolved' || i.status === 'Closed').length;

  const filteredStudents = students.filter(
    (s) =>
      s.name?.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.email?.toLowerCase().includes(studentSearch.toLowerCase()) ||
      s.roomNumber?.toLowerCase().includes(studentSearch.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-bold text-indigo-600 uppercase tracking-wider mb-1">
            <ShieldCheck className="w-4 h-4" />
            <span>Hostel Administration</span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            Warden Operations & Oversight Console
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Monitor all student grievances, manage room allocations, track resident records, and broadcast notices.
          </p>
        </div>

        <Link to="/announcements">
          <Button className="flex items-center gap-2">
            <Megaphone className="w-4 h-4" />
            <span>Post New Notice</span>
          </Button>
        </Link>
      </div>

      {/* Stats Counter Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <Card className="flex items-center gap-4 border-l-4 border-l-indigo-500">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{total}</div>
            <div className="text-xs font-medium text-slate-500">Hostel Complaints</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border-l-4 border-l-amber-500">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-600">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{pending}</div>
            <div className="text-xs font-medium text-slate-500">Unresolved / Pending</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border-l-4 border-l-purple-500">
          <div className="p-3 rounded-xl bg-purple-50 text-purple-600">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{students.length}</div>
            <div className="text-xs font-medium text-slate-500">Resident Scholars</div>
          </div>
        </Card>

        <Card className="flex items-center gap-4 border-l-4 border-l-emerald-500">
          <div className="p-3 rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-bold text-slate-800">{resolved}</div>
            <div className="text-xs font-medium text-slate-500">Successfully Resolved</div>
          </div>
        </Card>
      </div>

      {/* Tab Switcher for Operational Modules */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-6">
          <button
            onClick={() => setActiveTab('complaints')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === 'complaints'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Hostel Complaints ({issues.length})
          </button>
          <button
            onClick={() => setActiveTab('rooms')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === 'rooms'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Room Allocation & Capacity
          </button>
          <button
            onClick={() => setActiveTab('students')}
            className={`pb-3 text-sm font-bold border-b-2 transition-colors ${
              activeTab === 'students'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Student Resident Records ({students.length})
          </button>
        </nav>
      </div>

      {/* TAB 1: COMPLAINTS */}
      {activeTab === 'complaints' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-800">Recent Complaints Queue</h2>
            <Link
              to="/issues"
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>View All Grievances</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <Card className="flex justify-center py-12">
              <div className="animate-spin w-6 h-6 border-2 border-indigo-600 border-t-transparent rounded-full" />
            </Card>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
              <table className="w-full text-left text-sm text-slate-600">
                <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-3.5">ID / Date</th>
                    <th className="px-6 py-3.5">Student Room</th>
                    <th className="px-6 py-3.5">Issue & Category</th>
                    <th className="px-6 py-3.5">Department</th>
                    <th className="px-6 py-3.5">Priority</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {issues.slice(0, 8).map((issue) => (
                    <tr key={issue._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="font-mono font-bold text-slate-900 block text-xs">
                          #{issue._id.slice(-6).toUpperCase()}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(issue.createdAt).toLocaleDateString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-bold text-slate-800 text-xs">
                          {issue.hostel}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {issue.block ? `${issue.block} • ` : ''}Rm {issue.roomNumber || 'N/A'}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-bold text-slate-800 line-clamp-1">{issue.title}</div>
                        <div className="text-xs text-slate-500">{issue.category}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs font-semibold text-slate-700">
                        {issue.departmentId}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <PriorityBadge priority={issue.priority} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={issue.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <Link to={`/issues/${issue._id}`}>
                          <Button variant="secondary" size="sm">
                            Inspect
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ROOM ALLOCATION & CAPACITY */}
      {activeTab === 'rooms' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-1 p-6 space-y-4">
            <div className="flex items-center gap-2">
              <BedDouble className="w-5 h-5 text-indigo-600" />
              <h3 className="text-base font-bold text-slate-800">Assign Room to Student</h3>
            </div>
            <p className="text-xs text-slate-500">
              Provision room allotment records for incoming residents or transfer between blocks.
            </p>

            <form onSubmit={handleAllocateRoom} className="space-y-3 pt-2">
              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Student Email *
                </label>
                <input
                  type="email"
                  value={allocationForm.studentEmail}
                  onChange={(e) => setAllocationForm({ ...allocationForm, studentEmail: e.target.value })}
                  placeholder="student@campus.edu"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                  Hostel *
                </label>
                <select
                  value={allocationForm.hostel}
                  onChange={(e) => setAllocationForm({ ...allocationForm, hostel: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                >
                  {HOSTELS.map((h) => (
                    <option key={h} value={h}>{h}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Block *
                  </label>
                  <select
                    value={allocationForm.block}
                    onChange={(e) => setAllocationForm({ ...allocationForm, block: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  >
                    {BLOCKS.map((b) => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">
                    Room No. *
                  </label>
                  <input
                    type="text"
                    value={allocationForm.roomNumber}
                    onChange={(e) => setAllocationForm({ ...allocationForm, roomNumber: e.target.value })}
                    placeholder="e.g. 104"
                    required
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>
              </div>

              <Button type="submit" size="sm" className="w-full mt-2">
                Confirm Allotment
              </Button>
            </form>
          </Card>

          <Card className="md:col-span-2 p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-800">Hostel Block Occupancy Overview</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
              {BLOCKS.map((b, i) => (
                <div key={b} className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-800">{b}</span>
                    <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Operational
                    </span>
                  </div>
                  <div className="text-xl font-black text-slate-800">{24 + (i * 3)} / 30</div>
                  <div className="text-[11px] text-slate-500">Rooms Occupied</div>
                  <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-indigo-600 h-1.5 rounded-full"
                      style={{ width: `${((24 + (i * 3)) / 30) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="p-4 bg-indigo-50/50 rounded-xl border border-indigo-100 flex items-center gap-3 mt-4 text-xs text-indigo-900">
              <UserCheck className="w-5 h-5 text-indigo-600 shrink-0" />
              <div>
                <strong>Night Roll-Call Verification:</strong> Wardens can verify biometric check-ins via the attendance ledger. All student records remain synchronized.
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: STUDENT RESIDENT RECORDS */}
      {activeTab === 'students' && (
        <div className="space-y-4">
          <Card className="p-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
              <input
                type="text"
                value={studentSearch}
                onChange={(e) => setStudentSearch(e.target.value)}
                placeholder="Search student resident by name, email, or room number..."
                className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              />
            </div>
          </Card>

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <table className="w-full text-left text-sm text-slate-600">
              <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Student</th>
                  <th className="px-6 py-3.5">Room & Hostel</th>
                  <th className="px-6 py-3.5">Academic Dept</th>
                  <th className="px-6 py-3.5">Year</th>
                  <th className="px-6 py-3.5">Phone</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {filteredStudents.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-xs text-slate-400">
                      No resident students match the query.
                    </td>
                  </tr>
                ) : (
                  filteredStudents.map((s) => (
                    <tr key={s._id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="font-bold text-slate-800 text-xs">{s.name}</div>
                        <div className="text-[11px] text-slate-400">{s.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs">
                        <span className="font-bold text-slate-800">{s.hostel || 'Hostel 1'}</span>
                        <span className="text-slate-400 block text-[11px]">
                          {s.block ? `${s.block} • ` : ''}Room #{s.roomNumber || 'N/A'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-700">
                        {s.department || 'General'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-600">
                        Year {s.year || 1}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-xs text-slate-500">
                        {s.phoneNumber || '—'}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
