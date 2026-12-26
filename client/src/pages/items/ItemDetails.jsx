import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  MapPin, 
  Calendar, 
  Clock, 
  ShieldCheck, 
  Lock, 
  Mail, 
  Send, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles, 
  ChevronLeft,
  Building,
  User,
  Package,
  MessageSquare
} from 'lucide-react';
import { itemService } from '../../services/itemService';
import { claimService } from '../../services/claimService';
import { useAuth } from '../../context/AuthContext';
import StatusBadge from '../../components/common/StatusBadge';
import MatchBadge from '../../components/items/MatchBadge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Contact Claim Modal State
  const [showClaimModal, setShowClaimModal] = useState(false);
  const [verificationMessage, setVerificationMessage] = useState('');
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState('');
  const [claimSuccess, setClaimSuccess] = useState('');

  // Recovery Action State
  const [recoverLoading, setRecoverLoading] = useState(false);

  useEffect(() => {
    async function loadItem() {
      setLoading(true);
      setError('');
      try {
        const res = await itemService.getItemById(id);
        if (res.success) {
          setItem(res.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load item details.');
      } finally {
        setLoading(false);
      }
    }
    loadItem();
  }, [id]);

  const handleSubmitClaim = async (e) => {
    e.preventDefault();
    setClaimError('');

    if (!verificationMessage || verificationMessage.trim().length < 15) {
      setClaimError('Please provide detailed ownership proof (at least 15 characters).');
      return;
    }

    setClaimLoading(true);
    try {
      const res = await claimService.submitContactClaim(item.id, verificationMessage);
      if (res.success) {
        setClaimSuccess(res.message);
        setItem(prev => ({
          ...prev,
          user_claim_status: 'PENDING',
          status: prev.status === 'ACTIVE' ? 'CLAIM_REQUESTED' : prev.status
        }));
        setTimeout(() => {
          setShowClaimModal(false);
          setClaimSuccess('');
          setVerificationMessage('');
        }, 2000);
      }
    } catch (err) {
      setClaimError(err.response?.data?.message || 'Failed to submit contact claim.');
    } finally {
      setClaimLoading(false);
    }
  };

  const handleMarkRecovered = async () => {
    if (!window.confirm('Are you sure you want to mark this item as recovered? This will finalize the record.')) {
      return;
    }

    setRecoverLoading(true);
    try {
      const res = await claimService.markRecovered(item.id, 'Marked recovered by authorized user');
      if (res.success) {
        setItem(prev => ({ ...prev, status: 'RECOVERED' }));
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update recovery state');
    } finally {
      setRecoverLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner size="lg" text="Retrieving verified item details..." />;
  }

  if (error || !item) {
    return (
      <div className="max-w-2xl mx-auto my-16 p-8 bg-white rounded-2xl border border-slate-200 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h2 className="text-xl font-bold text-slate-800">Record Unavailable</h2>
        <p className="text-xs text-slate-500 mt-1 mb-6">{error || 'This item could not be found.'}</p>
        <Link to="/search" className="btn-secondary">
          Back to Search
        </Link>
      </div>
    );
  }

  const isOwner = item.is_owner;
  const isFound = item.item_type === 'FOUND';
  const hasApprovedClaim = item.user_claim_status === 'APPROVED';
  const isPendingClaim = item.user_claim_status === 'PENDING';
  const isAuthorizedStaff = user && ['ADMIN', 'SECURITY_STAFF'].includes(user.role);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="inline-flex items-center text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
      >
        <ChevronLeft className="w-4 h-4 mr-1" />
        Back to Items
      </button>

      {/* Main Details Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Image & Media (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card overflow-hidden bg-slate-900 aspect-square rounded-2xl relative flex items-center justify-center">
            {item.images && item.images.length > 0 ? (
              <img
                src={item.images[0].image_url}
                alt={item.title}
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="%2394a3b8" stroke-width="1.5"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
                }}
              />
            ) : (
              <div className="text-center text-slate-400 p-8">
                <Package className="w-16 h-16 stroke-[1.2] mx-auto text-slate-500 mb-2" />
                <p className="text-xs font-medium">No Image Uploaded</p>
                <p className="text-[10px] text-slate-500 mt-1">Described verbally by reporter</p>
              </div>
            )}

            {/* Badges on Top Left */}
            <div className="absolute top-4 left-4 flex flex-wrap gap-2">
              <StatusBadge type={item.item_type} />
              <StatusBadge status={item.status} />
            </div>
          </div>

          {/* Physical Custody Indicator */}
          {item.storage_custody === 'SECURITY_OFFICE' && (
            <div className="p-4 bg-blue-50/80 rounded-xl border border-blue-200 flex items-start space-x-3">
              <ShieldCheck className="w-5 h-5 text-vit-blue shrink-0 mt-0.5" />
              <div>
                <h4 className="text-xs font-bold text-blue-900">Held in Campus Security Custody</h4>
                <p className="text-[11px] text-blue-700 mt-0.5">
                  Physical Storage: <span className="font-semibold">{item.custody_details || 'Shared after your claim is approved'}</span>
                </p>
                <p className="text-[10px] text-blue-600 mt-1">
                  Visit Main Gate Security Office with your VIT ID to claim following online verification.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Item Information & Contact Workflow (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-vit-blue uppercase tracking-wider mb-1">
              <span>{item.category_name}</span>
              <span>&bull;</span>
              <span>Ref #{item.id}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              {item.title}
            </h1>
          </div>

          {/* Metadata Badges Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 bg-slate-50/80 rounded-xl border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Campus Building</span>
              <span className="font-semibold text-slate-800 flex items-center mt-0.5 truncate" title={item.location_name}>
                <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
                {item.location_name}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Date Event</span>
              <span className="font-semibold text-slate-800 flex items-center mt-0.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
                {new Date(item.event_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
              </span>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-semibold">Reported By</span>
              <span className="font-semibold text-slate-800 flex items-center mt-0.5">
                <User className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
                {item.reporter_role} ({item.reporter_dept || 'Campus'})
              </span>
            </div>
          </div>

          {/* Specific Location Note */}
          {item.specific_location && (
            <div className="text-xs text-slate-700 bg-white p-3 rounded-lg border border-slate-200">
              <span className="font-semibold text-slate-900">Exact Spot: </span>
              {item.specific_location}
            </div>
          )}

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Description
            </h3>
            <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-line bg-white p-4 rounded-xl border border-slate-200/80">
              {item.description}
            </p>
          </div>

          {/* PRIVACY SHIELD & CONTACT CLAIM ACTION BOX */}
          <div className="card p-6 bg-slate-900 text-white rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Lock className="w-4 h-4 text-emerald-400" />
                <h3 className="text-sm font-bold text-white">Campus Privacy Shield</h3>
              </div>
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                Authorized Access Only
              </span>
            </div>

            {/* Case A: User has APPROVED contact request -> REVEAL INSTITUTIONAL EMAIL */}
            {item.contact_unlocked && item.reporter_email ? (
              <div className="p-4 bg-emerald-950/60 rounded-xl border border-emerald-800 space-y-2">
                <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Claim Approved! Contact Unlocked</span>
                </div>
                <p className="text-xs text-slate-300">
                  You have been authorized to communicate regarding this item. Please email through your VIT institutional address:
                </p>
                <div className="flex items-center justify-between bg-black/40 p-2.5 rounded-lg border border-emerald-900/60">
                  <span className="font-mono text-xs text-emerald-300 font-bold select-all">
                    {item.reporter_email}
                  </span>
                  <a
                    href={`mailto:${item.reporter_email}?subject=VIT%20Lost%20and%20Found%20-%20Item%20%23${item.id}%20(${encodeURIComponent(item.title)})`}
                    className="btn-accent text-xs !py-1 !px-2.5"
                  >
                    Send Email
                  </a>
                </div>
              </div>
            ) : isPendingClaim ? (
              /* Case B: Pending verification */
              <div className="p-4 bg-amber-950/50 rounded-xl border border-amber-800/80 space-y-1">
                <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold">
                  <Clock className="w-4 h-4" />
                  <span>Ownership Claim Pending Review</span>
                </div>
                <p className="text-xs text-slate-300">
                  Your verification proof has been dispatched to the reporter. You will receive an email &amp; portal notification once reviewed.
                </p>
              </div>
            ) : isOwner ? (
              /* Case C: User is the reporter of this item */
              <div className="space-y-3">
                <p className="text-xs text-slate-300">
                  You reported this item. Manage incoming verification claims in your Activity dashboard.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link to="/activity?tab=claims" className="btn-secondary text-xs">
                    View Received Claims
                  </Link>
                  {item.status !== 'RECOVERED' && (
                    <button
                      onClick={handleMarkRecovered}
                      disabled={recoverLoading}
                      className="btn-primary text-xs !bg-emerald-600 hover:!bg-emerald-700"
                    >
                      {recoverLoading ? 'Updating...' : 'Mark as Recovered'}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              /* Case D: General student/faculty viewing the item -> Request Contact */
              <div className="space-y-3">
                <p className="text-xs text-slate-300 leading-relaxed">
                  Personal phone numbers and private emails are hidden. If you believe this is your belonging (or you found it), 
                  click below to submit confidential proof of ownership.
                </p>

                {isAuthenticated ? (
                  item.status === 'RECOVERED' ? (
                    <div className="p-2.5 bg-slate-800 rounded-lg text-xs text-slate-400 text-center font-medium">
                      This item has already been marked as recovered.
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowClaimModal(true)}
                      className="btn-primary w-full text-xs py-2.5 !bg-blue-600 hover:!bg-blue-700"
                    >
                      <MessageSquare className="w-4 h-4 mr-2" />
                      Request Contact &amp; Submit Proof of Ownership
                    </button>
                  )
                ) : (
                  <div className="p-3 bg-slate-800 rounded-lg flex items-center justify-between text-xs">
                    <span className="text-slate-300">Please sign in to submit a claim</span>
                    <Link to="/login" className="btn-primary text-xs !py-1 !px-3">
                      Sign In
                    </Link>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Admin / Security Staff Override Controls */}
          {isAuthorizedStaff && !isOwner && item.status !== 'RECOVERED' && (
            <div className="p-4 bg-slate-100 rounded-xl border border-slate-300 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">
                Staff Action ({user.role}):
              </span>
              <button
                onClick={handleMarkRecovered}
                disabled={recoverLoading}
                className="btn-secondary text-xs !py-1.5"
              >
                Mark Item Recovered
              </button>
            </div>
          )}

        </div>
      </div>

      {/* 5. Potential Algorithmic Matches Section */}
      {item.potential_matches && item.potential_matches.length > 0 && (
        <section className="pt-8 border-t border-slate-200 space-y-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="w-5 h-5 text-vit-blue animate-pulse" />
            <h2 className="text-lg font-bold text-slate-900">
              Possible Campus Matches Detected
            </h2>
            <span className="text-xs text-slate-500 font-normal">
              (Calculated using category, keyword token similarity, campus location, and date proximity)
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {item.potential_matches.map((m) => (
              <div key={m.id} className="card p-4 bg-white border border-slate-200/90 flex flex-col justify-between space-y-3">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <MatchBadge score={m.matchScore} reasons={m.matchReasons} />
                    <span className="text-[10px] font-bold uppercase text-slate-400">
                      {m.item_type}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm line-clamp-1">{m.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2">{m.description}</p>
                  <div className="text-[11px] text-slate-400 flex items-center space-x-1">
                    <MapPin className="w-3 h-3" />
                    <span className="truncate">{m.location_name}</span>
                  </div>
                </div>

                <Link
                  to={`/items/${m.id}`}
                  className="btn-secondary w-full text-xs text-center !py-1.5"
                >
                  View Match Details
                </Link>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Request Contact / Proof Modal */}
      <Modal
        isOpen={showClaimModal}
        onClose={() => setShowClaimModal(false)}
        title="Submit Proof of Ownership"
      >
        <div className="space-y-4">
          <div className="p-3 bg-blue-50/70 rounded-lg border border-blue-200 text-xs text-blue-900 space-y-1">
            <p className="font-bold">Privacy-Preserving Contact Verification</p>
            <p className="text-[11px] text-blue-700 leading-relaxed">
              Describe identifying characteristics known only to the genuine owner (e.g. serial number, lock screen wallpaper, distinct stickers, scratches, wallet contents).
            </p>
          </div>

          {claimError && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{claimError}</span>
            </div>
          )}

          {claimSuccess && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{claimSuccess}</span>
            </div>
          )}

          <form onSubmit={handleSubmitClaim} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Your Verification Proof / Message <span className="text-rose-500">*</span>
              </label>
              <textarea
                required
                rows="4"
                placeholder="e.g. The laptop has my GitHub sticker on the right corner, lockscreen has an astronomy photo, serial number ends in 98X1..."
                value={verificationMessage}
                onChange={(e) => setVerificationMessage(e.target.value)}
                className="input-field"
              />
            </div>

            <div className="flex space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowClaimModal(false)}
                className="btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={claimLoading}
                className="btn-primary flex-1"
              >
                {claimLoading ? 'Dispatching...' : 'Send Proof to Finder'}
              </button>
            </div>
          </form>
        </div>
      </Modal>

    </div>
  );
}
