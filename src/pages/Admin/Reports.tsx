import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Download, FileSpreadsheet, RefreshCw } from 'lucide-react';
import * as XLSX from 'xlsx';

interface ReportStats {
  totalOrders: number;
  totalRevenue: number;
  totalRefunds: number;
  totalCustomers: number;
  totalProducts: number;
  pendingOrders: number;
  completedOrders: number;
  cancelledOrders: number;
}

export function Reports() {
  const [stats, setStats] = useState<ReportStats>({
    totalOrders: 0,
    totalRevenue: 0,
    totalRefunds: 0,
    totalCustomers: 0,
    totalProducts: 0,
    pendingOrders: 0,
    completedOrders: 0,
    cancelledOrders: 0
  });
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    setLoading(true);
    try {
      const [ordersRes, usersRes, productsRes] = await Promise.all([
        supabase.from('orders').select('*'),
        supabase.from('user_profiles').select('id'),
        supabase.from('products').select('id')
      ]);

      const orders = ordersRes.data || [];

      const confirmedOrders = orders.filter(o => o.status === 'confirmed' || o.status === 'shipped' || o.status === 'delivered');
      const cancelledOrders = orders.filter(o => o.status === 'cancelled');

      const totalRevenue = confirmedOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0);
      const totalRefunds = cancelledOrders.reduce((sum, order) => sum + (order.total_amount || 0), 0);

      const pendingOrders = orders.filter(o => o.status === 'pending').length;
      const completedOrders = orders.filter(o => o.status === 'delivered').length;

      setStats({
        totalOrders: orders.length,
        totalRevenue,
        totalRefunds,
        totalCustomers: usersRes.data?.length || 0,
        totalProducts: productsRes.data?.length || 0,
        pendingOrders,
        completedOrders,
        cancelledOrders: cancelledOrders.length
      });
    } catch (error) {
      console.error('Error fetching stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportAllReports = async () => {
    setExporting(true);
    try {
      const [ordersRes, customersRes, productsRes, orderItemsRes, b2bRequestsRes] = await Promise.all([
        supabase.from('orders').select('*').order('created_at', { ascending: false }),
        supabase.from('user_profiles').select('*'),
        supabase.from('products').select('*'),
        supabase.from('order_items').select('*'),
        supabase.from('b2b_requests').select('*').order('created_at', { ascending: false })
      ]);

      const workbook = XLSX.utils.book_new();

      const ordersData = (ordersRes.data || []).map(order => ({
        'Order ID': order.id,
        'Customer Email': order.customer_email || 'N/A',
        'Status': order.status,
        'Total Amount': `₹${order.total_amount?.toFixed(2) || '0.00'}`,
        'Payment Method': order.payment_method || 'N/A',
        'Shipping Address': order.shipping_address || 'N/A',
        'Created At': new Date(order.created_at).toLocaleString(),
        'Updated At': new Date(order.updated_at).toLocaleString()
      }));
      const ordersSheet = XLSX.utils.json_to_sheet(ordersData);
      XLSX.utils.book_append_sheet(workbook, ordersSheet, 'Orders');

      const customersData = (customersRes.data || []).map(customer => ({
        'Customer ID': customer.id,
        'Full Name': customer.full_name || 'N/A',
        'Email': customer.email || 'N/A',
        'Phone': customer.phone || 'N/A',
        'Address': customer.address || 'N/A',
        'Created At': new Date(customer.created_at).toLocaleString()
      }));
      const customersSheet = XLSX.utils.json_to_sheet(customersData);
      XLSX.utils.book_append_sheet(workbook, customersSheet, 'Customers');

      const productsData = (productsRes.data || []).map(product => ({
        'Product ID': product.id,
        'Name': product.name,
        'Category': product.category,
        'Price': `₹${product.price?.toFixed(2) || '0.00'}`,
        'Stock': product.stock_quantity || 0,
        'Status': product.is_active ? 'Active' : 'Inactive',
        'Created At': new Date(product.created_at).toLocaleString()
      }));
      const productsSheet = XLSX.utils.json_to_sheet(productsData);
      XLSX.utils.book_append_sheet(workbook, productsSheet, 'Products');

      const orderItemsData = (orderItemsRes.data || []).map(item => ({
        'Order Item ID': item.id,
        'Order ID': item.order_id,
        'Product ID': item.product_id,
        'Quantity': item.quantity,
        'Price': `₹${item.price?.toFixed(2) || '0.00'}`,
        'Subtotal': `₹${(item.quantity * item.price)?.toFixed(2) || '0.00'}`
      }));
      const orderItemsSheet = XLSX.utils.json_to_sheet(orderItemsData);
      XLSX.utils.book_append_sheet(workbook, orderItemsSheet, 'Order Items');

      const orders = ordersRes.data || [];
      const confirmedOrders = orders.filter(o => o.status === 'confirmed' || o.status === 'shipped' || o.status === 'delivered');
      const cancelledOrders = orders.filter(o => o.status === 'cancelled');

      const revenueSheet = confirmedOrders.map(order => ({
        'Order ID': order.id,
        'Customer Email': order.customer_email || 'N/A',
        'Status': order.status,
        'Revenue Amount': `₹${order.total_amount?.toFixed(2) || '0.00'}`,
        'Payment Method': order.payment_method || 'N/A',
        'Confirmed At': new Date(order.updated_at).toLocaleString()
      }));
      const revenueWorksheet = XLSX.utils.json_to_sheet(revenueSheet);
      XLSX.utils.book_append_sheet(workbook, revenueWorksheet, 'Revenue (Confirmed)');

      const refundsSheet = cancelledOrders.map(order => ({
        'Order ID': order.id,
        'Customer Email': order.customer_email || 'N/A',
        'Refund Amount': `₹${order.total_amount?.toFixed(2) || '0.00'}`,
        'Payment Method': order.payment_method || 'N/A',
        'Cancelled At': new Date(order.updated_at).toLocaleString()
      }));
      const refundsWorksheet = XLSX.utils.json_to_sheet(refundsSheet);
      XLSX.utils.book_append_sheet(workbook, refundsWorksheet, 'Refunds (Cancelled)');

      const b2bRequestsData = (b2bRequestsRes.data || []).map(request => ({
        'Request ID': request.id,
        'Company Name': request.company_name || 'N/A',
        'Contact Person': request.contact_person || 'N/A',
        'Email': request.email || 'N/A',
        'Phone': request.phone || 'N/A',
        'Business Type': request.business_type || 'N/A',
        'Products Interested': request.products_interested || 'N/A',
        'Estimated Quantity': request.estimated_quantity || 'N/A',
        'Message': request.message || 'N/A',
        'Status': request.status || 'N/A',
        'Admin Notes': request.admin_notes || 'N/A',
        'Created At': new Date(request.created_at).toLocaleString(),
        'Updated At': new Date(request.updated_at).toLocaleString()
      }));
      const b2bRequestsSheet = XLSX.utils.json_to_sheet(b2bRequestsData);
      XLSX.utils.book_append_sheet(workbook, b2bRequestsSheet, 'B2B Requests');

      const summaryData = [
        { 'Metric': 'Total Orders', 'Value': stats.totalOrders },
        { 'Metric': 'Total Revenue (Confirmed Orders)', 'Value': `₹${stats.totalRevenue.toFixed(2)}` },
        { 'Metric': 'Total Refunds (Cancelled Orders)', 'Value': `₹${stats.totalRefunds.toFixed(2)}` },
        { 'Metric': 'Net Revenue', 'Value': `₹${(stats.totalRevenue - stats.totalRefunds).toFixed(2)}` },
        { 'Metric': 'Total Customers', 'Value': stats.totalCustomers },
        { 'Metric': 'Total Products', 'Value': stats.totalProducts },
        { 'Metric': 'Pending Orders', 'Value': stats.pendingOrders },
        { 'Metric': 'Completed Orders', 'Value': stats.completedOrders },
        { 'Metric': 'Cancelled Orders', 'Value': stats.cancelledOrders }
      ];
      const summarySheet = XLSX.utils.json_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

      const fileName = `ESSE_Report_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);

    } catch (error) {
      console.error('Error exporting reports:', error);
      alert('Error exporting reports. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  const exportSingleReport = async (reportType: string) => {
    setExporting(true);
    try {
      let data: any[] = [];
      let sheetName = '';

      switch (reportType) {
        case 'orders':
          const ordersRes = await supabase.from('orders').select('*').order('created_at', { ascending: false });
          data = (ordersRes.data || []).map(order => ({
            'Order ID': order.id,
            'Customer Email': order.customer_email || 'N/A',
            'Status': order.status,
            'Total Amount': `₹${order.total_amount?.toFixed(2) || '0.00'}`,
            'Payment Method': order.payment_method || 'N/A',
            'Shipping Address': order.shipping_address || 'N/A',
            'Created At': new Date(order.created_at).toLocaleString(),
            'Updated At': new Date(order.updated_at).toLocaleString()
          }));
          sheetName = 'Orders';
          break;

        case 'customers':
          const customersRes = await supabase.from('user_profiles').select('*');
          data = (customersRes.data || []).map(customer => ({
            'Customer ID': customer.id,
            'Full Name': customer.full_name || 'N/A',
            'Email': customer.email || 'N/A',
            'Phone': customer.phone || 'N/A',
            'Address': customer.address || 'N/A',
            'Created At': new Date(customer.created_at).toLocaleString()
          }));
          sheetName = 'Customers';
          break;

        case 'products':
          const productsRes = await supabase.from('products').select('*');
          data = (productsRes.data || []).map(product => ({
            'Product ID': product.id,
            'Name': product.name,
            'Category': product.category,
            'Price': `₹${product.price?.toFixed(2) || '0.00'}`,
            'Stock': product.stock_quantity || 0,
            'Status': product.is_active ? 'Active' : 'Inactive',
            'Created At': new Date(product.created_at).toLocaleString()
          }));
          sheetName = 'Products';
          break;

        case 'b2b':
          const b2bRequestsRes = await supabase.from('b2b_requests').select('*').order('created_at', { ascending: false });
          data = (b2bRequestsRes.data || []).map(request => ({
            'Request ID': request.id,
            'Company Name': request.company_name || 'N/A',
            'Contact Person': request.contact_person || 'N/A',
            'Email': request.email || 'N/A',
            'Phone': request.phone || 'N/A',
            'Business Type': request.business_type || 'N/A',
            'Products Interested': request.products_interested || 'N/A',
            'Estimated Quantity': request.estimated_quantity || 'N/A',
            'Message': request.message || 'N/A',
            'Status': request.status || 'N/A',
            'Admin Notes': request.admin_notes || 'N/A',
            'Created At': new Date(request.created_at).toLocaleString(),
            'Updated At': new Date(request.updated_at).toLocaleString()
          }));
          sheetName = 'B2B_Requests';
          break;

        case 'revenue':
          const allOrdersRes = await supabase.from('orders').select('*').order('created_at', { ascending: false });
          const allOrders = allOrdersRes.data || [];
          const confirmedRevenue = allOrders.filter(o => o.status === 'confirmed' || o.status === 'shipped' || o.status === 'delivered');
          const cancelledRefunds = allOrders.filter(o => o.status === 'cancelled');

          const totalRev = confirmedRevenue.reduce((sum, order) => sum + (order.total_amount || 0), 0);
          const totalRef = cancelledRefunds.reduce((sum, order) => sum + (order.total_amount || 0), 0);
          const netRev = totalRev - totalRef;

          data = [
            { 'Metric': 'Total Revenue', 'Amount': `₹${totalRev.toFixed(2)}`, 'Description': 'Sum of all confirmed, shipped & delivered orders' },
            { 'Metric': 'Total Refunds', 'Amount': `₹${totalRef.toFixed(2)}`, 'Description': 'Sum of all cancelled orders' },
            { 'Metric': 'Net Revenue', 'Amount': `₹${netRev.toFixed(2)}`, 'Description': 'Total Revenue - Total Refunds' },
            { 'Metric': '', 'Amount': '', 'Description': '' },
            { 'Metric': 'Confirmed Orders Count', 'Amount': confirmedRevenue.length.toString(), 'Description': 'Number of revenue-generating orders' },
            { 'Metric': 'Cancelled Orders Count', 'Amount': cancelledRefunds.length.toString(), 'Description': 'Number of refund orders' },
            { 'Metric': 'Total Orders Count', 'Amount': allOrders.length.toString(), 'Description': 'All orders in system' },
            { 'Metric': '', 'Amount': '', 'Description': '' },
            { 'Metric': 'Average Order Value', 'Amount': confirmedRevenue.length > 0 ? `₹${(totalRev / confirmedRevenue.length).toFixed(2)}` : '₹0.00', 'Description': 'Average revenue per confirmed order' },
          ];
          sheetName = 'Revenue_Analysis';
          break;
      }

      const workbook = XLSX.utils.book_new();
      const worksheet = XLSX.utils.json_to_sheet(data);
      XLSX.utils.book_append_sheet(workbook, worksheet, sheetName);

      const fileName = `ESSE_${sheetName}_${new Date().toISOString().split('T')[0]}.xlsx`;
      XLSX.writeFile(workbook, fileName);

    } catch (error) {
      console.error('Error exporting report:', error);
      alert('Error exporting report. Please try again.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Reports & Analytics</h1>
        <button
          onClick={fetchStats}
          className="flex items-center gap-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
        >
          <RefreshCw className="w-5 h-5" />
          Refresh Data
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-blue-500 to-green-600 p-6 rounded-lg shadow-lg text-white">
          <h3 className="text-blue-100 text-sm font-medium">Total Revenue (Confirmed)</h3>
          <p className="text-3xl font-bold mt-2">
            ₹{stats.totalRevenue.toFixed(2)}
          </p>
          <p className="text-blue-100 text-xs mt-1">From confirmed, shipped & delivered orders</p>
        </div>
        <div className="bg-gradient-to-br from-red-500 to-red-600 p-6 rounded-lg shadow-lg text-white">
          <h3 className="text-blue-100 text-sm font-medium">Total Refunds (Cancelled)</h3>
          <p className="text-3xl font-bold mt-2">
            ₹{stats.totalRefunds.toFixed(2)}
          </p>
          <p className="text-blue-100 text-xs mt-1">{stats.cancelledOrders} cancelled orders</p>
        </div>
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-lg shadow-lg text-white">
          <h3 className="text-blue-100 text-sm font-medium">Net Revenue</h3>
          <p className="text-3xl font-bold mt-2">
            ₹{(stats.totalRevenue - stats.totalRefunds).toFixed(2)}
          </p>
          <p className="text-blue-100 text-xs mt-1">Revenue - Refunds</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-gray-600 text-sm font-medium">Total Orders</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">{stats.totalOrders}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-gray-600 text-sm font-medium">Total Customers</h3>
          <p className="text-3xl font-bold text-indigo-600 mt-2">{stats.totalCustomers}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-gray-600 text-sm font-medium">Total Products</h3>
          <p className="text-3xl font-bold text-blue-600 mt-2">{stats.totalProducts}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-gray-600 text-sm font-medium">Pending Orders</h3>
          <p className="text-3xl font-bold text-yellow-600 mt-2">{stats.pendingOrders}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-gray-600 text-sm font-medium">Completed Orders</h3>
          <p className="text-3xl font-bold text-teal-600 mt-2">{stats.completedOrders}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-gray-600 text-sm font-medium">Cancelled Orders</h3>
          <p className="text-3xl font-bold text-red-600 mt-2">{stats.cancelledOrders}</p>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FileSpreadsheet className="w-6 h-6 text-blue-600" />
          Export Reports
        </h2>
        <p className="text-gray-600 mb-6">
          Download comprehensive reports in Excel format. Data is fetched in real-time from the database.
        </p>

        <div className="space-y-4">
          <button
            onClick={exportAllReports}
            disabled={exporting}
            className="w-full flex items-center justify-center gap-3 px-6 py-4 bg-blue-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <Download className="w-5 h-5" />
            {exporting ? 'Exporting...' : 'Export Complete Report (All Data)'}
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            <button
              onClick={() => exportSingleReport('revenue')}
              disabled={exporting}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
            >
              <Download className="w-4 h-4" />
              Revenue Analysis
            </button>

            <button
              onClick={() => exportSingleReport('orders')}
              disabled={exporting}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              Orders Report
            </button>

            <button
              onClick={() => exportSingleReport('customers')}
              disabled={exporting}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              Customers Report
            </button>

            <button
              onClick={() => exportSingleReport('products')}
              disabled={exporting}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              Products Report
            </button>

            <button
              onClick={() => exportSingleReport('b2b')}
              disabled={exporting}
              className="flex items-center justify-center gap-2 px-4 py-3 bg-gray-700 text-white rounded-lg hover:bg-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              B2B Requests
            </button>
          </div>
        </div>
      </div>

    </div>
  );
}
