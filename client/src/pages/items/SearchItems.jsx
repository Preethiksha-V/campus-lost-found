import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { 
  Search, 
  Filter, 
  RotateCcw, 
  MapPin, 
  Calendar, 
  Tag, 
  ChevronLeft, 
  ChevronRight,
  PackageOpen
} from 'lucide-react';
import { itemService } from '../../services/itemService';
import { metaService } from '../../services/metaService';
import ItemCard from '../../components/items/ItemCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

export default function SearchItems() {
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter States initialized from URL params if present
  const [keyword, setKeyword] = useState(searchParams.get('keyword') || '');
  const [type, setType] = useState(searchParams.get('type') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [location, setLocation] = useState(searchParams.get('location') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [page, setPage] = useState(parseInt(searchParams.get('page'), 10) || 1);

  // Metadata dropdown options
  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);

  // Data & Loading
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 1, limit: 12 });
  const [loading, setLoading] = useState(true);

  // Load Categories and Locations
  useEffect(() => {
    async function loadMeta() {
      try {
        const [catRes, locRes] = await Promise.all([
          metaService.getCategories(),
          metaService.getLocations()
        ]);
        if (catRes.success) setCategories(catRes.data);
        if (locRes.success) setLocations(locRes.data);
      } catch (err) {
        console.error('Failed to load filter options:', err);
      }
    }
    loadMeta();
  }, []);

  // Fetch Items from REST API
  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        limit: 12,
        ...(type ? { type } : {}),
        ...(category ? { category_id: category } : {}),
        ...(location ? { location_id: location } : {}),
        ...(status ? { status } : {}),
        ...(keyword.trim() ? { keyword: keyword.trim() } : {})
      };

      const res = await itemService.searchItems(params);
      if (res.success) {
        setItems(res.data);
        setPagination(res.pagination);
      }
    } catch (err) {
      console.error('Search error:', err);
    } finally {
      setLoading(false);
    }
  }, [type, category, location, status, keyword, page]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  // Handle Search Submission
  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    fetchItems();
  };

  // Clear all filters
  const handleClearFilters = () => {
    setKeyword('');
    setType('');
    setCategory('');
    setLocation('');
    setStatus('');
    setPage(1);
    setSearchParams({});
  };

  const hasActiveFilters = Boolean(keyword || type || category || location || status);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Search Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Campus Lost &amp; Found Search
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Browse active reports across VIT towers, labs, food courts, and hostel zones.
        </p>
      </div>

      {/* Filter & Search Bar Controls */}
      <div className="card bg-white p-4 sm:p-6 border border-slate-200/90 shadow-sm space-y-4">
        
        {/* Top: Keyword Search + Type Tabs */}
        <div className="flex flex-col lg:flex-row gap-3">
          
          {/* Search Input */}
          <form onSubmit={handleSearchSubmit} className="flex-1 relative">
            <input
              type="text"
              placeholder="Search by keywords, title, model, or room number..."
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              className="input-field pl-10 pr-24 py-2.5 text-sm"
            />
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
            <button
              type="submit"
              className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-vit-navy hover:bg-slate-800 text-white text-xs font-semibold rounded-md transition-colors"
            >
              Search
            </button>
          </form>

          {/* Lost / Found Segment Control */}
          <div className="flex bg-slate-100 p-1 rounded-lg shrink-0 text-xs font-medium">
            <button
              type="button"
              onClick={() => { setType(''); setPage(1); }}
              className={`px-4 py-2 rounded-md transition-all ${
                type === '' ? 'bg-white text-slate-900 font-bold shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All Items
            </button>
            <button
              type="button"
              onClick={() => { setType('LOST'); setPage(1); }}
              className={`px-4 py-2 rounded-md transition-all flex items-center space-x-1.5 ${
                type === 'LOST' ? 'bg-rose-600 text-white font-bold shadow-sm' : 'text-rose-700 hover:text-rose-900'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span>Lost Only</span>
            </button>
            <button
              type="button"
              onClick={() => { setType('FOUND'); setPage(1); }}
              className={`px-4 py-2 rounded-md transition-all flex items-center space-x-1.5 ${
                type === 'FOUND' ? 'bg-emerald-600 text-white font-bold shadow-sm' : 'text-emerald-700 hover:text-emerald-900'
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
              <span>Found Only</span>
            </button>
          </div>
        </div>

        {/* Bottom: Filter Dropdowns */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-4 gap-3 pt-2 border-t border-slate-100">
          
          {/* Category Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setPage(1); }}
              className="input-field !py-2 text-xs bg-white"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Campus Location Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Campus Location
            </label>
            <select
              value={location}
              onChange={(e) => { setLocation(e.target.value); setPage(1); }}
              className="input-field !py-2 text-xs bg-white"
            >
              <option value="">All Locations</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>{l.name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-[11px] font-semibold text-slate-500 mb-1">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => { setStatus(e.target.value); setPage(1); }}
              className="input-field !py-2 text-xs bg-white"
            >
              <option value="">Active &amp; In Progress</option>
              <option value="ACTIVE">Active Reports</option>
              <option value="CLAIM_REQUESTED">Claim Requested</option>
              <option value="CLAIM_APPROVED">Claim Approved</option>
              <option value="RECOVERED">Recovered</option>
            </select>
          </div>

          {/* Reset Filters */}
          <div className="flex items-end">
            <button
              type="button"
              onClick={handleClearFilters}
              disabled={!hasActiveFilters}
              className="btn-secondary w-full !py-2 text-xs flex items-center justify-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          </div>

        </div>

      </div>

      {/* Result Count and Active Filters Bar */}
      <div className="flex items-center justify-between text-xs text-slate-500">
        <div>
          Showing <span className="font-bold text-slate-900">{pagination.total}</span> items on campus
        </div>
        {hasActiveFilters && (
          <span className="text-[11px] text-vit-blue font-medium">
            Filters Active
          </span>
        )}
      </div>

      {/* Item Cards Grid */}
      {loading ? (
        <LoadingSpinner size="lg" text="Searching items..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title="No Matching Items Found"
          description="Try broadening your search keywords, switching categories, or resetting the filters."
          action={
            <button onClick={handleClearFilters} className="btn-secondary text-xs">
              Clear All Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {items.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}

      {/* Pagination Controls */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-center space-x-2 pt-6">
          <button
            onClick={() => setPage(prev => Math.max(1, prev - 1))}
            disabled={page <= 1}
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none text-slate-600"
            aria-label="Previous page"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-semibold text-slate-700 px-3 py-1 bg-white border border-slate-200 rounded-lg">
            Page {page} of {pagination.totalPages}
          </span>
          <button
            onClick={() => setPage(prev => Math.min(pagination.totalPages, prev + 1))}
            disabled={page >= pagination.totalPages}
            className="p-2 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-40 disabled:pointer-events-none text-slate-600"
            aria-label="Next page"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

    </div>
  );
}
