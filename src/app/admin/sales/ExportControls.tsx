'use client';

import { useState } from 'react';
import { SalesItem, SalesSummary } from './types';
import { formatCurrency } from '@/lib/utils/price';
import jsPDF from 'jspdf';
import axios from '@/lib/axios';

interface ExportControlsProps {
  sales: SalesItem[];
  summary: SalesSummary;
  filters: any;
}

export default function ExportControls({ sales, summary, filters }: ExportControlsProps) {
  const [isExporting, setIsExporting] = useState(false);

  const fetchAllSalesData = async () => {
    try {
      setIsExporting(true);
      
      // Build query parameters for all data (no pagination)
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      if (filters.status) params.append('status', filters.status);
      if (filters.paymentStatus) params.append('paymentStatus', filters.paymentStatus);
      
      // Request all data by setting a very high limit
      params.append('page', '1');
      params.append('limit', '10000'); // Large limit to get all data
      
      const response = await axios.get(`/admin/sales?${params.toString()}`);
      
      if (response.data.success) {
        return response.data.sales || [];
      } else {
        throw new Error('Failed to fetch sales data for export');
      }
    } catch (error) {
      console.error('Error fetching all sales data:', error);
      throw error;
    } finally {
      setIsExporting(false);
    }
  };
  const exportToExcel = async () => {
    try {
      const allSalesData = await fetchAllSalesData();
      
      // Create CSV content
      const headers = [
        'Order Number',
        'Customer Name',
        'Customer Email',
        'Service Name',
        'Helper Name',
        'Quantity',
        'Regular Price',
        'Actual Price',
        'Discount',
        'Total Price',
        'Helper Earnings',
        'Order Date',
        'Status',
        'Payment Status'
      ];

      const csvContent = [
        headers.join(','),
        ...allSalesData.map((item: SalesItem) => [
          item.orderNumber,
          `"${item.customerName}"`,
          `"${item.customerEmail}"`,
          `"${item.serviceName}"`,
          `"${item.helperName}"`,
          item.quantity,
          item.regularPrice,
          item.actualPrice,
          item.discount,
          item.totalPrice,
          item.helperEarnings,
          new Date(item.orderDate).toLocaleDateString(),
          item.status,
          item.paymentStatus
        ].join(','))
      ].join('\n');

      // Add summary at the end
      // Use plain numbers (no thousands separator) and wrap values in quotes
      function plainNumber(val: number) {
        return typeof val === 'number' ? `"${val}"` : `"${val}"`;
      }
      const summaryRows = [
        ['', '', '', '', '', '', '', '', '', '', '', '', '', ''], // Empty row
        ['SUMMARY', '', '', '', '', '', '', '', '', '', '', '', '', ''], // Summary header
        ['', '', '', '', '', '', '', '', '', '', '', '', '', ''], // Empty row
        [`Total Sales:`, plainNumber(summary.totalSales), '', '', '', '', '', '', '', '', '', '', '', ''],
        [`Total Discounts:`, plainNumber(summary.totalDiscounts), '', '', '', '', '', '', '', '', '', '', '', ''],
        [`Helper Earnings:`, plainNumber(summary.totalHelperEarnings), '', '', '', '', '', '', '', '', '', '', '', ''],
        [`Total Orders:`, plainNumber(summary.totalOrders), '', '', '', '', '', '', '', '', '', '', '', ''],
        [`Average Order Value:`, plainNumber(summary.averageOrderValue), '', '', '', '', '', '', '', '', '', '', '', '']
      ];

      const summaryContent = summaryRows.map(row => row.join(',')).join('\n');
      // Add UTF-8 BOM for Excel compatibility
      const BOM = '\uFEFF';
      const fullContent = BOM + csvContent + '\n' + summaryContent;

      // Create and download file
      const blob = new Blob([fullContent], { type: 'text/csv' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sales-report-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export to Excel. Please try again.');
    }
  };

  const exportToPDF = async () => {
    try {
      const allSalesData = await fetchAllSalesData();
      
      // Create a new PDF document
      const doc = new jsPDF();
      
      // Set font and size
      doc.setFont('helvetica');
      doc.setFontSize(16);
      
      // Title
      doc.text('SALES REPORT', 105, 20, { align: 'center' });
      
      // Date
      doc.setFontSize(12);
      doc.text(`Generated on: ${new Date().toLocaleDateString()}`, 105, 30, { align: 'center' });
      
      // Summary section
      doc.setFontSize(14);
      doc.text('SUMMARY', 20, 50);
      doc.setFontSize(10);
      
      let yPosition = 60;
      doc.text(`Total Sales: ${formatCurrency(summary.totalSales)}`, 20, yPosition);
      yPosition += 8;
      doc.text(`Total Discounts: ${formatCurrency(summary.totalDiscounts)}`, 20, yPosition);
      yPosition += 8;
      doc.text(`Helper Earnings: ${formatCurrency(summary.totalHelperEarnings)}`, 20, yPosition);
      yPosition += 8;
      doc.text(`Total Orders: ${summary.totalOrders}`, 20, yPosition);
      yPosition += 8;
      doc.text(`Average Order Value: ${formatCurrency(summary.averageOrderValue)}`, 20, yPosition);
      
      // Detailed sales section
      yPosition += 15;
      doc.setFontSize(14);
      doc.text('DETAILED SALES', 20, yPosition);
      yPosition += 10;
      
      doc.setFontSize(8);
      
      // Table headers
      const headers = ['Order', 'Customer', 'Service', 'Helper', 'Qty', 'Total', 'Discount', 'Earnings', 'Date', 'Status'];
      const columnWidths = [20, 25, 25, 20, 10, 20, 15, 15, 20, 15];
      let xPosition = 20;
      
      // Draw header row
      headers.forEach((header, index) => {
        doc.text(header, xPosition, yPosition);
        xPosition += columnWidths[index];
      });
      
      yPosition += 5;
      
      // Draw sales data
      allSalesData.forEach((item: SalesItem, index: number) => {
        // Check if we need a new page
        if (yPosition > 270) {
          doc.addPage();
          yPosition = 20;
        }
        
        xPosition = 20;
        doc.text(item.orderNumber, xPosition, yPosition);
        xPosition += columnWidths[0];
        
        doc.text(item.customerName.substring(0, 15), xPosition, yPosition);
        xPosition += columnWidths[1];
        
        doc.text(item.serviceName.substring(0, 15), xPosition, yPosition);
        xPosition += columnWidths[2];
        
        doc.text(item.helperName.substring(0, 15), xPosition, yPosition);
        xPosition += columnWidths[3];
        
        doc.text(item.quantity.toString(), xPosition, yPosition);
        xPosition += columnWidths[4];
        
        doc.text(formatCurrency(item.totalPrice), xPosition, yPosition);
        xPosition += columnWidths[5];
        
        doc.text(formatCurrency(item.discount), xPosition, yPosition);
        xPosition += columnWidths[6];
        
        doc.text(formatCurrency(item.helperEarnings), xPosition, yPosition);
        xPosition += columnWidths[7];
        
        doc.text(new Date(item.orderDate).toLocaleDateString(), xPosition, yPosition);
        xPosition += columnWidths[8];
        
        doc.text(item.status.substring(0, 10), xPosition, yPosition);
        
        yPosition += 6;
      });
      
      // Save the PDF
      doc.save(`sales-report-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error) {
      console.error('Error exporting to PDF:', error);
      alert('Failed to export to PDF. Please try again.');
    }
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow mb-6">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-900">Export Options</h3>
        <div className="flex gap-2">
          <button
            onClick={exportToExcel}
            disabled={isExporting}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? 'Exporting...' : 'Export to Excel (CSV)'}
          </button>
          <button
            onClick={exportToPDF}
            disabled={isExporting}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isExporting ? 'Exporting...' : 'Export to PDF'}
          </button>
        </div>
      </div>
      <p className="text-sm text-gray-600 mt-2">
        Export {sales.length} sales records with summary data
      </p>
    </div>
  );
} 