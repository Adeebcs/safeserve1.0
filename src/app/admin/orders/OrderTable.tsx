'use client';
import { Order, PaginationInfo } from './types';
import OrderRow from './OrderRow';
import SearchBar from './SearchBar';

interface Props {
  orders: Order[];
  pagination: PaginationInfo;
  onStatusUpdate: (orderId: string, newStatus: Order['status']) => void;
}

export default function OrderTable({ orders, pagination, onStatusUpdate }: Props) {
  const startItem = (pagination.page - 1) * pagination.limit + 1;
  const endItem = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-black">Order Management</h1>
        <div className="text-sm text-black">
          Showing {startItem}-{endItem} of {pagination.total} orders
        </div>
      </div>

      {/* Search Bar */}
      <div className="mb-6">
        <SearchBar placeholder="Search by order number, customer name, helper name, or service name..." />
      </div>

      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">
                  Order Number
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">
                  Service
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">
                  Total Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">
                  Date
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-black uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {orders.map((order) => (
                <OrderRow
                  key={order._id}
                  order={order}
                  onStatusUpdate={onStatusUpdate}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
} 