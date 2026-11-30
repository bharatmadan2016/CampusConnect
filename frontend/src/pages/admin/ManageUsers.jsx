import React, { useState, useEffect } from 'react';
import { userService, authService, departmentService } from '../../services';
import { Card, Button } from '../../components/ui';
import { ROLES, DEPARTMENTS, HOSTELS } from '../../constants';
import { Users, UserPlus, Search, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';

export const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const [newStaff, setNewStaff] = useState({
    name: '',
    email: '',
    password: '',
    role: 'Staff',
    department: DEPARTMENTS[0],
    hostel: '',
    phoneNumber: ''
  });

  const fetchUsers = async (filterRole = roleFilter, notifyError = true) => {
    try {
      setLoading(true);
      const params = {};
      if (filterRole) params.role = filterRole;
      const [uData, dData] = await Promise.all([
        userService.searchUsers(params),
        departmentService.getAll()
      ]);
      setUsers(uData || []);
      setDepartments(dData || []);
      return uData || [];
    } catch (err) {
      if (notifyError) toast.error('Failed to load users');
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const handleAddStaff = async (e) => {
    e.preventDefault();
    let result;
    try {
      result = await authService.registerStaff(newStaff);
      setShowAddModal(false);
      setNewStaff({
        name: '',
        email: '',
        password: '',
        role: 'Staff',
        department: DEPARTMENTS[0],
        hostel: '',
        phoneNumber: ''
      });
      setSearch('');
      setRoleFilter('');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create account');
      return;
    }

    const refreshedUsers = await fetchUsers('', false);
    const createdUserEmail = result.user?.email?.trim().toLowerCase();
    const createdUserVisible = Boolean(
      createdUserEmail &&
      refreshedUsers?.some((user) => user.email?.trim().toLowerCase() === createdUserEmail)
    );
    if (!createdUserVisible) {
      toast.error('Account was created, but the refreshed user list did not include it');
      return;
    }
    toast.success(`${result.user?.role || 'Staff'} account created and added to the directory`);
  };

  const filteredUsers = users.filter((u) =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">
            User & Staff Directory
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Authoritative registry of students, wardens, and departmental resolution staff.
          </p>
        </div>

        <Button onClick={() => setShowAddModal(true)} className="flex items-center gap-2">
          <UserPlus className="w-4 h-4" />
          <span>Create Staff / Warden</span>
        </Button>
      </div>

      <Card className="p-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search user by name or email..."
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
            >
              <option value="">All Roles</option>
              {Object.values(ROLES).map((r) => (
                <option key={r} value={r}>
                  {r}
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
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm text-slate-600">
            <thead className="bg-slate-50 text-[11px] font-bold text-slate-500 uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">User</th>
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Hostel / Location</th>
                <th className="px-6 py-3.5">Department</th>
                <th className="px-6 py-3.5">Phone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 font-medium">
              {filteredUsers.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50/70">
                  <td className="px-6 py-3.5 whitespace-nowrap">
                    <div className="font-bold text-slate-800 text-xs">{u.name}</div>
                    <div className="text-[11px] text-slate-400">{u.email}</div>
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap">
                    <span
                      className={`text-xs px-2.5 py-0.5 rounded-full font-bold border ${
                        u.role === 'Admin'
                          ? 'bg-rose-50 text-rose-700 border-rose-200'
                          : u.role === 'Warden'
                          ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : u.role === 'Staff'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      {u.role}
                    </span>
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap text-xs text-slate-600">
                    {u.hostel ? `${u.hostel} • Rm ${u.roomNumber || 'N/A'}` : '—'}
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap text-xs text-slate-600">
                    {u.department || '—'}
                  </td>
                  <td className="px-6 py-3.5 whitespace-nowrap text-xs text-slate-500">
                    {u.phoneNumber || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Staff / Warden Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <h3 className="text-lg font-bold text-slate-800 mb-4">
              Add Staff or Warden Account
            </h3>
            <form onSubmit={handleAddStaff} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={newStaff.name}
                  onChange={(e) => setNewStaff({ ...newStaff, name: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Email Address *
                </label>
                <input
                  type="email"
                  value={newStaff.email}
                  onChange={(e) => setNewStaff({ ...newStaff, email: e.target.value })}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Temporary Password *
                </label>
                <input
                  type="password"
                  value={newStaff.password}
                  onChange={(e) => setNewStaff({ ...newStaff, password: e.target.value })}
                  minLength={8}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Role *
                  </label>
                  <select
                    value={newStaff.role}
                    onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  >
                    <option value="Staff">Staff</option>
                    <option value="Warden">Warden</option>
                    <option value="Admin">Admin</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Department
                  </label>
                  <select
                    value={newStaff.department}
                    onChange={(e) => setNewStaff({ ...newStaff, department: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                  >
                    {DEPARTMENTS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Hostel Scope
                </label>
                <select
                  value={newStaff.hostel}
                  onChange={(e) => setNewStaff({ ...newStaff, hostel: e.target.value })}
                  required={newStaff.role === 'Warden'}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-600 focus:outline-none"
                >
                  <option value="">All hostels / not location-specific</option>
                  {HOSTELS.map((hostel) => (
                    <option key={hostel} value={hostel}>
                      {hostel}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </Button>
                <Button type="submit">Create User</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
