import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { issueService } from '../../services';
import { ISSUE_CATEGORIES, ISSUE_PRIORITIES, HOSTELS, BLOCKS } from '../../constants';
import { Card, Button } from '../../components/ui';
import {
  UploadCloud,
  CheckCircle2,
  FileQuestion,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';
import toast from 'react-hot-toast';

export const ReportIssue = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Electricity',
    subcategory: ISSUE_CATEGORIES['Electricity'][0],
    priority: 'Medium',
    hostel: user?.hostel || HOSTELS[0],
    block: user?.block || BLOCKS[0],
    roomNumber: user?.roomNumber || '',
    images: []
  });

  const [imageUrlInput, setImageUrlInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [createdIssue, setCreatedIssue] = useState(null);

  const handleCategoryChange = (e) => {
    const cat = e.target.value;
    setFormData({
      ...formData,
      category: cat,
      subcategory: ISSUE_CATEGORIES[cat]?.[0] || 'General'
    });
  };

  const handleAddImage = () => {
    if (!imageUrlInput.trim()) return;
    setFormData({
      ...formData,
      images: [...formData.images, imageUrlInput.trim()]
    });
    setImageUrlInput('');
  };

  const handleRemoveImage = (index) => {
    setFormData({
      ...formData,
      images: formData.images.filter((_, i) => i !== index)
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title || !formData.description) {
      toast.error('Title and description are required');
      return;
    }

    try {
      setSubmitting(true);
      const res = await issueService.createIssue(formData);
      setCreatedIssue(res);
      toast.success('Complaint submitted successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit complaint');
    } finally {
      setSubmitting(false);
    }
  };

  if (createdIssue) {
    return (
      <div className="max-w-xl mx-auto py-12">
        <Card className="text-center p-8 space-y-6">
          <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-10 h-10" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-800">Complaint Lodged!</h2>
            <p className="text-sm text-slate-500 mt-1">
              Your issue has been automatically routed to the responsible department.
            </p>
          </div>

          <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-left space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Complaint ID:</span>
              <span className="font-mono font-bold text-slate-800">
                #{createdIssue._id}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Department Assigned:</span>
              <span className="font-semibold text-indigo-600">
                {createdIssue.departmentId}
              </span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-500">Priority Level:</span>
              <span className="font-semibold text-slate-700">{createdIssue.priority}</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Button
              variant="primary"
              onClick={() => navigate(`/issues/${createdIssue._id}`)}
              className="flex items-center gap-2"
            >
              <span>Track Complaint Status</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button
              variant="secondary"
              onClick={() => {
                setCreatedIssue(null);
                setFormData({
                  ...formData,
                  title: '',
                  description: '',
                  images: []
                });
              }}
            >
              Report Another Problem
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
          Report a Hostel Issue
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Provide complete details and photos for quick departmental dispatch & resolution.
        </p>
      </div>

      <Card>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Issue Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Issue Title *
            </label>
            <input
              type="text"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g. Broken study table lamp / Water leakage in Room 204"
              required
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            />
          </div>

          {/* Category & Subcategory */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={handleCategoryChange}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              >
                {Object.keys(ISSUE_CATEGORIES).map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Subcategory *
              </label>
              <select
                value={formData.subcategory}
                onChange={(e) => setFormData({ ...formData, subcategory: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              >
                {ISSUE_CATEGORIES[formData.category]?.map((sub) => (
                  <option key={sub} value={sub}>
                    {sub}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Priority & Location Details */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Priority *
              </label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              >
                {ISSUE_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Hostel *
              </label>
              <select
                value={formData.hostel}
                onChange={(e) => setFormData({ ...formData, hostel: e.target.value })}
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              >
                {HOSTELS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                Room No.
              </label>
              <input
                type="text"
                value={formData.roomNumber}
                onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                placeholder="e.g. 204 or Common Hall"
                className="w-full px-3 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Detailed Description *
            </label>
            <textarea
              rows={4}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Explain the issue clearly (when it started, exact location, severity)..."
              required
              className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            />
          </div>

          {/* Image Evidence Link */}
          <div>
            <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
              Photos / Evidence (URL)
            </label>
            <div className="flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="https://example.com/photo.jpg or uploaded image URL"
                className="flex-1 px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
              />
              <Button type="button" variant="secondary" onClick={handleAddImage}>
                Attach
              </Button>
            </div>

            {/* List attached URLs */}
            {formData.images.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {formData.images.map((url, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-2 bg-slate-100 border border-slate-200 px-3 py-1 rounded-lg text-xs"
                  >
                    <span className="truncate max-w-[200px] text-slate-700">{url}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(idx)}
                      className="text-rose-500 font-bold hover:text-rose-700"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => navigate('/my-complaints')}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={submitting}>
              Submit Complaint
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};
