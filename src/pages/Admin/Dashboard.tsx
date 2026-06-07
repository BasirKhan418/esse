import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { Package, Users, ShoppingCart, TrendingUp, IndianRupee, AlertTriangle, QrCode, Clock, ChevronRight, CheckCircle } from 'lucide-react';

interface DashboardStats {
  totalProducts: number;
  activeProducts: number;
  totalOrders: number;
  pendingOrders: number;
  totalRevenue: number;
  totalCustomers: number;
  lowStockProducts: number;
  b2bRequests: number;
  pendingPaymentVerifications: number;
}

interface PendingPayment {
  id: string;
  order_number: string;
  total_amount: number;
  payment_method: string;
  payment_reference: string | null;
  created_at: string;
  user_id: string;
}

export function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalProducts: 0,
    activeProducts: 0,
    totalOrders: 0,
    pendingOrders: 0,
    totalRevenue: 0,
    totalCustomers: 0,
    lowStockProducts: 0,
    b2bRequests: 0,
    pendingPaymentVerifications: 0,
  });
  const [loading, setLoading] = useState(true);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [pendingPayments, setPendingPayments] = useState<PendingPayment[]>([]);
  const [customerNames, setCustomerNames] = useState<Record<string, string>>({});

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [
        { count: totalProducts },
        { count: activeProducts },
        { count: totalOrders },
        { count: pendingOrders },
        { data: orders },
        { count: totalCustomers },
        { count: lowStockProducts },
        { count: b2bRequests },
        { data: activities },
        { data: pendingPaymentsData, count: pendingPaymentsCount },
      ] = await Promise.all([
        supabase.from('products').select('*', { count: 'exact', head: true }),
        supabase.from('products').select('*', { count: 'exact', head: true }).eq('is_active', true),
        supabase.from('orders').select('*', { count: 'exact', head: true }),
        supabase.from('orders').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('orders').select('total_amount').in('status', ['confirmed', 'shipped', 'delivered']),
        supabase.from('user_profiles').select('*', { count: 'exact', head: true }),
        supabase.from('products').select('*', { count: 'exact', head: true }).lt('stock_quantity', 10),
        supabase.from('b2b_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('crm_activities').select('*').order('created_at', { ascending: false }).limit(10),
        supabase
          .from('orders')
          .select('id, order_number, total_amount, payment_method, payment_reference, created_at, user_id', { count: 'exact' })
          .eq('payment_status', 'pending_verification')
          .order('created_at', { ascending: false }),
      ]);

      const totalRevenue = orders?.reduce((sum, o) => sum + (parseFloat(o.total_amount) || 0), 0) || 0;

      setStats({
        totalProducts: totalProducts || 0,
        activeProducts: activeProducts || 0,
        totalOrders: totalOrders || 0,
        pendingOrders: pendingOrders || 0,
        totalRevenue,
        totalCustomers: totalCustomers || 0,
        lowStockProducts: lowStockProducts || 0,
        b2bRequests: b2bRequests || 0,
        pendingPaymentVerifications: pendingPaymentsCount || 0,
      });

      setRecentActivities(activities || []);

      const payments = (pendingPaymentsData || []) as PendingPayment[];
      setPendingPayments(payments);

      // Load customer names for pending payments
      if (payments.length > 0) {
        const userIds = [...new Set(payments.map(p => p.user_id))];
        const { data: profiles } = await supabase
          .from('user_profiles')
          .select('id, full_name, email')
          .in('id', userIds);

        const names: Record<string, string> = {};
        (profiles || []).forEach(p => {
          names[p.id] = p.full_name || p.email;
        });
        setCustomerNames(names);
      }
    } catch (error) {
      console.error('Error loading dashboard:', error);
    } finally {
      setLoading(false);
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
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <button
          onClick={loadDashboardData}
          className="text-sm text-blue-600 hover:text-blue-700 font-medium"
        >
          Refresh
        </button>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Products</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalProducts}</p>
              <p className="text-sm text-blue-600 mt-1">{stats.activeProducts} active</p>
            </div>
            <Package className="w-12 h-12 text-blue-500 opacity-80" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Orders</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalOrders}</p>
              <p className="text-sm text-blue-600 mt-1">{stats.pendingOrders} pending</p>
            </div>
            <ShoppingCart className="w-12 h-12 text-blue-500 opacity-80" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Revenue</p>
              <p className="text-3xl font-bold text-gray-900">₹{stats.totalRevenue.toLocaleString()}</p>
              <p className="text-sm text-blue-600 mt-1">All time</p>
            </div>
            <IndianRupee className="w-12 h-12 text-blue-500 opacity-80" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Customers</p>
              <p className="text-3xl font-bold text-gray-900">{stats.totalCustomers}</p>
              <p className="text-sm text-blue-600 mt-1">Registered users</p>
            </div>
            <Users className="w-12 h-12 text-blue-500 opacity-80" />
          </div>
        </div>
      </div>

      {/* QR / UPI Payment Verification Panel */}
      {stats.pendingPaymentVerifications > 0 && (
        <div className="bg-white rounded-xl shadow-md border-l-4 border-orange-500 overflow-hidden">
          <div className="p-5 border-b border-orange-100 bg-orange-50 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-orange-100 p-2 rounded-full">
                <QrCode className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-orange-900">
                  {stats.pendingPaymentVerifications} Payment{stats.pendingPaymentVerifications > 1 ? 's' : ''} Awaiting Verification
                </h2>
                <p className="text-sm text-orange-700">Customers have submitted QR / UPI payment proof — please verify and confirm</p>
              </div>
            </div>
            <button
              onClick={() => navigate('/admin/orders')}
              className="flex items-center gap-1 px-4 py-2 bg-orange-600 text-white text-sm font-semibold rounded-lg hover:bg-orange-700 transition-colors"
            >
              View All
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="divide-y divide-gray-100">
            {pendingPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-center justify-between px-5 py-4 hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="bg-orange-100 p-2 rounded-full">
                    <Clock className="w-4 h-4 text-orange-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{payment.order_number}</p>
                    <p className="text-sm text-gray-500">
                      {customerNames[payment.user_id] || 'Customer'} &middot;{' '}
                      {payment.payment_method === 'qr' ? 'QR / UPI' : payment.payment_method}
                      {payment.payment_reference && (
                        <> &middot; Ref: <span className="font-mono">{payment.payment_reference}</span></>
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-bold text-gray-900">₹{parseFloat(payment.total_amount.toString()).toLocaleString()}</p>
                    <p className="text-xs text-gray-500">{new Date(payment.created_at).toLocaleDateString('en-IN')}</p>
                  </div>
                  <button
                    onClick={() => navigate('/admin/orders')}
                    className="flex items-center gap-1 px-3 py-1.5 bg-green-600 text-white text-xs font-semibold rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    Verify
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Alerts */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-orange-500" />
            Alerts
          </h2>
          <div className="space-y-3">
            {stats.lowStockProducts > 0 && (
              <div className="p-3 bg-red-50 border-l-4 border-red-500 rounded">
                <p className="text-sm font-medium text-red-900">
                  {stats.lowStockProducts} products are running low on stock
                </p>
              </div>
            )}
            {stats.pendingOrders > 0 && (
              <div className="p-3 bg-yellow-50 border-l-4 border-yellow-500 rounded">
                <p className="text-sm font-medium text-yellow-900">
                  {stats.pendingOrders} orders are pending confirmation
                </p>
              </div>
            )}
            {stats.pendingPaymentVerifications > 0 && (
              <div
                className="p-3 bg-orange-50 border-l-4 border-orange-500 rounded cursor-pointer hover:bg-orange-100 transition-colors"
                onClick={() => navigate('/admin/orders')}
              >
                <p className="text-sm font-medium text-orange-900">
                  {stats.pendingPaymentVerifications} QR / UPI payment{stats.pendingPaymentVerifications > 1 ? 's' : ''} awaiting verification
                </p>
              </div>
            )}
            {stats.b2bRequests > 0 && (
              <div className="p-3 bg-blue-50 border-l-4 border-blue-500 rounded">
                <p className="text-sm font-medium text-blue-900">
                  {stats.b2bRequests} new B2B partnership requests
                </p>
              </div>
            )}
            {stats.lowStockProducts === 0 && stats.pendingOrders === 0 && stats.b2bRequests === 0 && stats.pendingPaymentVerifications === 0 && (
              <p className="text-gray-500 text-sm">No alerts at the moment</p>
            )}
          </div>
        </div>

        {/* Recent Activities */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            Recent Activities
          </h2>
          <div className="space-y-3 max-h-64 overflow-y-auto">
            {recentActivities.length > 0 ? (
              recentActivities.map((activity) => (
                <div key={activity.id} className="p-3 bg-gray-50 rounded">
                  <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {new Date(activity.created_at).toLocaleString()}
                  </p>
                </div>
              ))
            ) : (
              <p className="text-gray-500 text-sm">No recent activities</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
