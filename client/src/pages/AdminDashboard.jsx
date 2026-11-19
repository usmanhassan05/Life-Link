import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import {
  ShieldAlert,
  Users,
  BellRing,
  CheckCircle2,
  Lock,
  Unlock,
  Trash2,
  Search,
  Filter,
  BarChart3,
  FileText,
  Activity,
  AlertTriangle,
  Hospital,
  Droplet
} from 'lucide-react';
import api from '../services/api';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Spinner from '../components/common/Spinner';
import { toast } from 'react-toastify';
import { Link } from 'react-router-dom';

const BLOOD_COLORS = ['#dc2626', '#ea580c', '#eab308', '#16a34a', '#0284c7', '#2563eb', '#7c3aed', '#db2777'];

const AdminDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview'); // 'overview' | 'users' | 'requests' | 'reports'
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState(null);
  const [users, setUsers] = useState([]);
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  // Users Tab Filters
  const [userSearch, setUserSearch] = useState('');
  const [userRole, setUserRole] = useState('');
  const [usersPage, setUsersPage] = useState(1);
  const [usersPagination, setUsersPagination] = useState({ page: 1, pages: 1, total: 0 });

  // Requests Tab Filters
  const [requestStatus, setRequestStatus] = useState('');
  const [requestsPage, setRequestsPage] = useState(1);
  const [requestsPagination, setRequestsPagination] = useState({ page: 1, pages: 1, total: 0 });

  // Fetch Overview Stats & Reports
  const fetchOverview = useCallback(async () => {
    try {
      const [statsRes, reportsRes] = await Promise.all([
        api.get('/admin/stats'),
        api.get('/admin/reports')
      ]);
      if (statsRes.data.success) setStats(statsRes.data.stats);
      if (reportsRes.data.success) setReports(reportsRes.data.data);
    } catch (err) {
      toast.error('Failed to load admin platform metrics');
    }
  }, []);

  // Fetch Users
  const fetchUsers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (userSearch.trim()) params.append('search', userSearch.trim());
      if (userRole) params.append('role', userRole);
      params.append('page', usersPage);
      params.append('limit', 15);

      const res = await api.get(`/admin/users?${params.toString()}`);
      if (res.data.success) {
        setUsers(res.data.data);
        setUsersPagination(res.data.pagination);
      }
    } catch (err) {
      toast.error('Failed to fetch user directory');
    }
  }, [userSearch, userRole, usersPage]);

  // Fetch Requests
  const fetchRequests = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (requestStatus) params.append('status', requestStatus);
      params.append('page', requestsPage);
      params.append('limit', 15);

      const res = await api.get(`/admin/requests?${params.toString()}`);
      if (res.data.success) {
        setRequests(res.data.data);
        setRequestsPagination(res.data.pagination);
      }
    } catch (err) {
      toast.error('Failed to fetch requests list');
    }
  }, [requestStatus, requestsPage]);

  // Initial Load
  useEffect(() => {
    (async () => {
      setLoading(true);
      await Promise.all([fetchOverview(), fetchUsers(), fetchRequests()]);
      setLoading(false);
    })();
  }, [fetchOverview, fetchUsers, fetchRequests]);

  // Toggle Block User
  const handleToggleBlock = async (userId, currentBlocked) => {
    try {
      const res = await api.patch(`/admin/users/${userId}/block`);
      if (res.data.success) {
        toast.info(res.data.message);
        setUsers((prev) =>
          prev.map((u) => (u._id === userId ? { ...u, isBlocked: res.data.isBlocked } : u))
        );
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update user status');
    }
  };

  // Delete User
  const handleDeleteUser = async (userId, name) => {
    if (!window.confirm(`Are you sure you want to permanently delete user "${name}"? This will clean up their requests and records.`)) return;
    try {
      const res = await api.delete(`/admin/users/${userId}`);
      if (res.data.success) {
        toast.success(res.data.message);
        setUsers((prev) => prev.filter((u) => u._id !== userId));
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3">
        <Spinner size="lg" className="text-brand-600" />
        <p className="text-xs text-slate-500 font-medium">Loading administrative console...</p>
      </div>
    );
  }

  const totals = stats?.totals || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-6">
        <div>
          <Badge variant="critical" dot className="mb-2">
            Super Admin Control Center
          </Badge>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Platform Operations & Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Real-time emergency fulfillment metrics, user audit directory, and live dispatch oversight.
          </p>
        </div>
      </div>

      {/* High-level KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { value: totals.totalDonors || 0, label: 'Total Donors', color: 'text-brand-600' },
          { value: totals.availableDonors || 0, label: 'Available Now', color: 'text-emerald-600' },
          { value: totals.totalRequests || 0, label: 'Total Requests', color: 'text-slate-900 dark:text-white' },
          { value: totals.fulfilledRequests || 0, label: 'Fulfilled Cases', color: 'text-emerald-500' },
          { value: totals.openRequests || 0, label: 'Active Tickets', color: 'text-amber-500' },
          { value: `${totals.fulfillmentRate || 0}%`, label: 'Match Success', color: 'text-brand-600' },
        ].map((kpi, i) => (
          <motion.div
            key={i}
            whileHover={{ y: -4, scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 320, damping: 20 }}
            className="p-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-lg hover:border-brand-300 dark:hover:border-brand-700 text-center cursor-default transition-shadow"
          >
            <p className={`text-2xl sm:text-3xl font-black ${kpi.color}`}>{kpi.value}</p>
            <p className="text-[11px] text-slate-500 font-bold uppercase mt-1">{kpi.label}</p>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-2 overflow-x-auto">
        <button
          onClick={() => setActiveTab('overview')}
          className={`py-3 px-5 text-xs font-bold rounded-t-2xl border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'overview'
              ? 'border-brand-600 text-brand-600 bg-brand-50/50 dark:bg-brand-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Analytics & Trends</span>
        </button>

        <button
          onClick={() => setActiveTab('users')}
          className={`py-3 px-5 text-xs font-bold rounded-t-2xl border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'users'
              ? 'border-brand-600 text-brand-600 bg-brand-50/50 dark:bg-brand-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>User Directory ({usersPagination.total})</span>
        </button>

        <button
          onClick={() => setActiveTab('requests')}
          className={`py-3 px-5 text-xs font-bold rounded-t-2xl border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'requests'
              ? 'border-brand-600 text-brand-600 bg-brand-50/50 dark:bg-brand-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <BellRing className="w-4 h-4" />
          <span>All Tickets ({requestsPagination.total})</span>
        </button>

        <button
          onClick={() => setActiveTab('reports')}
          className={`py-3 px-5 text-xs font-bold rounded-t-2xl border-b-2 transition-all flex items-center gap-2 whitespace-nowrap ${
            activeTab === 'reports'
              ? 'border-brand-600 text-brand-600 bg-brand-50/50 dark:bg-brand-950/20'
              : 'border-transparent text-slate-500 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Emergency Audit Log</span>
        </button>
      </div>

      {/* Tab 1: Charts & Analytics */}
      {activeTab === 'overview' && (
        <div className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Blood Group Distribution Pie/Donut Chart */}
            <Card className="p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                <Droplet className="w-4 h-4 text-brand-600" />
                <span>Donor Blood Group Distribution</span>
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                Active registered donor population categorized by blood type.
              </p>

              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats?.bloodGroupDistribution || []}
                      dataKey="count"
                      nameKey="bloodGroup"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={4}
                      label={({ bloodGroup, percent }) => `${bloodGroup} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {(stats?.bloodGroupDistribution || []).map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={BLOOD_COLORS[index % BLOOD_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>

            {/* Monthly Requests & Fulfillment Area Chart */}
            <Card className="p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                <Activity className="w-4 h-4 text-brand-600" />
                <span>Monthly Request Volume & Fulfilled Cases</span>
              </h3>
              <p className="text-xs text-slate-500 mb-6">
                Monthly trend of incoming blood tickets vs resolved transfusions.
              </p>

              <div className="w-full h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats?.requestsPerMonth || []}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey="month" textAnchor="end" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area type="monotone" dataKey="total" stroke="#dc2626" fill="#dc2626" fillOpacity={0.2} name="Total Requests" />
                    <Area type="monotone" dataKey="fulfilled" stroke="#16a34a" fill="#16a34a" fillOpacity={0.3} name="Fulfilled Tickets" />
                    <Legend />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* Tab 2: User Directory Management */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          {/* User Filters Bar */}
          <div className="p-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-3 items-center justify-between">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search user by name, email, city..."
                value={userSearch}
                onChange={(e) => {
                  setUserSearch(e.target.value);
                  setUsersPage(1);
                }}
                className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-9 pr-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={userRole}
                onChange={(e) => {
                  setUserRole(e.target.value);
                  setUsersPage(1);
                }}
                className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold"
              >
                <option value="">All Roles</option>
                <option value="donor">Donors Only</option>
                <option value="requester">Requesters Only</option>
                <option value="admin">Administrators</option>
              </select>
            </div>
          </div>

          {/* Users Table */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Blood Group</th>
                    <th className="py-3 px-4">City</th>
                    <th className="py-3 px-4">Account Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-500">
                        No users found matching query.
                      </td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-default group">
                        <td className="py-3 px-4">
                          <p className="font-bold text-slate-900 dark:text-white">{u.name}</p>
                          <p className="text-[11px] text-slate-400">{u.email} • {u.phone}</p>
                        </td>
                        <td className="py-3 px-4">
                          <span className="capitalize font-semibold">{u.role}</span>
                        </td>
                        <td className="py-3 px-4">
                          {u.bloodGroup ? (
                            <span className="font-extrabold px-2 py-0.5 rounded bg-brand-50 dark:bg-brand-950 text-brand-600 border border-brand-200 dark:border-brand-900">
                              {u.bloodGroup}
                            </span>
                          ) : (
                            <span className="text-slate-400">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-slate-600 dark:text-slate-300">
                          {u.city}
                        </td>
                        <td className="py-3 px-4">
                          {u.isBlocked ? (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                              BLOCKED
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                              ACTIVE
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <motion.button
                              whileHover={{ scale: 1.15 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleToggleBlock(u._id, u.isBlocked)}
                              title={u.isBlocked ? 'Unblock Account' : 'Block Account'}
                              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                u.isBlocked
                                  ? 'border-emerald-300 text-emerald-600 hover:bg-emerald-50 hover:shadow-md hover:shadow-emerald-100'
                                  : 'border-amber-300 text-amber-600 hover:bg-amber-50 hover:shadow-md hover:shadow-amber-100'
                              }`}
                            >
                              {u.isBlocked ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                            </motion.button>

                            <motion.button
                              whileHover={{ scale: 1.15 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => handleDeleteUser(u._id, u.name)}
                              title="Delete Account"
                              className="p-1.5 rounded-lg border border-rose-300 text-rose-600 hover:bg-rose-50 hover:shadow-md hover:shadow-rose-100 transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </motion.button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: All Requests */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 dark:bg-slate-850 border-b border-slate-200 dark:border-slate-800 text-slate-500 font-bold uppercase tracking-wider">
                  <tr>
                    <th className="py-3 px-4">Patient / Hospital</th>
                    <th className="py-3 px-4">Blood Type</th>
                    <th className="py-3 px-4">Urgency</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Created Date</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {requests.map((r) => (
                    <tr key={r._id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors cursor-default">
                      <td className="py-3 px-4">
                        <p className="font-bold text-slate-900 dark:text-white">{r.patientName}</p>
                        <p className="text-[11px] text-slate-400">🏥 {r.hospital}, {r.city}</p>
                      </td>
                      <td className="py-3 px-4 font-black text-brand-600">
                        {r.bloodGroup} ({r.unitsNeeded} units)
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={r.urgency} size="sm" dot>
                          {r.urgency.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <span className="uppercase font-bold text-[10px]">
                          {r.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400">
                        {new Date(r.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link to={`/requests/${r._id}`}>
                          <Button size="sm" variant="secondary">
                            View Ticket
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Emergency Audit Log */}
      {activeTab === 'reports' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Critical Open Requests */}
            <Card className="p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-600" />
                <span>Critical Priority Open Tickets ({reports?.criticalRequests?.length || 0})</span>
              </h3>
              <div className="space-y-3 mt-4">
                {reports?.criticalRequests?.map((cr) => (
                  <div key={cr._id} className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-rose-900 dark:text-rose-200">{cr.patientName} ({cr.bloodGroup})</p>
                      <p className="text-rose-700 dark:text-rose-300 text-[11px]">{cr.hospital}, {cr.city}</p>
                    </div>
                    <Link to={`/requests/${cr._id}`}>
                      <Button size="sm" variant="danger">
                        View
                      </Button>
                    </Link>
                  </div>
                ))}
              </div>
            </Card>

            {/* Recent Completed Donations */}
            <Card className="p-6">
              <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Recent Fulfilled Donations ({reports?.recentDonations?.length || 0})</span>
              </h3>
              <div className="space-y-3 mt-4">
                {reports?.recentDonations?.map((d) => (
                  <div key={d._id} className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-emerald-900 dark:text-emerald-200">Donor: {d.donor?.name} ({d.donor?.bloodGroup})</p>
                      <p className="text-emerald-700 dark:text-emerald-300 text-[11px]">Given to {d.request?.patientName} at {d.request?.hospital}</p>
                    </div>
                    <span className="font-bold text-emerald-700">{d.units} Unit(s)</span>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
