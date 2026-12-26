import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  MapPin, 
  Calendar, 
  Clock, 
  Upload, 
  AlertCircle, 
  ShieldCheck, 
  Building2,
  X
} from 'lucide-react';
import { metaService } from '../../services/metaService';
import { itemService } from '../../services/itemService';
import LoadingSpinner from '../../components/common/LoadingSpinner';

export default function ReportFound() {
  const navigate = useNavigate();

  const [categories, setCategories] = useState([]);
  const [locations, setLocations] = useState([]);
  const [metaLoading, setMetaLoading] = useState(true);

  const [formData, setFormData] = useState({
    title: '',
    category_id: '',
    location_id: '',
    specific_location: '',
    description: '',
    event_date: new Date().toISOString().split('T')[0],
    event_time: '12:00 PM',
    storage_custody: 'SAFELY_WITH_ME',
    custody_details: '',
    identifying_notes: ''
  });

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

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
        console.error('Failed to load metadata:', err);
      } finally {
        setMetaLoading(false);
      }
    }
    loadMeta();
  }, []);

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('Image file size must be less than 5MB.');
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError('');
    }
  };

  const removeImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.title || formData.title.trim().length < 3) {
      setError('Item title must be at least 3 characters.');
      return;
    }
    if (!formData.category_id) {
      setError('Please select a category.');
      return;
    }
    if (!formData.location_id) {
      setError('Please select a campus location.');
      return;
    }
    if (!formData.description || formData.description.trim().length < 10) {
      setError('Description must be at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const data = new FormData();
      data.append('title', formData.title.trim());
      data.append('item_type', 'FOUND');
      data.append('category_id', formData.category_id);
      data.append('location_id', formData.location_id);
      data.append('specific_location', formData.specific_location.trim());
      data.append('description', formData.description.trim());
      data.append('event_date', formData.event_date);
      data.append('event_time', formData.event_time);
      data.append('storage_custody', formData.storage_custody);
      data.append('custody_details', formData.custody_details.trim());
      data.append('identifying_notes', formData.identifying_notes.trim());
      if (imageFile) {
        data.append('image', imageFile);
      }

      const res = await itemService.createItem(data);
      if (res.success) {
        setSuccessMessage('Thank you! Your found item report is recorded in the campus system.');
        setTimeout(() => {
          navigate(`/items/${res.data.id}`);
        }, 1500);
      }
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Failed to submit report.');
      setSubmitting(false);
    }
  };

  if (metaLoading) {
    return <LoadingSpinner text="Loading campus form options..." />;
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      
      {/* Page Header */}
      <div className="mb-8 text-center sm:text-left">
        <div className="inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 mb-2">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          <span>Found Belonging Hand-In</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
          Report a Found Item
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Help a fellow VITian recover their belonging. Specify where you found it and its current custody.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {successMessage && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-start space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="card bg-white p-6 sm:p-8 space-y-6">
        
        {/* Title */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Found Item Name <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            name="title"
            required
            placeholder="e.g. Dell 130W USB-C Charger with white tape"
            value={formData.title}
            onChange={handleChange}
            className="input-field"
          />
        </div>

        {/* Category & Location */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Category <span className="text-rose-500">*</span>
            </label>
            <select
              name="category_id"
              required
              value={formData.category_id}
              onChange={handleChange}
              className="input-field bg-white"
            >
              <option value="">-- Select Category --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Campus Location Found <span className="text-rose-500">*</span>
            </label>
            <select
              name="location_id"
              required
              value={formData.location_id}
              onChange={handleChange}
              className="input-field bg-white"
            >
              <option value="">-- Select Campus Location --</option>
              {locations.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.name} ({l.campus_zone})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Specific Spot */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Exact Location / Room Found
          </label>
          <div className="relative">
            <input
              type="text"
              name="specific_location"
              placeholder="e.g. Plugged into wall outlet near SJT Lab 412"
              value={formData.specific_location}
              onChange={handleChange}
              className="input-field pl-10"
            />
            <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          </div>
        </div>

        {/* Date & Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Date Found <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <input
                type="date"
                name="event_date"
                required
                max={new Date().toISOString().split('T')[0]}
                value={formData.event_date}
                onChange={handleChange}
                className="input-field pl-10"
              />
              <Calendar className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Approximate Time Found
            </label>
            <div className="relative">
              <input
                type="text"
                name="event_time"
                placeholder="e.g. 04:15 PM"
                value={formData.event_time}
                onChange={handleChange}
                className="input-field pl-10"
              />
              <Clock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            </div>
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Item Description <span className="text-rose-500">*</span>
          </label>
          <textarea
            name="description"
            rows="3"
            required
            placeholder="Describe the condition and notable features (keep some secret to verify real owner)..."
            value={formData.description}
            onChange={handleChange}
            className="input-field"
          />
        </div>

        {/* Custody / Storage Options */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
          <div className="flex items-center space-x-2 text-xs font-semibold text-slate-800">
            <ShieldCheck className="w-4 h-4 text-vit-blue" />
            <span>Current Storage &amp; Physical Custody</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { id: 'SAFELY_WITH_ME', label: 'Safely With Me', desc: 'In my hostel room / bag' },
              { id: 'SECURITY_OFFICE', label: 'Campus Security', desc: 'Handed to Main Gate desk' },
              { id: 'DEPARTMENT_OFFICE', label: 'Dept Office', desc: 'With lab tech or staff' }
            ].map((option) => (
              <label
                key={option.id}
                className={`p-3 rounded-lg border cursor-pointer text-left transition-all ${
                  formData.storage_custody === option.id
                    ? 'bg-white border-vit-navy ring-1 ring-vit-navy shadow-sm'
                    : 'bg-white/60 border-slate-200 hover:bg-white'
                }`}
              >
                <input
                  type="radio"
                  name="storage_custody"
                  value={option.id}
                  checked={formData.storage_custody === option.id}
                  onChange={handleChange}
                  className="sr-only"
                />
                <span className="block text-xs font-bold text-slate-800">{option.label}</span>
                <span className="block text-[11px] text-slate-500 mt-0.5">{option.desc}</span>
              </label>
            ))}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Custody Remarks / Locker Reference
            </label>
            <input
              type="text"
              name="custody_details"
              placeholder="e.g. Men's Hostel Block D Room 402, or Security Desk Safe #2"
              value={formData.custody_details}
              onChange={handleChange}
              className="input-field bg-white"
            />
          </div>
        </div>

        {/* Image Upload */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Photo of Found Item
          </label>
          
          {imagePreview ? (
            <div className="relative w-40 h-32 rounded-xl border border-slate-200 overflow-hidden bg-slate-100 group">
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={removeImage}
                className="absolute top-1.5 right-1.5 p-1 bg-slate-900/80 text-white rounded-full hover:bg-rose-600 transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <label className="border-2 border-dashed border-slate-300 hover:border-vit-blue rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer bg-slate-50/50 hover:bg-blue-50/20 transition-all">
              <Upload className="w-8 h-8 text-slate-400 mb-2" />
              <span className="text-xs font-medium text-slate-700">Click to upload photo of found item</span>
              <span className="text-[10px] text-slate-400 mt-0.5">PNG, JPG, or WEBP up to 5MB</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
          )}
        </div>

        {/* Submit */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-3 !bg-emerald-600 hover:!bg-emerald-700"
          >
            {submitting ? 'Submitting Found Report...' : 'Publish Found Item Record'}
          </button>
        </div>

      </form>

    </div>
  );
}
