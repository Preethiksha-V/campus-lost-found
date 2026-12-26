import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Shield, 
  Search, 
  FileText, 
  CheckCircle2, 
  Lock, 
  ArrowRight, 
  Users, 
  Clock, 
  Sparkles,
  Building,
  KeyRound,
  Inbox
} from 'lucide-react';
import { metaService } from '../services/metaService';
import ItemCard from '../components/items/ItemCard';
import LoadingSpinner from '../components/common/LoadingSpinner';

export default function Home() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadStats() {
      try {
        const res = await metaService.getPublicStats();
        if (res.success) {
          setData(res.data);
        }
      } catch (err) {
        console.error('Failed to load stats:', err);
      } finally {
        setLoading(false);
      }
    }
    loadStats();
  }, []);

  const stats = data?.stats || {
    total_items: 0,
    recovered_count: 0,
    active_count: 0,
    recovery_rate: '0%'
  };

  return (
    <div className="space-y-16 pb-16">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-vit-navy to-slate-900 text-white py-16 sm:py-24 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(#1e40af_1px,transparent_1px)] [background-size:24px_24px] opacity-20 pointer-events-none" />
        
        <div className="max-w-4xl mx-auto text-center relative z-10 space-y-6">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-slate-800/90 text-amber-400 text-xs font-semibold border border-slate-700 shadow-sm backdrop-blur">
            <Shield className="w-3.5 h-3.5" />
            <span>Student project, not an official VIT service</span>
          </div>

          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
            Campus Lost &amp; Found Portal
          </h1>
          
          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            VIT Campus Recovery &amp; Privacy Portal. Report, match, and claim your belongings securely without publicly exposing personal contact information.
          </p>

          {/* Primary Action Buttons */}
          <div className="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to="/report-lost"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 shadow-lg shadow-rose-900/20 transition-all hover:scale-[1.02]"
            >
              <span className="w-2 h-2 rounded-full bg-white mr-2 animate-pulse" />
              Report Lost Item
            </Link>

            <Link
              to="/report-found"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl text-sm font-semibold text-white bg-emerald-600 hover:bg-emerald-700 shadow-lg shadow-emerald-900/20 transition-all hover:scale-[1.02]"
            >
              <span className="w-2 h-2 rounded-full bg-white mr-2" />
              Report Found Item
            </Link>

            <Link
              to="/search"
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 rounded-xl text-sm font-semibold text-slate-200 bg-slate-800/80 hover:bg-slate-700 border border-slate-600 transition-all"
            >
              <Search className="w-4 h-4 mr-2 text-slate-400" />
              Search Items
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Live Campus Recovery Statistics */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10 relative z-20">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-vit-blue flex items-center justify-center shrink-0">
              <FileText className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Total Reports</p>
              <p className="text-2xl font-bold text-slate-900">{stats.total_items}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Recovered</p>
              <p className="text-2xl font-bold text-slate-900">{stats.recovered_count}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Active Inquiries</p>
              <p className="text-2xl font-bold text-slate-900">{stats.active_count}</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center space-x-4">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
              <Sparkles className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase text-slate-400 tracking-wider">Recovery Rate</p>
              <p className="text-2xl font-bold text-slate-900">{stats.recovery_rate}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. The 3-Step Campus Recovery Workflow */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            How The Campus Recovery Workflow Operates
          </h2>
          <p className="text-sm text-slate-500 mt-2">
            A privacy-first 3-step cycle protecting student identities and ensuring verified ownership handovers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Step 1 */}
          <div className="card p-6 bg-white border border-slate-200 relative flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-lg">
                1
              </div>
              <h3 className="text-lg font-bold text-slate-900">Report Safely</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Submit details regarding lost or found items with campus locations (e.g. SJT, TT, Foodys). 
                Your institutional email and phone are never made public.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-400 flex items-center">
              <Lock className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
              <span>Zero public contact exposure</span>
            </div>
          </div>

          {/* Step 2 */}
          <div className="card p-6 bg-white border border-slate-200 relative flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold text-lg">
                2
              </div>
              <h3 className="text-lg font-bold text-slate-900">Search &amp; Match</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Browse reports with real-time filters. Our algorithmic matching engine computes similarity 
                scores between lost and found items across category, keywords, location, and dates.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-400 flex items-center">
              <Sparkles className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
              <span>Automated match confidence scoring</span>
            </div>
          </div>

          {/* Step 3 */}
          <div className="card p-6 bg-white border border-slate-200 relative flex flex-col justify-between">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-lg">
                3
              </div>
              <h3 className="text-lg font-bold text-slate-900">Verify &amp; Recover</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Claimants provide unique proof of ownership (serial number, lockscreen wallpaper). 
                Once approved, VIT emails are shared to coordinate safe campus handover.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-400 flex items-center">
              <CheckCircle2 className="w-3.5 h-3.5 mr-1.5 text-emerald-600" />
              <span>Campus Security handover tracking</span>
            </div>
          </div>

        </div>
      </section>

      {/* 4. Recent Campus Reports */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Recent Campus Reports</h2>
            <p className="text-xs text-slate-500 mt-1">Latest items reported across VIT academic towers and hostels.</p>
          </div>
          <Link
            to="/search"
            className="text-xs font-semibold text-vit-blue hover:text-blue-800 flex items-center space-x-1"
          >
            <span>View all items</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <LoadingSpinner text="Loading recent campus reports..." />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {data?.recentItems?.length > 0 ? (
              data.recentItems.map((item) => (
                <ItemCard key={item.id} item={item} />
              ))
            ) : (
              <div className="col-span-4 text-center py-12 text-slate-400 text-sm">
                No recent items reported yet.
              </div>
            )}
          </div>
        )}
      </section>

      {/* 5. Institutional Privacy Shield Highlight */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-slate-900 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden border border-slate-800">
          <div className="max-w-3xl space-y-6 relative z-10">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-emerald-950/80 text-emerald-400 text-xs font-semibold border border-emerald-800">
              <Lock className="w-3.5 h-3.5" />
              <span>Why We Never Publicly Expose Contact Numbers</span>
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
              Privacy-First Recovery. No Spam. No Impersonation.
            </h2>

            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Traditional lost-and-found boards post student cell numbers openly on social media or WhatsApp groups, 
              attracting scams, fake claims, and privacy violations. The VIT Lost &amp; Found Portal keeps personal data 
              sealed. Proof of ownership is evaluated before any institutional communication channel is unlocked.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="flex items-start space-x-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Strict VIT email verification (@vitstudent.ac.in &amp; @vit.ac.in only)</span>
              </div>
              <div className="flex items-start space-x-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Encrypted ownership proof messages visible only to authorized reporters</span>
              </div>
              <div className="flex items-start space-x-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Physical custody logs managed by Campus Security Officers</span>
              </div>
              <div className="flex items-start space-x-3 text-xs text-slate-300">
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span>Automated audit trail logging all claim approvals and rejections</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Call To Action Footer Banner */}
      <section className="max-w-4xl mx-auto px-4 text-center space-y-4">
        <h3 className="text-xl sm:text-2xl font-bold text-slate-900">
          Misplaced something on campus today?
        </h3>
        <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
          Sign in with your VIT credentials to search recent reports or log a lost item immediately.
        </p>
        <div className="pt-2 flex justify-center gap-3">
          <Link to="/register" className="btn-primary">
            Register with VIT Email
          </Link>
          <Link to="/login" className="btn-secondary">
            Sign In to Account
          </Link>
        </div>
      </section>

    </div>
  );
}
