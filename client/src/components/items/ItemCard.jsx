import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Calendar, ShieldCheck, ArrowRight, Package } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function ItemCard({ item }) {
  const isFound = item.item_type === 'FOUND';
  const hasCustody = item.storage_custody === 'SECURITY_OFFICE';

  return (
    <div className="card group flex flex-col h-full bg-white border border-slate-200/90 hover:border-slate-300 transition-all">
      {/* Card Image Banner */}
      <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
        {item.image_url ? (
          <img
            src={item.image_url}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 24 24" fill="none" stroke="%2394a3b8" stroke-width="1.5"><rect width="18" height="18" x="3" y="3" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>';
            }}
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 bg-slate-50">
            <Package className="w-12 h-12 stroke-[1.5]" />
            <span className="text-[11px] font-medium text-slate-400 mt-1">No Image Attached</span>
          </div>
        )}

        {/* Badges on Image */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          <StatusBadge type={item.item_type} />
          <StatusBadge status={item.status} />
        </div>

        {hasCustody && (
          <div className="absolute bottom-2.5 right-2.5 bg-slate-900/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur flex items-center space-x-1 shadow-sm">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            <span>Security Custody</span>
          </div>
        )}
      </div>

      {/* Body Content */}
      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-semibold text-vit-blue uppercase tracking-wider text-[10px]">
              {item.category_name}
            </span>
            <span className="flex items-center text-slate-400">
              <Calendar className="w-3 h-3 mr-1" />
              {new Date(item.event_date).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>

          <h3 className="font-bold text-slate-900 text-sm sm:text-base line-clamp-1 group-hover:text-vit-blue transition-colors">
            {item.title}
          </h3>

          <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
            {item.description}
          </p>
        </div>

        {/* Location & Action */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
          <div className="flex items-center text-xs text-slate-600 max-w-[65%] truncate">
            <MapPin className="w-3.5 h-3.5 text-slate-400 mr-1 shrink-0" />
            <span className="truncate" title={item.location_name}>
              {item.location_name}
            </span>
          </div>

          <Link
            to={`/items/${item.id}`}
            className="inline-flex items-center text-xs font-semibold text-vit-navy hover:text-blue-700 transition-colors"
          >
            <span>Details</span>
            <ArrowRight className="w-3.5 h-3.5 ml-1 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
}
