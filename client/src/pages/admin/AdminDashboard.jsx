import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Users, 
  Package, 
  CheckCircle2, 
  Clock, 
  ShieldAlert, 
  FileText, 
  Activity, 
  BarChart3,
  Building2,
  Trash2,
  Lock
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Cell 
} from 'recharts';
import { adminService } from '../../services/adminService';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';

const COLORS = ['#0A2540', '#1E40AF', '#3B82F6', '#059669', '#D97706', '#DC2626', '#8B5CF6', '#64748B'];

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadAdminData() {
    setLoading(true);
    try {
      const res = await adminService.getMetrics();
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load admin metrics:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  const handleModerate = async (itemId, action) => {
    const reason = window.prompt(`Enter moderation reason for action "${action}":`);
    try {
      const res = await adminService.moderateItem(itemId, action, reason || 'Admin moderation');
      if (res.success) {
        loadAdminData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to moderate item');
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" text="Aggregating campus recovery analytics..." />;
  }

  const { metrics = {}, charts = {}, recentItems = [] } = data || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-100 text-purple-800 mb-1">
            <Building2 className="w-3.5 h-3.5" />
            <span>Administrator Console</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            System Administration &amp; Analytics
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Campus-wide reporting oversight, user authorization, and system security monitoring.
          </p>
        </div>

        <div className="flex space-x-2">
          <Link to="/admin/users" className="btn-secondary text-xs">
            <Users className="w-3.5 h-3.5 mr-1.5" />
            Manage Users
          </Link>
          <Link to="/admin/audit-logs" className="btn-secondary text-xs">
            <Activity className="w-3.5 h-3.5 mr-1.5" />
            Audit Logs
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        <div className="card p-4 bg-white">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total Users</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{metrics.totalUsers || 0}</p>
        </div>
        <div className="card p-4 bg-white">
          <span className="text-[10px] uppercase font-bold text-slate-400">Total Items</span>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{metrics.totalItems || 0}</p>
        </div>
        <div className="card p-4 bg-white">
          <span className="text-[10px] uppercase font-bold text-rose-500">Lost Items</span>
          <p className="text-2xl font-extrabold text-rose-700 mt-1">{metrics.lostItems || 0}</p>
        </div>
        <div className="card p-4 bg-white">
          <span className="text-[10px] uppercase font-bold text-emerald-500">Found Items</span>
          <p className="text-2xl font-extrabold text-emerald-700 mt-1">{metrics.foundItems || 0}</p>
        </div>
        <div className="card p-4 bg-white">
          <span className="text-[10px] uppercase font-bold text-amber-500">Pending Claims</span>
          <p className="text-2xl font-extrabold text-amber-700 mt-1">{metrics.pendingClaims || 0}</p>
        </div>
        <div className="card p-4 bg-white">
          <span className="text-[10px] uppercase font-bold text-purple-500">Recovered</span>
          <p className="text-2xl font-extrabold text-purple-700 mt-1">{metrics.recoveredItems || 0}</p>
        </div>
        <div className="card p-4 bg-white">
          <span className="text-[10px] uppercase font-bold text-blue-500">Recovery Rate</span>
          <p className="text-2xl font-extrabold text-blue-700 mt-1">{metrics.recoveryRate || '0%'}</p>
        </div>
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Chart 1: Items by Category */}
        <div className="card p-6 bg-white border border-slate-200 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center">
              <BarChart3 className="w-4 h-4 mr-2 text-vit-blue" />
              Items by Category
            </h3>
            <span className="text-xs text-slate-400">Campus distribution</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.byCategory || []} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                <XAxis type="number" allowDecimals={false} />
                <YAxis dataKey="name" type="category" width={110} tick={{ fontSize: 10 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#1E40AF" radius={[0, 4, 4, 0]}>
                  {(charts.byCategory || []).map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Items by Campus Location */}
        <div className="card p-6 bg-white border border-slate-200 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center">
              <Building2 className="w-4 h-4 mr-2 text-emerald-600" />
              Reports by Campus Landmark
            </h3>
            <span className="text-xs text-slate-400">Top hotspot towers</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.byLocation || []} margin={{ top: 5, right: 20, left: 0, bottom: 25 }}>
                <XAxis dataKey="name" tick={{ fontSize: 9 }} angle={-25} textAnchor="end" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="#059669" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Moderation Table */}
      <div className="card p-6 bg-white border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-base font-bold text-slate-900">
            Recent Item Reports &amp; Moderation
          </h3>
          <span className="text-xs text-slate-400">Take administrative action on spam or sensitive records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold">
              <tr>
                <th className="p-3">Ref</th>
                <th className="p-3">Title</th>
                <th className="p-3">Type</th>
                <th className="p-3">Category</th>
                <th className="p-3">Reporter</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Moderation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3 font-mono">#{item.id}</td>
                  <td className="p-3 font-semibold text-slate-900">{item.title}</td>
                  <td className="p-3"><StatusBadge type={item.item_type} /></td>
                  <td className="p-3">{item.category_name}</td>
                  <td className="p-3">{item.reporter_name}</td>
                  <td className="p-3"><StatusBadge status={item.status} /></td>
                  <td className="p-3 text-right space-x-2">
                    <button
                      onClick={() => handleModerate(item.id, 'CLOSE')}
                      className="text-amber-600 hover:text-amber-800 font-medium"
                    >
                      Close
                    </button>
                    <button
                      onClick={() => handleModerate(item.id, 'DELETE')}
                      className="text-rose-600 hover:text-rose-800 font-medium"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
