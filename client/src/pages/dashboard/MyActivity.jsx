import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Mail, 
  MapPin, 
  Calendar, 
  ArrowRight,
  ShieldCheck,
  Check,
  X
} from 'lucide-react';
import { itemService } from '../../services/itemService';
import { claimService } from '../../services/claimService';
import ItemCard from '../../components/items/ItemCard';
import StatusBadge from '../../components/common/StatusBadge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function MyActivity() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'lost';
  const [activeTab, setActiveTab] = useState(initialTab);

  const [reports, setReports] = useState([]);
  const [submittedClaims, setSubmittedClaims] = useState([]);
  const [receivedClaims, setReceivedClaims] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    async function loadActivity() {
      setLoading(true);
      try {
        const [repRes, subClaimRes, recClaimRes] = await Promise.all([
          itemService.getUserReports(),
          claimService.getMyClaims(),
          claimService.getReceivedClaims()
        ]);
        if (repRes.success) setReports(repRes.data);
        if (subClaimRes.success) setSubmittedClaims(subClaimRes.data);
        if (recClaimRes.success) setReceivedClaims(recClaimRes.data);
      } catch (err) {
        console.error('Failed to load activity:', err);
      } finally {
        setLoading(false);
      }
    }
    loadActivity();
  }, []);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Reporter responds to claim (Approve or Reject)
  const handleRespondClaim = async (claimId, action) => {
    const notes = window.prompt(`Enter optional note for the claimant (e.g. Meet at SJT lobby):`);
    setActionLoading(true);
    try {
      const res = await claimService.respondToClaim(claimId, action, notes || '');
      if (res.success) {
        setReceivedClaims(prev =>
          prev.map(c => c.id === claimId ? { ...c, status: action === 'APPROVE' ? 'APPROVED' : 'REJECTED' } : c)
        );
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to respond to claim.');
    } finally {
      setActionLoading(false);
    }
  };

  const myLostItems = reports.filter(r => r.item_type === 'LOST');
  const myFoundItems = reports.filter(r => r.item_type === 'FOUND');
  const myRecoveredItems = reports.filter(r => r.status === 'RECOVERED');

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading campus activity records..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          My Campus Activity &amp; Records
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Track the complete recovery lifecycle of your reports, submitted ownership proofs, and claims.
        </p>
      </div>

      {/* Tabs Navigation */}
      <div className="border-b border-slate-200">
        <nav className="flex space-x-2 sm:space-x-4 overflow-x-auto pb-1 text-xs font-semibold">
          {[
            { id: 'lost', label: `My Lost Reports (${myLostItems.length})` },
            { id: 'found', label: `My Found Items (${myFoundItems.length})` },
            { id: 'claims', label: `Claims I Submitted (${submittedClaims.length})` },
            { id: 'received', label: `Received Claims (${receivedClaims.length})` },
            { id: 'recovered', label: `Recovered (${myRecoveredItems.length})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => handleTabChange(tab.id)}
              className={`py-3 px-3.5 border-b-2 whitespace-nowrap transition-colors ${
                activeTab === tab.id
                  ? 'border-vit-blue text-vit-blue font-bold'
                  : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab 1: My Lost Reports */}
      {activeTab === 'lost' && (
        myLostItems.length === 0 ? (
          <EmptyState
            title="No Lost Items Logged"
            description="You haven't reported any lost items yet."
            action={<Link to="/report-lost" className="btn-primary text-xs">Report a Lost Item</Link>}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {myLostItems.map(item => <ItemCard key={item.id} item={item} />)}
          </div>
        )
      )}

      {/* Tab 2: My Found Items */}
      {activeTab === 'found' && (
        myFoundItems.length === 0 ? (
          <EmptyState
            title="No Found Items Logged"
            description="You haven't reported finding any belongings yet."
            action={<Link to="/report-found" className="btn-primary text-xs !bg-emerald-600">Report a Found Item</Link>}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {myFoundItems.map(item => <ItemCard key={item.id} item={item} />)}
          </div>
        )
      )}

      {/* Tab 3: Claims Submitted by Me */}
      {activeTab === 'claims' && (
        submittedClaims.length === 0 ? (
          <EmptyState
            title="No Contact Claims Submitted"
            description="When you spot an item that matches what you lost, clicking 'Request Contact' will record your proof here."
            action={<Link to="/search" className="btn-secondary text-xs">Browse Campus Items</Link>}
          />
        ) : (
          <div className="space-y-4">
            {submittedClaims.map((claim) => (
              <div key={claim.id} className="card p-5 bg-white border border-slate-200/90 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-2 flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-slate-900 text-sm">{claim.item_title}</span>
                    <StatusBadge status={claim.status} />
                    <span className="text-slate-400 text-xs">&bull;</span>
                    <span className="text-xs text-slate-500">{claim.category_name} ({claim.location_name})</span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg text-xs border border-slate-200">
                    <span className="font-semibold text-slate-700 block mb-0.5">Proof You Submitted:</span>
                    <p className="text-slate-600">{claim.verification_message}</p>
                  </div>

                  {claim.status === 'APPROVED' && claim.verified_reporter_email && (
                    <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
                      <div>
                        <span className="font-bold block">Verified Institutional Contact Unlocked:</span>
                        <span className="font-mono text-emerald-800 font-bold">{claim.verified_reporter_email}</span>
                      </div>
                      <a
                        href={`mailto:${claim.verified_reporter_email}?subject=VIT%20Lost%20Found%20Claim%20Handover`}
                        className="btn-accent text-xs !py-1 !px-3"
                      >
                        Email Reporter
                      </a>
                    </div>
                  )}

                  {claim.response_notes && (
                    <p className="text-xs text-slate-500 italic">
                      Note from reporter: "{claim.response_notes}"
                    </p>
                  )}
                </div>

                <Link to={`/items/${claim.item_id}`} className="btn-secondary text-xs shrink-0 self-start md:self-center">
                  View Item Details
                </Link>
              </div>
            ))}
          </div>
        )
      )}

      {/* Tab 4: Received Claims (Finder Reviews Proof) */}
      {activeTab === 'received' && (
        receivedClaims.length === 0 ? (
          <EmptyState
            title="No Incoming Claims"
            description="You have not received any ownership claims on the items you reported."
          />
        ) : (
          <div className="space-y-4">
            {receivedClaims.map((claim) => (
              <div key={claim.id} className="card p-5 bg-white border border-slate-200/90 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <span className="text-xs font-semibold text-vit-blue uppercase">Incoming Claim for:</span>
                    <h3 className="font-bold text-slate-900 text-sm sm:text-base">{claim.item_title}</h3>
                  </div>
                  <div className="flex items-center space-x-2">
                    <StatusBadge status={claim.status} />
                    <span className="text-[11px] text-slate-400">
                      {new Date(claim.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </div>

                {/* Requester Identity & Proof */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 rounded-lg space-y-1">
                    <span className="font-semibold text-slate-700 block">Claimant Identity (Verified VITian):</span>
                    <p className="font-bold text-slate-900">{claim.requester_name}</p>
                    <p className="text-slate-500">{claim.requester_role} &bull; {claim.requester_dept}</p>
                    <p className="font-mono text-slate-400 text-[11px]">ID: {claim.requester_vit_id}</p>
                  </div>

                  <div className="p-3 bg-blue-50/50 border border-blue-100 rounded-lg space-y-1">
                    <span className="font-semibold text-blue-900 block">Submitted Proof of Ownership:</span>
                    <p className="text-slate-700 leading-relaxed">{claim.verification_message}</p>
                  </div>
                </div>

                {/* Review Actions */}
                {claim.status === 'PENDING' && (
                  <div className="flex items-center justify-end space-x-2 pt-2">
                    <button
                      onClick={() => handleRespondClaim(claim.id, 'REJECT')}
                      disabled={actionLoading}
                      className="btn-secondary text-xs !py-1.5 !px-3 text-rose-600 hover:bg-rose-50 border-rose-200"
                    >
                      <X className="w-3.5 h-3.5 mr-1" />
                      Decline Proof
                    </button>
                    <button
                      onClick={() => handleRespondClaim(claim.id, 'APPROVE')}
                      disabled={actionLoading}
                      className="btn-primary text-xs !py-1.5 !px-3 !bg-emerald-600 hover:!bg-emerald-700"
                    >
                      <Check className="w-3.5 h-3.5 mr-1" />
                      Accept Proof &amp; Share Institutional Email
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )
      )}

      {/* Tab 5: Recovered */}
      {activeTab === 'recovered' && (
        myRecoveredItems.length === 0 ? (
          <EmptyState
            title="No Recovered Items Yet"
            description="Items that have completed verification and physical handover will appear here."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {myRecoveredItems.map(item => <ItemCard key={item.id} item={item} />)}
          </div>
        )
      )}

    </div>
  );
}
