import React from 'react';
import { useNotifications } from '../../context/NotificationContext';
import { Card, Button } from '../../components/ui';
import { Bell, CheckCheck, Clock, AlertCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Notifications = () => {
  const { notifications, loading, markAsRead, fetchNotifications } = useNotifications();

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            Notifications
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Status updates on your complaints, assignment alerts, and hostel bulletins.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={fetchNotifications}
          className="flex items-center gap-1.5"
        >
          <Bell className="w-4 h-4" />
          <span>Refresh</span>
        </Button>
      </div>

      {loading && notifications.length === 0 ? (
        <Card className="flex justify-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
        </Card>
      ) : notifications.length === 0 ? (
        <Card className="text-center py-16">
          <Bell className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-700">No notifications</h3>
          <p className="text-xs text-slate-400 mt-1">
            You're all caught up with recent updates!
          </p>
        </Card>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <Card
              key={notif._id}
              className={`p-4 transition-all flex items-start justify-between gap-4 ${
                !notif.read ? 'border-indigo-200 bg-indigo-50/20' : 'bg-white'
              }`}
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-100 text-indigo-700">
                    {notif.type.replace(/_/g, ' ')}
                  </span>
                  <span className="text-[11px] text-slate-400 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {new Date(notif.createdAt).toLocaleString()}
                  </span>
                </div>

                <p className="text-sm font-medium text-slate-800">
                  {notif.type === 'ISSUE_SUBMITTED' &&
                    `Your complaint #${notif.data?.issueId?.slice(-6)?.toUpperCase()} has been submitted.`}
                  {notif.type === 'ISSUE_STATUS_CHANGED' &&
                    `Status for complaint #${notif.data?.issueId?.slice(-6)?.toUpperCase()} changed to "${notif.data?.newStatus}".`}
                  {!['ISSUE_SUBMITTED', 'ISSUE_STATUS_CHANGED'].includes(notif.type) &&
                    JSON.stringify(notif.data || 'New update')}
                </p>

                {notif.data?.issueId && (
                  <Link
                    to={`/issues/${notif.data.issueId}`}
                    className="text-xs font-bold text-indigo-600 hover:text-indigo-800 inline-block mt-1"
                  >
                    View Complaint →
                  </Link>
                )}
              </div>

              {!notif.read && (
                <button
                  onClick={() => markAsRead(notif._id)}
                  className="text-xs text-indigo-600 hover:text-indigo-800 font-medium shrink-0 flex items-center gap-1"
                  title="Mark as read"
                >
                  <CheckCheck className="w-4 h-4" />
                  <span>Mark Read</span>
                </button>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
