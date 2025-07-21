"use client";
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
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
      <button type="button" className="w-full border rounded px-3 py-2 text-left bg-white text-black" onClick={() => setOpen(v => !v)}>
        {summary}
        <span className="float-right">▼</span>
      </button>
      {open && (
        <div className="absolute z-10 mt-1 w-full bg-white border rounded shadow p-3 max-h-60 overflow-y-auto">
          <label className="inline-flex items-center mb-2 text-black">
            <input type="checkbox" checked={allSelected} onChange={onSelectAll} />
            <span className="ml-2">Select All</span>
          </label>
          <div className="grid grid-cols-1 gap-1">
            {options.map(opt => (
              <label key={opt._id} className="inline-flex items-center text-black">
                <input type="checkbox" checked={selected.includes(opt._id)} onChange={() => onChange(opt._id)} />
                <span className="ml-2">{opt.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function AddOfferPage() {
  const [name, setName] = useState('');
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState(0);
  const [validFrom, setValidFrom] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Option[]>([]);
  const [allServices, setAllServices] = useState<Service[]>([]);
  const router = useRouter();

  // Filter services based on selected categories
  const filteredServices = categoryIds.length > 0
    ? allServices.filter(service => categoryIds.includes(service.categoryId._id))
    : allServices;

  useEffect(() => {
    fetch('/api/admin/categories').then(res => res.json()).then(data => setCategories(data.categories || []));
    fetch('/api/services').then(res => res.json()).then(data => setAllServices(data.services || []));
  }, []);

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
    setLoading(true);
    setError(null);
    if (!validateOfferForm()) {
      setLoading(false);
      return;
    }

    // Debug: log all form state
    console.log('Form state:', {
      name,
      categoryIds,
      serviceIds,
      discountType,
      discountValue,
      validFrom,
      validUntil
    });

    // Allow if at least one category OR at least one service is selected
    if (categoryIds.length === 0 && serviceIds.length === 0) {
      const errorMsg = 'At least one service or category must be selected';
      setError(errorMsg);
      showWarning(errorMsg);
      setLoading(false);
      return;
    }

    // If all categories/services are selected, send empty array to indicate 'all'
    const categoriesToSend = categoryIds.length === categories.length ? [] : categoryIds;
    const servicesToSend = serviceIds.length === filteredServices.length ? [] : serviceIds;

    // Fix date conversion: always produce valid ISO string if input is valid
    let validFromISO = '';
    let validUntilISO = '';
    const validFromDate = new Date(validFrom);
    const validUntilDate = new Date(validUntil);
    if (isNaN(validFromDate.getTime()) || isNaN(validUntilDate.getTime())) {
      const errorMsg = 'Date format is invalid.';
      setError(errorMsg);
      showWarning(errorMsg);
      setLoading(false);
      return;
    }
    validFromISO = validFromDate.toISOString();
    validUntilISO = validUntilDate.toISOString();

    if (!discountType || (discountType !== 'percentage' && discountType !== 'fixed')) {
      const errorMsg = 'Discount type is required and must be either "percentage" or "fixed".';
      setError(errorMsg);
      showWarning(errorMsg);
      setLoading(false);
      return;
    }
    if (discountValue === undefined || discountValue === null || isNaN(Number(discountValue)) || Number(discountValue) <= 0) {
      const errorMsg = 'Discount value is required and must be a positive number.';
      setError(errorMsg);
      showWarning(errorMsg);
      setLoading(false);
      return;
    }

    // Log the payload for debugging
    console.log('SENDING PAYLOAD:', {
      name,
      category_ids: categoriesToSend,
      service_ids: servicesToSend,
      discount_type: discountType,
      discount_value: discountValue,
      valid_from: validFromISO,
      valid_until: validUntilISO
    });

    try {
      const res = await fetch('/api/admin/offers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          category_ids: categoriesToSend,
          service_ids: servicesToSend,
          discount_type: discountType,
          discount_value: discountValue,
          valid_from: validFromISO,
          valid_until: validUntilISO
        })
      });
      const data = await res.json();
      if (data.success) {
        router.push('/admin/deals/offers');
      } else {
        setError(data.error || 'Failed to create offer');
      }
    } catch (err) {
      setError('Failed to create offer');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto py-10">
      <h1 className="text-2xl font-bold mb-6 text-black">Add Offer</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow border border-gray-200 space-y-4">
        <div>
          <label className="block mb-1 font-bold text-black">Name</label>
          <input type="text" className="w-full border rounded px-3 py-2 text-black" value={name} onChange={e => setName(e.target.value)} required />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Categories</label>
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
          <label className="block mb-1 font-bold text-black">Services</label>
          <MultiSelectDropdown
            label="Services"
            options={filteredServices}
            selected={serviceIds}
            onChange={handleServiceChange}
            onSelectAll={handleSelectAllServices}
            allSelected={serviceIds.length === filteredServices.length && filteredServices.length > 0}
          />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Discount Type</label>
          <select
            className="w-full border rounded px-3 py-2 text-black"
            value={discountType}
            onChange={e => setDiscountType(e.target.value as any)}
            required
          >
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed</option>
          </select>
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Discount Value</label>
          <input
            type="number"
            className="w-full border rounded px-3 py-2 text-black"
            value={discountValue}
            onChange={e => setDiscountValue(Number(e.target.value))}
            required
            min={1}
          />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Valid From</label>
          <input
            type="date"
            className="w-full border rounded px-3 py-2 text-black"
            value={validFrom}
            onChange={e => setValidFrom(e.target.value)}
            required
          />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Valid Until</label>
          <input
            type="date"
            className="w-full border rounded px-3 py-2 text-black"
            value={validUntil}
            onChange={e => setValidUntil(e.target.value)}
            required
          />
        </div>
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        <div className="flex justify-end gap-4">
          <button
            type="button"
            onClick={() => router.push('/admin/deals/offers')}
            className="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
            disabled={loading}
          >
            {loading ? 'Saving...' : 'Save Offer'}
          </button>
        </div>
      </form>
    </div>
  );
} 