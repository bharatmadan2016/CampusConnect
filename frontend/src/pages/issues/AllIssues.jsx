import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { issueService } from '../../services';
import { Card, StatusBadge, PriorityBadge, Button } from '../../components/ui';
import { ISSUE_CATEGORIES, ISSUE_STATUSES, ISSUE_PRIORITIES } from '../../constants';
import { Search, Filter, AlertCircle } from 'lucide-react';

export const AllIssues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [search, setSearch] = useState('');

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (priorityFilter) params.priority = priorityFilter;
      if (categoryFilter) params.category = categoryFilter;
      const res = await issueService.getAllIssues(params);
      setIssues(res.issues || []);
    } catch (err) {
      console.error('Failed to load issues', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIssues();
  }, [statusFilter, priorityFilter, categoryFilter]);

  const filtered = issues.filter(
    (i) =>
      i.title.toLowerCase().includes(search.toLowerCase()) ||
      i.hostel.toLowerCase().includes(search.toLowerCase()) ||
      i.departmentId?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
          Campus Complaints Registry
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Complete master log of student issues, maintenance tickets, and departmental progress.
        </p>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, hostel, dept..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            >
              <option value="">All Statuses</option>
              {ISSUE_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            >
              <option value="">All Priorities</option>
              {ISSUE_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            >
              <option value="">All Categories</option>
              {Object.keys(ISSUE_CATEGORIES).map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {loading ? (
        <Card className="flex justify-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
        </Card>
      ) : filtered.length === 0 ? (
        <Card className="text-center py-16">
          <AlertCircle className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-700">No issues found</h3>
          <p className="text-xs text-slate-400">Try adjusting your filters.</p>
        </Card>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-5 py-3.5">ID / Date</th>
                <th className="px-5 py-3.5">Hostel & Room</th>
                <th className="px-5 py-3.5">Title & Category</th>
                <th className="px-5 py-3.5">Dept</th>
                <th className="px-5 py-3.5">Priority</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filtered.map((issue) => (
                <tr key={issue._id} className="hover:bg-slate-50/70">
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <span className="font-mono font-bold text-slate-900 block text-xs">
                      #{issue._id.slice(-6).toUpperCase()}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(issue.createdAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-xs">
                    <span className="font-bold text-slate-800">{issue.hostel}</span>
                    <span className="text-slate-400 block text-[11px]">
                      {issue.block ? `${issue.block} • ` : ''}Rm {issue.roomNumber || 'N/A'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="font-bold text-slate-800 text-xs line-clamp-1">{issue.title}</div>
                    <div className="text-[11px] text-slate-500">{issue.category}</div>
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap text-xs text-slate-700">
                    {issue.departmentId}
                  </td>
                  <td className="px-5 py-3.5 whitespace-nowrap">
                    <PriorityBadge priority={issue.priority} />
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
      )}
    </div>
  );
};
