"use client";
import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { validation, validateForm } from '@/lib/utils/validation';
import { showWarning } from '@/lib/utils/toastUtils';

interface Option { _id: string; name: string; }
interface Service extends Option {
  categoryId: {
    _id: string;
    name: string;
  };
}

function MultiSelectDropdown({
  label,
  options,
  selected,
  onChange,
  onSelectAll,
  allSelected
}: {
  label: string;
  options: Option[];
  selected: string[];
  onChange: (id: string) => void;
  onSelectAll: () => void;
  allSelected: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    if (open) document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  let summary = 'Select ' + label.toLowerCase();
  if (selected.length === options.length && options.length > 0) summary = 'All selected';
  else if (selected.length > 0) summary = `${selected.length} selected`;

  return (
    <div className="relative" ref={ref}>
      <button type="button" className="w-full border rounded px-3 py-2 text-left bg-white text-gray-900" onClick={() => setOpen(v => !v)}>
        {summary}
        <span className="float-right">▼</span>
      </button>
      {open && (
        <div className="absolute z-10 mt-1 w-full bg-white border rounded shadow p-3 max-h-60 overflow-y-auto">
          <label className="inline-flex items-center mb-2 text-gray-900">
            <input type="checkbox" checked={allSelected} onChange={onSelectAll} />
            <span className="ml-2 text-gray-900">Select All</span>
          </label>
          <div className="grid grid-cols-1 gap-1">
            {options.map(opt => (
              <label key={opt._id} className="inline-flex items-center text-gray-900">
                <input type="checkbox" checked={selected.includes(opt._id)} onChange={() => onChange(opt._id)} />
                <span className="ml-2 text-gray-900">{opt.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function EditOfferPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [name, setName] = useState('');
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [userId, setUserId] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState(0);
  const [validFrom, setValidFrom] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Option[]>([]);
  const [allServices, setAllServices] = useState<Service[]>([]);
  const [users, setUsers] = useState<Option[]>([]);

  // Filter services based on selected categories
  const filteredServices = categoryIds.length > 0
    ? allServices.filter(service => categoryIds.includes(service.categoryId._id))
    : allServices;

  useEffect(() => {
    fetch('/api/admin/categories').then(res => res.json()).then(data => setCategories(data.categories || []));
    fetch('/api/services').then(res => res.json()).then(data => setAllServices(data.services || []));
    fetch('/api/admin/users').then(res => res.json()).then(data => setUsers(data.users || []));
  }, []);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/admin/offers/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setName(data.offer.name);
          setCategoryIds(data.offer.category_ids || []);
          setServiceIds(data.offer.service_ids || []);
          setUserId(data.offer.user_id || '');
          setDiscountType(data.offer.discount_type);
          setDiscountValue(data.offer.discount_value);
          setValidFrom(data.offer.valid_from?.slice(0, 10) || '');
          setValidUntil(data.offer.valid_until?.slice(0, 10) || '');
        } else {
          setError('Offer not found');
        }
      })
      .catch(() => setError('Failed to fetch offer'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCategoryChange = (id: string) => {
    setCategoryIds(prev => {
      const newCategoryIds = prev.includes(id)
        ? prev.filter(cid => cid !== id)
        : [...prev, id];
      // Clear service selections that don't belong to selected categories
      if (newCategoryIds.length > 0) {
        const validServiceIds = allServices
          .filter(service => newCategoryIds.includes(service.categoryId._id))
          .map(service => service._id);
        setServiceIds(prev => prev.filter(id => validServiceIds.includes(id)));
      } else {
        setServiceIds([]);
      }
      return newCategoryIds;
    });
  };

  const handleServiceChange = (id: string) => {
    setServiceIds(prev => prev.includes(id) ? prev.filter(sid => sid !== id) : [...prev, id]);
  };

  const handleSelectAllCategories = () => {
    if (categoryIds.length === categories.length) {
      setCategoryIds([]);
      setServiceIds([]);
    } else {
      setCategoryIds(categories.map(c => c._id));
    }
  };

  const handleSelectAllServices = () => {
    if (serviceIds.length === filteredServices.length) {
      setServiceIds([]);
    } else {
      setServiceIds(filteredServices.map(s => s._id));
    }
  };

  const validateOfferForm = () => {
    const rules = {
      name: [
        validation.isRequired,
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Name should not have leading or trailing spaces'
        }
      ],
      discount_value: [
        validation.isRequired,
        validation.isNumber,
        validation.isPositiveNumber
      ],
      // Add more fields as needed
    };
    const validationErrors = validateForm({ name, discount_value: String(discountValue) }, rules);
    if (validationErrors.length > 0) {
      const errorMsg = validationErrors[0].message;
      setError(errorMsg);
      showWarning(errorMsg);
      return false;
    }
    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    if (!validateOfferForm()) {
      setSaving(false);
      return;
    }
    if (categoryIds.length === 0) {
      const errorMsg = 'Please select at least one category';
      setError(errorMsg);
      showWarning(errorMsg);
      setSaving(false);
      return;
    }
    if (serviceIds.length === 0) {
      const errorMsg = 'Please select at least one service';
      setError(errorMsg);
      showWarning(errorMsg);
      setSaving(false);
      return;
    }
    try {
      const res = await fetch(`/api/admin/offers/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          category_ids: categoryIds,
          service_ids: serviceIds,
          user_id: userId || null,
          discount_type: discountType,
          discount_value: discountValue,
          valid_from: validFrom,
          valid_until: validUntil
        })
      });
      const data = await res.json();
      if (data.success) {
        router.push('/admin/deals/offers');
      } else {
        setError(data.error || 'Failed to update offer');
      }
    } catch {
      setError('Failed to update offer');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="max-w-xl mx-auto py-10 text-gray-500">Loading...</div>;
  if (error) return <div className="max-w-xl mx-auto py-10 text-red-600">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto py-10">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Edit Offer</h1>
        <button
          onClick={() => router.back()}
          className="px-4 py-2 bg-gray-600 text-white font-semibold rounded hover:bg-gray-700"
        >
          Back
        </button>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-800 px-4 py-3 rounded mb-4 font-medium">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow overflow-hidden">
        <div className="p-6 space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-black mb-1">
              Name
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-black"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">Categories</label>
            <MultiSelectDropdown
              label="Categories"
              options={categories}
              selected={categoryIds}
              onChange={handleCategoryChange}
              onSelectAll={handleSelectAllCategories}
              allSelected={categoryIds.length === categories.length && categories.length > 0}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">Services</label>
            <MultiSelectDropdown
              label="Services"
              options={filteredServices}
              selected={serviceIds}
              onChange={handleServiceChange}
              onSelectAll={handleSelectAllServices}
              allSelected={serviceIds.length === filteredServices.length && filteredServices.length > 0}
            />
            {categoryIds.length === 0 && (
              <p className="text-sm text-gray-700 mt-1">Please select at least one category to see available services</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="discount_type" className="block text-sm font-medium text-black mb-1">
                Discount Type
              </label>
              <select
                id="discount_type"
                name="discount_type"
                value={discountType}
                onChange={e => setDiscountType(e.target.value as any)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-black"
                required
              >
                <option value="percentage">Percentage</option>
                <option value="fixed">Fixed Amount</option>
              </select>
            </div>

            <div>
              <label htmlFor="discount_value" className="block text-sm font-medium text-black mb-1">
                Discount Value
              </label>
              <input
                type="number"
                id="discount_value"
                name="discount_value"
                value={discountValue}
                onChange={e => setDiscountValue(Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-black"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label htmlFor="valid_from" className="block text-sm font-medium text-black mb-1">
                Valid From
              </label>
              <input
                type="date"
                id="valid_from"
                name="valid_from"
                value={validFrom}
                onChange={e => setValidFrom(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-black"
                required
              />
            </div>

            <div>
              <label htmlFor="valid_until" className="block text-sm font-medium text-black mb-1">
                Valid Until
              </label>
              <input
                type="date"
                id="valid_until"
                name="valid_until"
                value={validUntil}
                onChange={e => setValidUntil(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 text-black"
                required
              />
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <button
              type="button"
              onClick={() => router.back()}
              className="px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Save Changes
            </button>
          </div>
        </div>
      </form>
    </div>
  );
} 