import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { announcementService } from '../../services';
import { HOSTELS, BLOCKS } from '../../constants';
import { Card, Button } from '../../components/ui';
import { Megaphone, Pin, Plus, Calendar, Building, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

export const Announcements = () => {
  const { user } = useAuth();
  const canPublish = ['Warden', 'Admin'].includes(user?.role);

  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'General Notice',
    targetHostel: '',
    targetBlock: '',
    pinned: false
  });

  const fetchAnnouncements = async () => {
    try {
      setLoading(true);
      const data = await announcementService.getAll();
      setAnnouncements(data || []);
    } catch (err) {
      toast.error('Failed to load announcements');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await announcementService.create(formData);
      toast.success('Announcement broadcasted!');
      setShowModal(false);
      setFormData({
        title: '',
        description: '',
        category: 'General Notice',
        targetHostel: '',
        targetBlock: '',
        pinned: false
      });
      fetchAnnouncements();
    } catch (err) {
      toast.error('Failed to post announcement');
    }
  };

  const handlePin = async (id) => {
    try {
      await announcementService.pin(id);
      toast.success('Notice pinned to top');
      fetchAnnouncements();
    } catch (err) {
      toast.error('Could not pin announcement');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this announcement?')) return;
    try {
      await announcementService.delete(id);
      toast.success('Deleted');
      fetchAnnouncements();
    } catch (err) {
      toast.error('Could not delete notice');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            Hostel Notices & Announcements
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Important schedules, power outage alerts, mess updates, and inspections.
          </p>
        </div>

        {canPublish && (
          <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
            <Plus className="w-4 h-4" />
            <span>Publish Notice</span>
          </Button>
        )}
      </div>

      {loading ? (
        <Card className="flex justify-center py-16">
          <div className="animate-spin w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full" />
        </Card>
      ) : announcements.length === 0 ? (
        <Card className="text-center py-16">
          <Megaphone className="w-12 h-12 text-slate-300 mx-auto mb-2" />
          <h3 className="text-sm font-bold text-slate-700">No active notices</h3>
          <p className="text-xs text-slate-400">All hostel circulars will appear right here.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {announcements.map((ann) => (
            <Card
              key={ann._id}
              className={`p-6 transition-all ${
                ann.pinned ? 'border-indigo-400 bg-indigo-50/20 shadow-md' : ''
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2">
                    {ann.pinned && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white shadow-sm">
                        <Pin className="w-3 h-3" />
                        Pinned Notice
                      </span>
                    )}
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border">
                      {ann.category || 'General'}
                    </span>
                    {ann.targetHostel && (
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                        {ann.targetHostel}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-bold text-slate-800">{ann.title}</h3>
                  <p className="text-sm text-slate-600 whitespace-pre-line leading-relaxed">
                    {ann.description}
                  </p>

                  <div className="flex items-center gap-4 text-xs text-slate-400 pt-2">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(ann.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {canPublish && (
                  <div className="flex items-center gap-1">
                    {!ann.pinned && (
                      <button
                        onClick={() => handlePin(ann._id)}
                        className="p-1.5 text-slate-400 hover:text-indigo-600 rounded-lg hover:bg-slate-100"
                        title="Pin notice"
                      >
                        <Pin className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => handleDelete(ann._id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-slate-100"
                      title="Delete notice"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-800 mb-4">Post Notice</h3>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Title *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Scheduled Power Maintenance"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Category
                </label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                >
                  <option value="General Notice">General Notice</option>
                  <option value="Mess Menu">Mess Menu</option>
                  <option value="Electricity Shutdown">Electricity Shutdown</option>
                  <option value="Water Supply">Water Supply Interruption</option>
                  <option value="Hostel Inspection">Hostel Inspection</option>
                  <option value="Laundry Schedule">Laundry Schedule</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Target Hostel
                  </label>
                  <select
                    value={formData.targetHostel}
                    onChange={(e) => setFormData({ ...formData, targetHostel: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  >
                    <option value="">All Hostels</option>
                    {HOSTELS.map((h) => (
                      <option key={h} value={h}>
                        {h}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Target Block
                  </label>
                  <select
                    value={formData.targetBlock}
                    onChange={(e) => setFormData({ ...formData, targetBlock: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  >
                    <option value="">All Blocks</option>
                    {BLOCKS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Description *
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Details of the announcement..."
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="pinned"
                  checked={formData.pinned}
                  onChange={(e) => setFormData({ ...formData, pinned: e.target.checked })}
                  className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <label htmlFor="pinned" className="text-xs font-semibold text-slate-700">
                  Pin announcement to top of dashboard
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="secondary" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button type="submit">Broadcast Notice</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
