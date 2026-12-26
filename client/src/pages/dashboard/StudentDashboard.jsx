import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  CheckCircle2, 
  Clock, 
  PlusCircle, 
  Search, 
  ArrowRight, 
  ShieldCheck, 
  Sparkles,
  Inbox,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { itemService } from '../../services/itemService';
import { claimService } from '../../services/claimService';
import StatCard from '../../components/dashboard/StatCard';
import ItemCard from '../../components/items/ItemCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [reports, setReports] = useState([]);
  const [claims, setClaims] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [repRes, claimRes] = await Promise.all([
          itemService.getUserReports(),
          claimService.getMyClaims()
        ]);
        if (repRes.success) setReports(repRes.data);
        if (claimRes.success) setClaims(claimRes.data);
      } catch (err) {
        console.error('Failed to load user dashboard data:', err);
      } finally {
        setLoading(false);
      }
    }
    loadDashboard();
  }, []);

  const lostCount = reports.filter(r => r.item_type === 'LOST').length;
  const foundCount = reports.filter(r => r.item_type === 'FOUND').length;
  const pendingClaimsCount = claims.filter(c => c.status === 'PENDING').length;
  const recoveredCount = reports.filter(r => r.status === 'RECOVERED').length;

  if (loading) {
    return <LoadingSpinner size="lg" text="Loading your campus activity..." />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Welcome Greeting Banner */}
      <div className="card p-6 sm:p-8 bg-gradient-to-r from-vit-navy via-slate-900 to-slate-900 text-white rounded-2xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-800 text-amber-400 border border-slate-700">
            <span>{user?.role} Portal</span>
            <span>&bull;</span>
            <span className="font-mono">{user?.vit_id}</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-300">
            School of {user?.department || 'Computing Sciences'}. Monitor your lost reports and track privacy contact requests.
          </p>
        </div>

        {/* Fast Action Buttons */}
        <div className="flex flex-wrap gap-2.5 shrink-0">
          <Link
            to="/report-lost"
            className="btn-primary text-xs !py-2.5 !px-4 !bg-rose-600 hover:!bg-rose-700 shadow-md shadow-rose-900/20"
          >
            <span className="w-2 h-2 rounded-full bg-white mr-1.5 animate-pulse" />
            Report Lost
          </Link>
          <Link
            to="/report-found"
            className="btn-primary text-xs !py-2.5 !px-4 !bg-emerald-600 hover:!bg-emerald-700 shadow-md shadow-emerald-900/20"
          >
            <span className="w-2 h-2 rounded-full bg-white mr-1.5" />
            Report Found
          </Link>
          <Link
            to="/search"
            className="btn-secondary text-xs !py-2.5 !px-4 bg-slate-800 text-white border-slate-700 hover:bg-slate-700"
          >
            <Search className="w-3.5 h-3.5 mr-1.5 text-slate-400" />
            Search All
          </Link>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="My Lost Reports"
          value={lostCount}
          subtext="Items you reported lost"
          icon={FileText}
          color="rose"
        />
        <StatCard
          label="My Found Reports"
          value={foundCount}
          subtext="Items you found & logged"
          icon={CheckCircle2}
          color="emerald"
        />
        <StatCard
          label="Pending Claims"
          value={pendingClaimsCount}
          subtext="Ownership proofs awaiting review"
          icon={Clock}
          color="amber"
        />
        <StatCard
          label="Recovered Items"
          value={recoveredCount}
          subtext="Successfully resolved handovers"
          icon={ShieldCheck}
          color="purple"
        />
      </div>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: My Recent Reports (8 cols) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              My Active Reports ({reports.length})
            </h2>
            <Link
              to="/activity"
              className="text-xs font-semibold text-vit-blue hover:underline flex items-center"
            >
              <span>Manage all in My Activity</span>
              <ArrowRight className="w-3.5 h-3.5 ml-1" />
            </Link>
          </div>

          {reports.length === 0 ? (
            <div className="card p-8 bg-white text-center text-slate-500 text-xs">
              <Inbox className="w-10 h-10 stroke-[1.2] text-slate-400 mx-auto mb-2" />
              <p className="font-semibold text-slate-700">No reports logged yet</p>
              <p className="text-[11px] text-slate-400 mt-0.5 mb-4">
                Have you misplaced or found something on campus? Log it to help recovery.
              </p>
              <div className="flex justify-center space-x-2">
                <Link to="/report-lost" className="btn-primary text-xs !py-1.5">
                  Report Lost
                </Link>
                <Link to="/report-found" className="btn-secondary text-xs !py-1.5">
                  Report Found
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {reports.slice(0, 4).map((item) => (
                <ItemCard key={item.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Claims & Handover Status (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="card p-5 bg-white border border-slate-200/90 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-sm font-bold text-slate-900">My Contact Claims</h3>
              <Link to="/activity?tab=claims" className="text-[11px] text-vit-blue font-semibold hover:underline">
                View All
              </Link>
            </div>

            {claims.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-6">
                You haven't submitted any ownership claims yet.
              </p>
            ) : (
              <div className="space-y-3">
                {claims.slice(0, 4).map((claim) => (
                  <div key={claim.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200/80 text-xs space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 line-clamp-1">
                        {claim.item_title}
                      </span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        claim.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                        claim.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                        'bg-amber-100 text-amber-800'
                      }`}>
                        {claim.status}
                      </span>
                    </div>

                    {claim.status === 'APPROVED' && claim.verified_reporter_email && (
                      <div className="pt-1.5 border-t border-slate-200">
                        <span className="text-[10px] text-slate-500 block">Verified Finder Contact:</span>
                        <a 
                          href={`mailto:${claim.verified_reporter_email}`}
                          className="font-mono text-[11px] text-vit-blue font-bold hover:underline"
                        >
                          {claim.verified_reporter_email}
                        </a>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Institutional Guidelines */}
          <div className="card p-5 bg-blue-50/60 border border-blue-200/80 space-y-2 text-xs text-blue-950">
            <div className="flex items-center space-x-2 font-bold text-blue-900">
              <ShieldCheck className="w-4 h-4 text-vit-blue" />
              <span>Campus Handover Protocol</span>
            </div>
            <p className="text-[11px] text-blue-800 leading-relaxed">
              When meeting on campus for item collection, always meet in well-lit public areas such as the SJT Ground Floor lobby, Foodys, or the Central Security Office.
            </p>
          </div>

        </div>

      </div>

    </div>
  );
}
