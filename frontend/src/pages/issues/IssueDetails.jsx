import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { issueService } from '../../services';
import { Card, StatusBadge, PriorityBadge, Button } from '../../components/ui';
import { ISSUE_STATUSES } from '../../constants';
import {
  ArrowLeft,
  Calendar,
  Building,
  User,
  Home,
  Clock,
  CheckCircle,
  RotateCcw,
  AlertCircle,
  MessageSquare
} from 'lucide-react';
import toast from 'react-hot-toast';

export const IssueDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();

  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [newStatus, setNewStatus] = useState('');
  const [remarks, setRemarks] = useState('');

  const fetchIssue = async () => {
    try {
      setLoading(true);
      const data = await issueService.getIssueById(id);
      setIssue(data);
      setNewStatus(data.status);
    } catch (err) {
      toast.error('Failed to load issue details');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssue();
  }, [id]);

  const handleStatusUpdate = async (e) => {
    e.preventDefault();
    if (!newStatus) return;

    try {
      setStatusUpdating(true);
      const updated = await issueService.updateIssueStatus(id, {
        newStatus,
        remarks: remarks || `Status changed to ${newStatus}`
      });
      setIssue(updated);
      setRemarks('');
      toast.success(`Status updated to ${newStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setStatusUpdating(false);
    }
  };

  // Student action to verify/close or reopen
  const handleStudentAction = async (targetStatus, reason) => {
    try {
      setStatusUpdating(true);
      const updated = await issueService.updateIssueStatus(id, {
        newStatus: targetStatus,
        remarks: reason
      });
      setIssue(updated);
      toast.success(`Complaint marked as ${targetStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setStatusUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!issue) {
    return (
      <Card className="text-center py-12">
        <AlertCircle className="w-10 h-10 text-rose-500 mx-auto mb-2" />
        <h3 className="text-base font-bold text-slate-800">Complaint Not Found</h3>
        <p className="text-xs text-slate-500 mt-1">
          This complaint ID does not exist or you lack authorization to view it.
        </p>
        <Link to="/dashboard" className="inline-block mt-4">
          <Button size="sm">Back to Dashboard</Button>
        </Link>
      </Card>
    );
  }

  const isStaffOrAdmin = ['Staff', 'Warden', 'Admin'].includes(user?.role);
  const isStudentOwner = user?.role === 'Student' && issue.studentId === user.id;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Back button & Title header */}
      <div className="flex items-center justify-between">
        <Link
          to={user?.role === 'Student' ? '/my-complaints' : '/issues'}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Complaints</span>
        </Link>

        <span className="font-mono text-xs font-bold text-slate-400">
          ID: #{issue._id}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Main Details (2 cols) */}
        <div className="md:col-span-2 space-y-6">
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={issue.status} />
              <PriorityBadge priority={issue.priority} />
              <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-semibold border border-slate-200">
                {issue.category}
              </span>
              {issue.subcategory && (
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-semibold border border-indigo-200">
                  {issue.subcategory}
                </span>
              )}
            </div>

            <h1 className="text-2xl font-extrabold text-slate-900 leading-tight">
              {issue.title}
            </h1>

            <div className="text-sm text-slate-600 whitespace-pre-line bg-slate-50 p-4 rounded-xl border border-slate-100">
              {issue.description}
            </div>

            {/* Images Evidence */}
            {issue.images && issue.images.length > 0 && (
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-slate-700 uppercase">Attached Evidence</h4>
                <div className="grid grid-cols-2 gap-3">
                  {issue.images.map((img, i) => (
                    <a
                      key={i}
                      href={img}
                      target="_blank"
                      rel="noreferrer"
                      className="block group overflow-hidden rounded-lg border border-slate-200 bg-slate-100 aspect-video relative"
                    >
                      <img
                        src={img}
                        alt="Evidence"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                      />
                    </a>
                  ))}
                </div>
              </div>
            )}
          </Card>

          {/* Issue Resolution Timeline */}
          <Card className="space-y-4">
            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              Status Tracking Timeline
            </h3>

            {(!issue.statusHistory || issue.statusHistory.length === 0) ? (
              <p className="text-xs text-slate-400 py-3">
                Complaint logged. Waiting for assigned department personnel to update status.
              </p>
            ) : (
              <div className="relative border-l border-slate-200 ml-3 space-y-6 py-2">
                {issue.statusHistory.map((step, idx) => (
                  <div key={idx} className="relative pl-6">
                    <span className="absolute -left-1.5 top-1.5 w-3 h-3 rounded-full bg-indigo-600 border-2 border-white shadow-sm" />
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        {step.previousStatus} → {step.newStatus}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(step.timestamp).toLocaleString()}
                      </span>
                    </div>
                    {step.remarks && (
                      <p className="text-xs text-slate-600 mt-1 bg-slate-50 p-2 rounded border border-slate-100">
                        "{step.remarks}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Sidebar Info & Actions (1 col) */}
        <div className="space-y-6">
          <Card className="space-y-4">
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">
              Location & Routing
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-center gap-2 text-slate-600">
                <Building className="w-4 h-4 text-slate-400" />
                <span>
                  Hostel: <strong className="text-slate-800">{issue.hostel}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Home className="w-4 h-4 text-slate-400" />
                <span>
                  Block: <strong className="text-slate-800">{issue.block || 'N/A'}</strong> • Room:{' '}
                  <strong className="text-slate-800">{issue.roomNumber || 'N/A'}</strong>
                </span>
              </div>
              <div className="flex items-center gap-2 text-slate-600">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>
                  Submitted:{' '}
                  <strong className="text-slate-800">
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </strong>
                </span>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <span className="text-slate-400 block mb-0.5">Assigned Department</span>
                <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded text-xs">
                  {issue.departmentId || 'General Maintenance'}
                </span>
              </div>
            </div>
          </Card>

          {/* Staff / Admin Status Update Controller */}
          {isStaffOrAdmin && (
            <Card className="space-y-3 border-indigo-100 bg-indigo-50/20">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Department Action
              </h3>
              <form onSubmit={handleStatusUpdate} className="space-y-3">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Change Status
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  >
                    {ISSUE_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Resolution Remarks
                  </label>
                  <textarea
                    rows={2}
                    value={remarks}
                    onChange={(e) => setRemarks(e.target.value)}
                    placeholder="Provide details on work completed or reason for delay..."
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  />
                </div>

                <Button
                  type="submit"
                  size="sm"
                  className="w-full"
                  isLoading={statusUpdating}
                >
                  Update Complaint Status
                </Button>
              </form>
            </Card>
          )}

          {/* Student Verification Actions */}
          {isStudentOwner && (
            <Card className="space-y-3">
              <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                Verification & Actions
              </h3>
              <p className="text-xs text-slate-500">
                Verify resolution once department staff marks the problem resolved.
              </p>

              <div className="space-y-2 pt-1">
                {issue.status === 'Resolved' && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="w-full bg-emerald-600 hover:bg-emerald-700 flex items-center justify-center gap-1.5"
                    onClick={() => handleStudentAction('Closed', 'Student verified and confirmed resolution')}
                    disabled={statusUpdating}
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Confirm & Close Issue</span>
                  </Button>
                )}

                {['Resolved', 'Closed'].includes(issue.status) && (
                  <Button
                    variant="danger"
                    size="sm"
                    className="w-full flex items-center justify-center gap-1.5"
                    onClick={() => handleStudentAction('Reopened', 'Problem persists, reopened by student')}
                    disabled={statusUpdating}
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>Reopen Complaint</span>
                  </Button>
                )}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};
