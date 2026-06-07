import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Package, Clock, CheckCircle, Truck, XCircle, MapPin, CreditCard, QrCode, AlertCircle } from 'lucide-react';

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  shipping_amount: number;
  tax_amount: number;
  payment_status: string;
  payment_method: string;
  payment_reference: string | null;
  payment_screenshot_url: string | null;
  admin_payment_note: string | null;
  created_at: string;
  shipping_address: any;
  tracking_number: string | null;
  estimated_delivery: string | null;
}

interface OrderItem {
  id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  products: {
    name: string;
    sku: string;
  };
}

const orderStatuses = [
  { key: 'pending', label: 'Order Placed', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle },
  { key: 'processing', label: 'Processing', icon: Package },
  { key: 'shipped', label: 'Shipped', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: CheckCircle }
];

export function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (id) {
      loadOrderDetails();
    }
  }, [id, user]);

  const loadOrderDetails = async () => {
    try {
      const { data: orderData, error: orderError } = await supabase
        .from('orders')
        .select('*')
        .eq('id', id)
        .eq('user_id', user!.id)
        .single();

      if (orderError) throw orderError;

      if (typeof orderData.shipping_address === 'string') {
        orderData.shipping_address = JSON.parse(orderData.shipping_address);
      }

      setOrder(orderData);

      const { data: itemsData, error: itemsError } = await supabase
        .from('order_items')
        .select(`
          id,
          quantity,
          unit_price,
          total_price,
          products (
            name,
            sku
          )
        `)
        .eq('order_id', id);

      if (itemsError) throw itemsError;
      setOrderItems(itemsData as any || []);
    } catch (error) {
      console.error('Error loading order:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIndex = (status: string) => {
    return orderStatuses.findIndex(s => s.key === status);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleCancelOrder = async () => {
    if (!order) return;

    if (!confirm('Are you sure you want to cancel this order?')) {
      return;
    }

    setCancelling(true);
    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: 'cancelled' })
        .eq('id', order.id);

      if (error) throw error;

      setOrder({ ...order, status: 'cancelled' });
      alert('Order cancelled successfully');
    } catch (error) {
      console.error('Error cancelling order:', error);
      alert('Failed to cancel order. Please try again.');
    } finally {
      setCancelling(false);
    }
  };

  const canCancelOrder = (orderStatus: string) => {
    return ['pending', 'confirmed'].includes(orderStatus);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Order not found</h2>
          <button
            onClick={() => navigate('/orders')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-green-700"
          >
            View All Orders
          </button>
        </div>
      </div>
    );
  }

  const currentStatusIndex = getStatusIndex(order.status);

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <button
          onClick={() => navigate('/orders')}
          className="text-blue-600 hover:text-blue-700 mb-6"
        >
          ← Back to Orders
        </button>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Order {order.order_number}
              </h1>
              <p className="text-gray-600">
                Placed on {formatDate(order.created_at)}
              </p>
              {order.status === 'cancelled' && (
                <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 bg-red-100 text-red-800 rounded-full text-sm font-medium">
                  <XCircle className="w-4 h-4" />
                  Order Cancelled
                </div>
              )}
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600 mb-1">Total Amount</p>
              <p className="text-3xl font-bold text-blue-600">
                ₹{order.total_amount.toFixed(2)}
              </p>
              {canCancelOrder(order.status) && (
                <button
                  onClick={handleCancelOrder}
                  disabled={cancelling}
                  className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:opacity-50 text-sm font-medium flex items-center gap-2"
                >
                  {cancelling ? (
                    'Cancelling...'
                  ) : (
                    <>
                      <XCircle className="w-4 h-4" />
                      Cancel Order
                    </>
                  )}
                </button>
              )}
            </div>
          </div>

          <div className="relative">
            <div className="absolute top-5 left-0 right-0 h-1 bg-gray-200">
              <div
                className="h-full bg-blue-600 transition-all duration-500"
                style={{
                  width: `${(currentStatusIndex / (orderStatuses.length - 1)) * 100}%`
                }}
              />
            </div>

            <div className="relative flex justify-between">
              {orderStatuses.map((status, index) => {
                const StatusIcon = status.icon;
                const isCompleted = index <= currentStatusIndex;
                const isCurrent = index === currentStatusIndex;

                return (
                  <div key={status.key} className="flex flex-col items-center">
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center mb-2 ${
                        isCompleted
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-200 text-gray-400'
                      } ${isCurrent ? 'ring-4 ring-green-200' : ''}`}
                    >
                      <StatusIcon className="w-5 h-5" />
                    </div>
                    <p
                      className={`text-xs text-center max-w-[80px] ${
                        isCompleted ? 'text-gray-900 font-semibold' : 'text-gray-500'
                      }`}
                    >
                      {status.label}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {order.tracking_number && (
            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-medium text-blue-900 mb-1">Tracking Number</p>
              <p className="text-lg font-bold text-blue-700">{order.tracking_number}</p>
            </div>
          )}

          {order.estimated_delivery && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm font-medium text-blue-900 mb-1">Estimated Delivery</p>
              <p className="text-lg font-bold text-blue-700">
                {formatDate(order.estimated_delivery)}
              </p>
            </div>
          )}
        </div>

        <div className="grid lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              Shipping Address
            </h2>
            <div className="text-gray-700 space-y-1">
              <p className="font-semibold">{order.shipping_address.name}</p>
              <p>{order.shipping_address.address}</p>
              <p>{order.shipping_address.city}, {order.shipping_address.state}</p>
              <p>{order.shipping_address.pincode}</p>
              <p className="pt-2">Phone: {order.shipping_address.phone}</p>
              <p>Email: {order.shipping_address.email}</p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6">
            <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Payment Information
            </h2>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Method</span>
                <span className="font-semibold text-gray-900 capitalize flex items-center gap-1">
                  {order.payment_method === 'qr' && <QrCode className="w-4 h-4 text-gray-500" />}
                  {order.payment_method === 'qr' ? 'QR / UPI' : order.payment_method === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Payment Status</span>
                <span className={`font-semibold ${
                  order.payment_status === 'paid' ? 'text-green-600'
                  : order.payment_status === 'failed' ? 'text-red-600'
                  : order.payment_status === 'pending_verification' ? 'text-orange-600'
                  : 'text-yellow-600'
                }`}>
                  {order.payment_status === 'paid' ? 'Paid'
                   : order.payment_status === 'failed' ? 'Payment Failed'
                   : order.payment_status === 'pending_verification' ? 'Verification Pending'
                   : 'Pending'}
                </span>
              </div>
              {order.payment_reference && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Transaction Reference</span>
                  <span className="font-mono font-semibold text-gray-900">{order.payment_reference}</span>
                </div>
              )}
              {order.admin_payment_note && (
                <div className="pt-2 border-t">
                  <p className="text-sm text-gray-600 mb-1">Admin Note</p>
                  <p className="text-sm text-gray-800 bg-gray-50 rounded p-2">{order.admin_payment_note}</p>
                </div>
              )}
            </div>

            {order.payment_status === 'pending_verification' && (
              <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-lg flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-orange-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-orange-900">Payment Under Review</p>
                  <p className="text-sm text-orange-700 mt-0.5">
                    Our team is verifying your payment. Your order will be confirmed once the payment is approved. This usually takes a few hours.
                  </p>
                </div>
              </div>
            )}

            {order.payment_status === 'failed' && order.payment_method === 'qr' && (
              <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-3">
                <XCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-900">Payment Not Verified</p>
                  <p className="text-sm text-red-700 mt-0.5">
                    We could not verify your payment. Please contact support with your transaction reference number.
                  </p>
                </div>
              </div>
            )}

            {order.payment_status === 'paid' && order.payment_method === 'qr' && (
              <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-green-900">Payment Verified</p>
                  <p className="text-sm text-green-700 mt-0.5">
                    Your QR / UPI payment has been verified and confirmed by our team.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Order Items</h2>
          <div className="space-y-4">
            {orderItems.map((item) => (
              <div key={item.id} className="flex items-center justify-between py-4 border-b last:border-b-0">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{item.products.name}</h3>
                  <p className="text-sm text-gray-600">SKU: {item.products.sku}</p>
                  <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">₹{item.unit_price.toFixed(2)} each</p>
                  <p className="text-lg font-bold text-gray-900">
                    ₹{item.total_price.toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t pt-4 mt-4 space-y-2">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{(order.total_amount - order.shipping_amount - order.tax_amount).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-gray-600">
              <span>Shipping</span>
              <span>₹{order.shipping_amount.toFixed(2)}</span>
            </div>
            {order.tax_amount > 0 && (
              <div className="flex justify-between text-gray-600">
                <span>Tax</span>
                <span>₹{order.tax_amount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-xl font-bold text-gray-900 pt-2 border-t">
              <span>Total</span>
              <span>₹{order.total_amount.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
