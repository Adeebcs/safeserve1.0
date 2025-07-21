'use client';
import { Order } from './types';

interface Props {
  value: Order['status'];
  onChange: (newStatus: Order['status']) => void;
  disabled: boolean;
}

export default function StatusSelect({ value, onChange, disabled }: Props) {
  return (
    <select
      value={value}
      onChange={e => onChange(e.target.value as Order['status'])}
      disabled={disabled}
      className="border border-gray-300 rounded px-3 py-2 text-sm text-black disabled:opacity-50"
    >
      <option value="pending">Pending</option>
      <option value="confirmed">Confirmed</option>
      <option value="completed">Completed</option>
      <option value="cancelled">Cancelled</option>
    </select>
  );
} 