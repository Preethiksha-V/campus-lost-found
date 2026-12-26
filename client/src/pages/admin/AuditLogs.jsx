import React, { useState, useEffect, useCallback } from 'react';
import { Activity, Search, Shield, ChevronLeft, ChevronRight, Clock } from 'lucide-react';
import { adminService } from '../../services/adminService';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function AuditLogs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionFilter, setActionFilter] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1 });

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminService.getAuditLogs({
        action: actionFilter,
        page,
        limit: 20
      });
      if (res.success) {
        setLogs(res.data);
        setPagination(res.pagination);
      }
    } catch (err) {
      console.error('Failed to load audit logs:', err);
    } finally {
      setLoading(false);
    }
  }, [actionFilter, page]);

  useEffect(() => {
    fetchLogs();
  }, [fetchLogs]);

  const getActionColor = (action) => {
    if (action.includes('LOGIN')) return 'bg-blue-100 text-blue-800';
    if (action.includes('APPROVE') || action.includes('COMPLETE')) return 'bg-emerald-100 text-emerald-800';
    if (action.includes('REJECT') || action.includes('DELETE')) return 'bg-rose-100 text-rose-800';
    if (action.includes('SUBMIT') || action.includes('CREATE')) return 'bg-purple-100 text-purple-800';
    return 'bg-slate-100 text-slate-800';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      <div>
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-800 mb-1">
          <Activity className="w-3.5 h-3.5 text-vit-blue" />
          <span>Security Audit Trail</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Campus Audit Logs
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Immutable event record of institutional logins, reports, claim reviews, and verified property handovers.
        </p>
      </div>

      {/* Action Filter */}
      <div className="card p-4 bg-white border border-slate-200 flex items-center justify-between">
        <select
          value={actionFilter}
          onChange={(e) => { setActionFilter(e.target.value); setPage(1); }}
          className="input-field max-w-xs bg-white text-xs"
        >
          <option value="">All Audit Actions</option>
          <option value="USER_LOGIN">User Logins</option>
          <option value="ITEM_CREATE">Item Reports Created</option>
          <option value="CLAIM_SUBMIT">Claims Submitted</option>
          <option value="CLAIM_APPROVE">Claims Approved</option>
          <option value="CLAIM_REJECT">Claims Rejected</option>
          <option value="SECURITY_HANDOVER_COMPLETE">Security Handovers</option>
          <option value="ADMIN_ITEM_CLOSED">Admin Moderation</option>
        </select>
        <span className="text-xs text-slate-400">Showing {pagination.total} logged security events</span>
      </div>

      {/* Logs Table */}
      <div className="card bg-white border border-slate-200 overflow-hidden">
        {loading ? (
          <LoadingSpinner size="lg" text="Retrieving audit records..." />
        ) : logs.length === 0 ? (
          <div className="p-12 text-center text-slate-400 text-xs">
            No audit records found matching your filter.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold">
                <tr>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Action</th>
                  <th className="p-3">User &amp; VIT ID</th>
                  <th className="p-3">Entity</th>
                  <th className="p-3">IP Address</th>
                  <th className="p-3">Event Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition-colors">
                    <td className="p-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide ${getActionColor(log.action)}`}>
                        {log.action}
                      </span>
                    </td>
                    <td className="p-3">
                      {log.user_name ? (
                        <div>
                          <div className="font-semibold text-slate-900">{log.user_name}</div>
                          <div className="font-mono text-[10px] text-slate-400">{log.user_vit_id}</div>
                        </div>
                      ) : (
                        <span className="text-slate-400 italic">System / Anonymous</span>
                      )}
                    </td>
                    <td className="p-3 font-mono text-[11px]">
                      {log.entity_type} {log.entity_id ? `#${log.entity_id}` : ''}
                    </td>
                    <td className="p-3 font-mono text-[10px] text-slate-500">
                      {log.ip_address || '127.0.0.1'}
                    </td>
                    <td className="p-3 text-slate-600 max-w-sm truncate" title={log.details}>
                      {log.details || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Page {page} of {pagination.totalPages}</span>
            <div className="flex space-x-2">
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page <= 1}
                className="p-1.5 rounded border border-slate-200 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={page >= pagination.totalPages}
                className="p-1.5 rounded border border-slate-200 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

    </div>
  );
}
