import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Package, 
  MapPin, 
  Calendar, 
  CheckCircle2, 
  ArrowRight, 
  UserCheck, 
  Lock,
  Building,
  AlertCircle
} from 'lucide-react';
import { securityService } from '../../services/securityService';
import StatCard from '../../components/dashboard/StatCard';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function SecurityDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Custody Relocation Modal
  const [selectedItem, setSelectedItem] = useState(null);
  const [showCustodyModal, setShowCustodyModal] = useState(false);
  const [custodyData, setCustodyData] = useState({
    storage_custody: 'SECURITY_OFFICE',
    custody_details: '',
    remarks: ''
  });

  // Handover Release Modal
  const [handoverItem, setHandoverItem] = useState(null);
  const [showHandoverModal, setShowHandoverModal] = useState(false);
  const [handoverForm, setHandoverForm] = useState({
    claimant_vit_id: '',
    remarks: ''
  });

  const [actionLoading, setActionLoading] = useState(false);

  async function loadSecurityData() {
    setLoading(true);
    try {
      const res = await securityService.getDashboard();
      if (res.success) {
        setData(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load security custody data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSecurityData();
  }, []);

  const handleUpdateCustody = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await securityService.updateCustody(selectedItem.id, custodyData);
      if (res.success) {
        setShowCustodyModal(false);
        loadSecurityData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update custody');
    } finally {
      setActionLoading(false);
    }
  };

  const handleVerifyHandover = async (e) => {
    e.preventDefault();
    setActionLoading(true);
    try {
      const res = await securityService.verifyHandover(handoverItem.item_id, handoverForm);
      if (res.success) {
        setShowHandoverModal(false);
        loadSecurityData();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to finalize handover');
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading security custody records..." />;
  }

  const { custodyItems = [], pendingHandovers = [], recentCustodyLogs = [], stats = {} } = data || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 mb-1">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Custody Desk</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Found Items Custody &amp; Handover Console
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Log physical safe storage, audit handovers, and verify claimant identity before releasing property.
          </p>
        </div>
      </div>

      {/* Security Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="In Security Custody"
          value={stats.totalInCustody || 0}
          subtext="Stored in Main Gate / Desk safes"
          icon={Lock}
          color="blue"
        />
        <StatCard
          label="Pending Handovers"
          value={stats.pendingHandoversCount || 0}
          subtext="Approved claims awaiting pickup"
          icon={UserCheck}
          color="amber"
        />
        <StatCard
          label="Total Found Handled"
          value={stats.totalFoundHandled || 0}
          subtext="All campus found records logged"
          icon={Package}
          color="emerald"
        />
      </div>

      {/* Section 1: Pending Handovers Awaiting Release */}
      <div className="card p-6 bg-white border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-amber-500" />
            <h2 className="text-base font-bold text-slate-900">
              Verified Claims Awaiting Physical Handover ({pendingHandovers.length})
            </h2>
          </div>
          <span className="text-xs text-slate-400">Match claimant VIT ID against portal record</span>
        </div>

        {pendingHandovers.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            No approved claims currently pending release.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {pendingHandovers.map((h) => (
              <div key={h.claim_id} className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900 text-sm">{h.item_title}</span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800">
                      READY FOR RELEASE
                    </span>
                  </div>
                  <div className="text-slate-600">
                    Claimant: <span className="font-semibold text-slate-900">{h.claimant_name}</span> &bull;{' '}
                    Reg/Emp ID: <span className="font-mono font-bold text-vit-navy">{h.claimant_vit_id}</span> ({h.claimant_dept})
                  </div>
                  <div className="text-slate-500">
                    Storage Ref: <span className="font-semibold text-slate-700">{h.custody_details || 'Central Security Safe'}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setHandoverItem(h);
                    setHandoverForm({ claimant_vit_id: h.claimant_vit_id, remarks: '' });
                    setShowHandoverModal(true);
                  }}
                  className="btn-primary text-xs !py-2 !px-4 !bg-emerald-600 hover:!bg-emerald-700 self-start md:self-center"
                >
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Verify ID &amp; Release Item
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Custody Inventory */}
      <div className="card p-6 bg-white border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-base font-bold text-slate-900">
            Campus Found Items &amp; Physical Custody Inventory
          </h2>
          <span className="text-xs text-slate-400">Total {custodyItems.length} records</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold">
              <tr>
                <th className="p-3">Ref / Title</th>
                <th className="p-3">Location Found</th>
                <th className="p-3">Custody Status</th>
                <th className="p-3">Locker / Details</th>
                <th className="p-3">Item Status</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {custodyItems.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50 transition-colors">
                  <td className="p-3 font-semibold text-slate-900">
                    #{item.id} - {item.title}
                  </td>
                  <td className="p-3">{item.location_name}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      item.storage_custody === 'SECURITY_OFFICE'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-100 text-slate-700'
                    }`}>
                      {item.storage_custody}
                    </span>
                  </td>
                  <td className="p-3 font-mono text-slate-600">{item.custody_details || 'N/A'}</td>
                  <td className="p-3"><StatusBadge status={item.status} /></td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => {
                        setSelectedItem(item);
                        setCustodyData({
                          storage_custody: item.storage_custody || 'SECURITY_OFFICE',
                          custody_details: item.custody_details || '',
                          remarks: ''
                        });
                        setShowCustodyModal(true);
                      }}
                      className="btn-secondary text-xs !py-1 !px-2.5"
                    >
                      Update Custody
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Custody Relocation Modal */}
      <Modal
        isOpen={showCustodyModal}
        onClose={() => setShowCustodyModal(false)}
        title={`Update Custody: ${selectedItem?.title}`}
      >
        <form onSubmit={handleUpdateCustody} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-slate-700 mb-1">Custody Storage</label>
            <select
              value={custodyData.storage_custody}
              onChange={(e) => setCustodyData(p => ({ ...p, storage_custody: e.target.value }))}
              className="input-field bg-white"
            >
              <option value="SECURITY_OFFICE">Campus Security Office (Main Gate)</option>
              <option value="DEPARTMENT_OFFICE">Department / School Office</option>
              <option value="CENTRAL_LIBRARY">Central Library Helpdesk</option>
              <option value="SAFELY_WITH_ME">Safely With Reporter</option>
            </select>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Physical Safe / Locker Reference</label>
            <input
              type="text"
              required
              placeholder="e.g. Main Gate Security Safe #2, Shelf C"
              value={custodyData.custody_details}
              onChange={(e) => setCustodyData(p => ({ ...p, custody_details: e.target.value }))}
              className="input-field"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Relocation Remarks / Reason</label>
            <textarea
              rows="2"
              placeholder="e.g. Moved from SJT security post to central locker for safety"
              value={custodyData.remarks}
              onChange={(e) => setCustodyData(p => ({ ...p, remarks: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="flex space-x-2 pt-2">
            <button type="button" onClick={() => setShowCustodyModal(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={actionLoading} className="btn-primary flex-1">
              {actionLoading ? 'Saving...' : 'Save Custody Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Handover Verification Modal */}
      <Modal
        isOpen={showHandoverModal}
        onClose={() => setShowHandoverModal(false)}
        title={`Verify Handover: ${handoverItem?.item_title}`}
      >
        <form onSubmit={handleVerifyHandover} className="space-y-4 text-xs">
          <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-900 space-y-1">
            <p className="font-bold">Physical Handover Sign-Off</p>
            <p className="text-[11px] leading-relaxed">
              Verify that the claimant presents physical VIT identity matching ID: <strong>{handoverItem?.claimant_vit_id}</strong>.
            </p>
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Confirmed Claimant VIT ID</label>
            <input
              type="text"
              required
              value={handoverForm.claimant_vit_id}
              onChange={(e) => setHandoverForm(p => ({ ...p, claimant_vit_id: e.target.value.toUpperCase() }))}
              className="input-field font-mono font-bold uppercase"
            />
          </div>

          <div>
            <label className="block font-semibold text-slate-700 mb-1">Handover Notes / Verification Signature</label>
            <textarea
              rows="2"
              placeholder="e.g. Claimant presented valid physical VIT ID card and demonstrated device unlock"
              value={handoverForm.remarks}
              onChange={(e) => setHandoverForm(p => ({ ...p, remarks: e.target.value }))}
              className="input-field"
            />
          </div>

          <div className="flex space-x-2 pt-2">
            <button type="button" onClick={() => setShowHandoverModal(false)} className="btn-secondary flex-1">
              Cancel
            </button>
            <button type="submit" disabled={actionLoading} className="btn-primary flex-1 !bg-emerald-600 hover:!bg-emerald-700">
              {actionLoading ? 'Finalizing...' : 'Confirm Release & Recovered'}
            </button>
          </div>
        </form>
      </Modal>

    </div>
  );
}
