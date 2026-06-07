import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Eye, RefreshCw, XCircle, CheckCircle, X, QrCode, Clock, Image as ImageIcon } from 'lucide-react';

interface Order {
  id: string;
  order_number: string;
  user_id: string;
  customer_type: string;
  status: string;
  subtotal: number;
  discount_amount: number;
  tax_amount: number;
  shipping_amount: number;
  total_amount: number;
  payment_status: string;
  payment_method: string;
  payment_reference: string | null;
  payment_screenshot_url: string | null;
  admin_payment_note: string | null;
  shipping_address: any;
  billing_address: any;
  notes: string;
  created_at: string;
  user_profiles?: {
    full_name: string;
    email: string;
    phone: string;
  };
}

interface OrderItem {
  id: string;
  product_name: string;
  sku: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export function OrderManagement() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [showDetails, setShowDetails] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [confirmingPayment, setConfirmingPayment] = useState(false);
  const [adminNote, setAdminNote] = useState('');
  const [showScreenshot, setShowScreenshot] = useState(false);
  const [screenshotUrl, setScreenshotUrl] = useState('');

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      let query = supabase
        .from('orders')
        .select('*')
        .order('created_at', { ascending: false });

      if (filterStatus !== 'all') {
        query = query.eq('status', filterStatus);
      }

      const { data: ordersData, error: ordersError } = await query;

      if (ordersError) throw ordersError;

      const ordersWithProfiles = await Promise.all(
        (ordersData || []).map(async (order) => {
          const { data: profile } = await supabase
            .from('user_profiles')
            .select('full_name, email, phone')
            .eq('id', order.user_id)
            .maybeSingle();

          return {
            ...order,
            user_profiles: profile
          };
        })
      );

      setOrders(ordersWithProfiles);
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadOrderItems = async (orderId: string) => {
    try {
      const { data, error } = await supabase
        .from('order_items')
        .select('*')
        .eq('order_id', orderId);

      if (error) throw error;
      setOrderItems(data || []);
    } catch (error) {
      console.error('Error loading order items:', error);
    }
  };

  const viewOrderDetails = async (order: Order) => {
    if (typeof order.shipping_address === 'string') {
      order.shipping_address = JSON.parse(order.shipping_address);
    }
    setSelectedOrder(order);
    setAdminNote(order.admin_payment_note || '');
    await loadOrderItems(order.id);
    setShowDetails(true);
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;

      await supabase.from('crm_activities').insert({
        activity_type: 'order_status_updated',
        entity_type: 'order',
        entity_id: orderId,
        description: `Order status updated to ${newStatus}`,
        metadata: { new_status: newStatus }
      });

      loadOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({ ...selectedOrder, status: newStatus });
      }
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const confirmQRPayment = async (orderId: string) => {
    setConfirmingPayment(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          payment_status: 'paid',
          status: 'confirmed',
          admin_payment_note: adminNote || null,
        })
        .eq('id', orderId);

      if (error) throw error;

      await supabase.from('crm_activities').insert({
        activity_type: 'payment_confirmed',
        entity_type: 'order',
        entity_id: orderId,
        description: 'QR payment confirmed by admin',
        metadata: { payment_method: 'qr', admin_note: adminNote }
      });

      loadOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({
          ...selectedOrder,
          payment_status: 'paid',
          status: 'confirmed',
          admin_payment_note: adminNote || null,
        });
      }
    } catch (error) {
      console.error('Error confirming payment:', error);
      alert('Failed to confirm payment. Please try again.');
    } finally {
      setConfirmingPayment(false);
    }
  };

  const rejectQRPayment = async (orderId: string) => {
    if (!confirm('Are you sure you want to reject this payment? The order will be cancelled.')) return;

    setConfirmingPayment(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({
          payment_status: 'failed',
          status: 'cancelled',
          admin_payment_note: adminNote || null,
        })
        .eq('id', orderId);

      if (error) throw error;

      await supabase.from('crm_activities').insert({
        activity_type: 'payment_rejected',
        entity_type: 'order',
        entity_id: orderId,
        description: 'QR payment rejected by admin',
        metadata: { payment_method: 'qr', admin_note: adminNote }
      });

      loadOrders();
      if (selectedOrder?.id === orderId) {
        setSelectedOrder({
          ...selectedOrder,
          payment_status: 'failed',
          status: 'cancelled',
          admin_payment_note: adminNote || null,
        });
      }
    } catch (error) {
      console.error('Error rejecting payment:', error);
      alert('Failed to reject payment. Please try again.');
    } finally {
      setConfirmingPayment(false);
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-blue-100 text-blue-800',
      processing: 'bg-purple-100 text-purple-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPaymentStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      pending: 'text-yellow-600',
      pending_verification: 'text-orange-600',
      paid: 'text-green-600',
      failed: 'text-red-600',
      refunded: 'text-gray-600'
    };
    return colors[status] || 'text-gray-600';
  };

  const getPaymentStatusLabel = (status: string) => {
    const labels: Record<string, string> = {
      pending: 'Pending',
      pending_verification: 'Verifying',
      paid: 'Paid',
      failed: 'Failed',
      refunded: 'Refunded'
    };
    return labels[status] || status;
  };

  const pendingVerificationCount = orders.filter(o => o.payment_status === 'pending_verification').length;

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
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Order Management</h1>
          {pendingVerificationCount > 0 && (
            <p className="text-orange-600 font-medium mt-1 flex items-center gap-2">
              <Clock className="w-4 h-4" />
              {pendingVerificationCount} payment(s) awaiting verification
            </p>
          )}
        </div>
        <button
          onClick={loadOrders}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-green-700"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="flex gap-2 flex-wrap">
        {['all', 'pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
          <button
            key={status}
            onClick={() => setFilterStatus(status)}
            className={`px-4 py-2 rounded-lg capitalize ${
              filterStatus === status
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order #</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                    No orders found
                  </td>
                </tr>
              ) : (
                orders.map((order) => (
                  <tr key={order.id} className={`hover:bg-gray-50 ${order.payment_status === 'pending_verification' ? 'bg-orange-50' : ''}`}>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      {order.order_number}
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-900">
                      <div>
                        <div className="font-medium">{order.user_profiles?.full_name || 'N/A'}</div>
                        <div className="text-gray-500">{order.user_profiles?.email || 'N/A'}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        order.customer_type === 'b2b' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {order.customer_type.toUpperCase()}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-gray-900">
                      ₹{parseFloat(order.total_amount.toString()).toLocaleString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <div className="space-y-1">
                        <span className={`font-medium ${getPaymentStatusColor(order.payment_status)}`}>
                          {getPaymentStatusLabel(order.payment_status)}
                        </span>
                        {order.payment_method === 'qr' && (
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <QrCode className="w-3 h-3" />
                            QR Payment
                          </div>
                        )}
                        {order.payment_status === 'pending_verification' && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                            <Clock className="w-3 h-3" />
                            Verify
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                        {order.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-500">
                      {new Date(order.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 text-sm">
                      <button
                        onClick={() => viewOrderDetails(order)}
                        className="text-blue-600 hover:text-blue-700 font-medium"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {showScreenshot && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center p-4 z-[60]" onClick={() => setShowScreenshot(false)}>
          <div className="relative max-w-2xl w-full" onClick={(e) => e.stopPropagation()}>
            <button
              onClick={() => setShowScreenshot(false)}
              className="absolute -top-3 -right-3 bg-white rounded-full p-2 shadow-lg hover:bg-gray-100 z-10"
            >
              <X className="w-5 h-5 text-gray-700" />
            </button>
            <img
              src={screenshotUrl}
              alt="Payment screenshot"
              className="w-full rounded-lg shadow-2xl"
            />
          </div>
        </div>
      )}

      {showDetails && selectedOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Order Details</h2>
                <button
                  onClick={() => setShowDetails(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {selectedOrder.payment_status === 'pending_verification' && selectedOrder.payment_method === 'qr' && (
                <div className="bg-orange-50 border-2 border-orange-200 rounded-xl p-6">
                  <div className="flex items-start gap-4">
                    <div className="flex-shrink-0">
                      <QrCode className="w-8 h-8 text-orange-600" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-orange-900 mb-2">QR Payment Awaiting Verification</h3>
                      <p className="text-orange-800 mb-4">
                        Customer has submitted payment proof. Please verify and confirm or reject the payment.
                      </p>

                      <div className="space-y-4">
                        {selectedOrder.payment_reference && (
                          <div className="bg-white rounded-lg p-3 border border-orange-200">
                            <p className="text-sm text-gray-600 mb-1">Transaction Reference</p>
                            <p className="font-mono font-bold text-gray-900 text-lg">{selectedOrder.payment_reference}</p>
                          </div>
                        )}

                        {selectedOrder.payment_screenshot_url && (
                          <div className="bg-white rounded-lg p-3 border border-orange-200">
                            <p className="text-sm text-gray-600 mb-2">Payment Screenshot</p>
                            <div
                              onClick={() => {
                                setScreenshotUrl(selectedOrder.payment_screenshot_url!);
                                setShowScreenshot(true);
                              }}
                              className="relative group cursor-pointer inline-block"
                            >
                              <img
                                src={selectedOrder.payment_screenshot_url}
                                alt="Payment proof"
                                className="w-40 h-40 object-cover rounded-lg border border-gray-200"
                              />
                              <div className="absolute inset-0 bg-black bg-opacity-40 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <ImageIcon className="w-8 h-8 text-white" />
                              </div>
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Admin Note</label>
                          <textarea
                            value={adminNote}
                            onChange={(e) => setAdminNote(e.target.value)}
                            rows={2}
                            placeholder="Add a note (visible to customer)"
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 text-sm"
                          />
                        </div>

                        <div className="flex gap-3">
                          <button
                            onClick={() => confirmQRPayment(selectedOrder.id)}
                            disabled={confirmingPayment}
                            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50"
                          >
                            <CheckCircle className="w-5 h-5" />
                            {confirmingPayment ? 'Confirming...' : 'Confirm Payment'}
                          </button>
                          <button
                            onClick={() => rejectQRPayment(selectedOrder.id)}
                            disabled={confirmingPayment}
                            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg font-semibold hover:bg-red-700 transition-colors disabled:opacity-50"
                          >
                            <XCircle className="w-5 h-5" />
                            Reject Payment
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedOrder.payment_method === 'qr' && selectedOrder.payment_status === 'paid' && (
                <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4 flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-green-600" />
                  <div>
                    <p className="font-semibold text-green-900">QR Payment Verified</p>
                    {selectedOrder.admin_payment_note && (
                      <p className="text-sm text-green-700">Admin note: {selectedOrder.admin_payment_note}</p>
                    )}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Order Information</h3>
                  <div className="space-y-1 text-sm">
                    <p><span className="text-gray-600">Order #:</span> {selectedOrder.order_number}</p>
                    <p><span className="text-gray-600">Date:</span> {new Date(selectedOrder.created_at).toLocaleString()}</p>
                    <p><span className="text-gray-600">Customer Type:</span> {selectedOrder.customer_type.toUpperCase()}</p>
                    <p><span className="text-gray-600">Payment Method:</span> {selectedOrder.payment_method === 'qr' ? 'QR Code / UPI' : selectedOrder.payment_method === 'razorpay' ? 'Online (Razorpay)' : 'Cash on Delivery'}</p>
                    <p><span className="text-gray-600">Payment Status:</span> <span className={getPaymentStatusColor(selectedOrder.payment_status)}>{getPaymentStatusLabel(selectedOrder.payment_status)}</span></p>
                    {selectedOrder.payment_reference && (
                      <p><span className="text-gray-600">Transaction Ref:</span> <span className="font-mono">{selectedOrder.payment_reference}</span></p>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Customer Information</h3>
                  <div className="space-y-1 text-sm">
                    <p><span className="text-gray-600">Name:</span> {selectedOrder.user_profiles?.full_name || 'N/A'}</p>
                    <p><span className="text-gray-600">Email:</span> {selectedOrder.user_profiles?.email || 'N/A'}</p>
                    <p><span className="text-gray-600">Phone:</span> {selectedOrder.user_profiles?.phone || 'N/A'}</p>
                  </div>
                </div>
              </div>

              {selectedOrder.shipping_address && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Shipping Address</h3>
                  <div className="text-sm text-gray-700 bg-gray-50 p-3 rounded">
                    {typeof selectedOrder.shipping_address === 'string' ? (
                      <p>{selectedOrder.shipping_address}</p>
                    ) : (
                      <>
                        <p className="font-medium">{selectedOrder.shipping_address.name}</p>
                        <p>{selectedOrder.shipping_address.address}</p>
                        <p>{selectedOrder.shipping_address.city}, {selectedOrder.shipping_address.state} - {selectedOrder.shipping_address.pincode}</p>
                        <p className="mt-2">Phone: {selectedOrder.shipping_address.phone}</p>
                        <p>Email: {selectedOrder.shipping_address.email}</p>
                      </>
                    )}
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Order Items</h3>
                <div className="border rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">Product</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-gray-500">SKU</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Quantity</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Unit Price</th>
                        <th className="px-4 py-2 text-right text-xs font-medium text-gray-500">Total</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {orderItems.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-2 text-sm">{item.product_name}</td>
                          <td className="px-4 py-2 text-sm text-gray-500">{item.sku}</td>
                          <td className="px-4 py-2 text-sm text-right">{item.quantity}</td>
                          <td className="px-4 py-2 text-sm text-right">₹{parseFloat(item.unit_price.toString()).toLocaleString()}</td>
                          <td className="px-4 py-2 text-sm text-right font-medium">₹{parseFloat(item.total_price.toString()).toLocaleString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="border-t pt-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Subtotal:</span>
                    <span>₹{parseFloat(selectedOrder.subtotal.toString()).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Discount:</span>
                    <span className="text-blue-600">-₹{parseFloat(selectedOrder.discount_amount.toString()).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Tax:</span>
                    <span>₹{parseFloat(selectedOrder.tax_amount.toString()).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Shipping:</span>
                    <span>₹{parseFloat(selectedOrder.shipping_amount.toString()).toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-lg font-bold border-t pt-2">
                    <span>Total:</span>
                    <span>₹{parseFloat(selectedOrder.total_amount.toString()).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-semibold text-gray-900 mb-3">Update Order Status</h3>
                <div className="flex gap-2 flex-wrap">
                  {['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'].map((status) => (
                    <button
                      key={status}
                      onClick={() => updateOrderStatus(selectedOrder.id, status)}
                      disabled={selectedOrder.status === status}
                      className={`px-4 py-2 rounded-lg capitalize ${
                        selectedOrder.status === status
                          ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                          : 'bg-blue-600 text-white hover:bg-green-700'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
              </div>

              {selectedOrder.notes && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Notes</h3>
                  <p className="text-sm text-gray-700 bg-gray-50 p-3 rounded">{selectedOrder.notes}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
