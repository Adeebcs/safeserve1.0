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

interface Subscription extends Option {
  price: number;
  duration: number;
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
            <span className="ml-2 text-black">Select All</span>
          </label>
          <div className="grid grid-cols-1 gap-1">
            {options.map(opt => (
              <label key={opt._id} className="inline-flex items-center text-black">
                <input type="checkbox" checked={selected.includes(opt._id)} onChange={() => onChange(opt._id)} />
                <span className="ml-2 text-black">{opt.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default function EditCouponPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;

  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [serviceIds, setServiceIds] = useState<string[]>([]);
  const [subscriptionId, setSubscriptionId] = useState('');
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage');
  const [discountValue, setDiscountValue] = useState(0);
  const [usageLimit, setUsageLimit] = useState(1);
  const [validFrom, setValidFrom] = useState('');
  const [validUntil, setValidUntil] = useState('');
  const [status, setStatus] = useState(true);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<Option[]>([]);
  const [allServices, setAllServices] = useState<Service[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);

  // Filter services based on selected categories
  const filteredServices = categoryIds.length > 0
    ? allServices.filter(service => categoryIds.includes(service.categoryId._id))
    : allServices;

  useEffect(() => {
    fetch('/api/admin/categories').then(res => res.json()).then(data => setCategories(data.categories || []));
    fetch('/api/services').then(res => res.json()).then(data => setAllServices(data.services || []));
    fetch('/api/admin/subscriptions').then(res => res.json()).then(data => setSubscriptions(data.plans || []));
  }, []);

  useEffect(() => {
    if (!id) return;
    fetch(`/api/admin/coupons/${id}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setCode(data.coupon.code);
          setName(data.coupon.name);
          setCategoryIds(data.coupon.category_ids || []);
          setServiceIds(data.coupon.service_ids || []);
          setSubscriptionId(data.coupon.subscription_id || '');
          setDiscountType(data.coupon.discount_type);
          setDiscountValue(data.coupon.discount_value);
          setUsageLimit(data.coupon.usage_limit);
          setValidFrom(data.coupon.valid_from?.slice(0, 10) || '');
          setValidUntil(data.coupon.valid_until?.slice(0, 10) || '');
          setStatus(data.coupon.status);
        } else {
          setError('Coupon not found');
        }
      })
      .catch(() => setError('Failed to fetch coupon'))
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

  const validateCouponForm = () => {
    const rules = {
      code: [
        validation.isRequired,
        {
          validator: (value: string) => !validation.hasLeadingTrailingWhitespace(value),
          message: 'Code should not have leading or trailing spaces'
        }
      ],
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
    const validationErrors = validateForm({ code, name, discount_value: String(discountValue) }, rules);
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
    if (!validateCouponForm()) {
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
      const res = await fetch(`/api/admin/coupons/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          name,
          category_ids: categoryIds,
          service_ids: serviceIds,
          subscription_id: subscriptionId || null,
          discount_type: discountType,
          discount_value: discountValue,
          usage_limit: usageLimit,
          valid_from: validFrom,
          valid_until: validUntil,
          status
        })
      });
      const data = await res.json();
      if (data.success) {
        router.push('/admin/deals/coupons');
      } else {
        setError(data.error || 'Failed to update coupon');
      }
    } catch {
      setError('Failed to update coupon');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="max-w-xl mx-auto py-10 text-gray-500">Loading...</div>;
  if (error) return <div className="max-w-xl mx-auto py-10 text-red-600">{error}</div>;

  return (
    <div className="max-w-xl mx-auto py-10">
      <h1 className="text-2xl font-bold mb-6">Edit Coupon</h1>
      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow border border-gray-200 space-y-4">
        <div>
          <label className="block mb-1 font-bold text-black">Code</label>
          <input type="text" className="w-full border rounded px-3 py-2 text-black" value={code} onChange={e => setCode(e.target.value)} required />
        </div>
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
          {categoryIds.length === 0 && (
            <p className="text-sm text-gray-700 mt-1">Please select at least one category to see available services</p>
          )}
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Subscription</label>
          <select 
            className="w-full border rounded px-3 py-2 text-black" 
            value={subscriptionId} 
            onChange={e => setSubscriptionId(e.target.value)}
          >
            <option value="">No Subscription (Available to all users)</option>
            {subscriptions.map(sub => (
              <option key={sub._id} value={sub._id}>
                {sub.name} - ${sub.price}/month
              </option>
            ))}
          </select>
          <p className="text-sm text-gray-700 mt-1">
            Select a subscription to make this coupon exclusive to subscribers of that plan
          </p>
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Discount Type</label>
          <select className="w-full border rounded px-3 py-2 text-black" value={discountType} onChange={e => setDiscountType(e.target.value as any)}>
            <option value="percentage">Percentage</option>
            <option value="fixed">Fixed</option>
          </select>
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Discount Value</label>
          <input type="number" className="w-full border rounded px-3 py-2 text-black" value={discountValue} onChange={e => setDiscountValue(Number(e.target.value))} required min={1} />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Usage Limit</label>
          <input type="number" className="w-full border rounded px-3 py-2 text-black" value={usageLimit} onChange={e => setUsageLimit(Number(e.target.value))} required min={1} />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Valid From</label>
          <input type="date" className="w-full border rounded px-3 py-2 text-black" value={validFrom} onChange={e => setValidFrom(e.target.value)} required />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Valid Until</label>
          <input type="date" className="w-full border rounded px-3 py-2 text-black" value={validUntil} onChange={e => setValidUntil(e.target.value)} required />
        </div>
        <div>
          <label className="block mb-1 font-bold text-black">Status</label>
          <select className="w-full border rounded px-3 py-2 text-black" value={status ? 'active' : 'inactive'} onChange={e => setStatus(e.target.value === 'active')}>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>
        </div>
        {error && <div className="text-red-600">{error}</div>}
        <div className="flex justify-end space-x-2">
          <button type="button" className="px-4 py-2 bg-gray-200 rounded" onClick={() => router.push('/admin/deals/coupons')}>Cancel</button>
          <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded" disabled={saving}>{saving ? 'Saving...' : 'Save Coupon'}</button>
        </div>
      </form>
    </div>
  );
} 