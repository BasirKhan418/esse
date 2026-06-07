import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { CheckCircle, Package, MapPin, CreditCard, Wallet, ArrowRight, Clock, QrCode } from 'lucide-react';

interface Order {
  id: string;
  order_number: string;
  status: string;
  total_amount: number;
  shipping_amount: number;
  payment_status: string;
  payment_method: string;
  payment_reference: string | null;
  payment_screenshot_url: string | null;
  created_at: string;
  shipping_address: any;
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

export function OrderConfirmation() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [order, setOrder] = useState<Order | null>(null);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);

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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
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

  const isCOD = order.payment_method === 'cod';
  const isQR = order.payment_method === 'qr';
  const isPaymentPendingVerification = order.payment_status === 'pending_verification';

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-gray-50 py-12">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className={`p-8 text-white text-center ${isPaymentPendingVerification ? 'bg-gradient-to-r from-amber-500 to-orange-600' : 'bg-gradient-to-r from-blue-600 to-green-700'}`}>
            <div className="inline-flex items-center justify-center w-20 h-20 bg-white rounded-full mb-4">
              {isPaymentPendingVerification ? (
                <Clock className="w-12 h-12 text-amber-600" />
              ) : (
                <CheckCircle className="w-12 h-12 text-blue-600" />
              )}
            </div>
            <h1 className="text-3xl font-bold mb-2">
              {isPaymentPendingVerification ? 'Payment Verification Pending' : 'Order Confirmed!'}
            </h1>
            <p className="text-lg">
              {isPaymentPendingVerification ? 'Your payment is being verified by our team' : 'Thank you for your order'}
            </p>
            <p className="text-2xl font-bold mt-4 bg-white/20 backdrop-blur-sm rounded-lg py-2 px-4 inline-block">
              {order.order_number}
            </p>
          </div>

          <div className="p-8">
            {isPaymentPendingVerification && isQR ? (
              <div className="mb-8 p-6 bg-amber-50 border-2 border-amber-200 rounded-xl">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <QrCode className="w-8 h-8 text-amber-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-amber-900 mb-2">QR Payment - Awaiting Verification</h3>
                    <p className="text-amber-800 mb-3">
                      Your payment of <span className="font-bold text-2xl">₹{order.total_amount.toFixed(2)}</span> is being verified.
                    </p>
                    {order.payment_reference && (
                      <p className="text-sm text-amber-700 mb-2">
                        Transaction Reference: <span className="font-mono font-semibold">{order.payment_reference}</span>
                      </p>
                    )}
                    <div className="space-y-2 text-sm text-amber-700">
                      <p className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-amber-600 rounded-full"></span>
                        Our team will verify your payment shortly
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-amber-600 rounded-full"></span>
                        You will receive a confirmation once verified
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-amber-600 rounded-full"></span>
                        Order will be processed after verification
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : isCOD ? (
              <div className="mb-8 p-6 bg-blue-50 border-2 border-blue-200 rounded-xl">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <Wallet className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-blue-900 mb-2">Cash on Delivery</h3>
                    <p className="text-blue-800 mb-3">
                      Please keep <span className="font-bold text-2xl">₹{order.total_amount.toFixed(2)}</span> ready for payment when your order arrives.
                    </p>
                    <div className="space-y-2 text-sm text-blue-700">
                      <p className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                        Payment will be collected at the time of delivery
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                        Please have exact change if possible
                      </p>
                      <p className="flex items-center gap-2">
                        <span className="w-2 h-2 bg-blue-600 rounded-full"></span>
                        You can inspect the product before payment
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mb-8 p-6 bg-blue-50 border-2 border-blue-200 rounded-xl">
                <div className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    <CreditCard className="w-8 h-8 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-blue-900 mb-2">Payment Successful</h3>
                    <p className="text-green-800 mb-2">
                      Your payment of <span className="font-bold text-2xl">₹{order.total_amount.toFixed(2)}</span> has been confirmed.
                    </p>
                    <p className="text-sm text-blue-700">
                      Payment processed via Razorpay
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <Package className="w-6 h-6 text-gray-700" />
                  <h3 className="font-bold text-gray-900">Order Details</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Order Date</span>
                    <span className="font-semibold text-gray-900">{formatDate(order.created_at)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status</span>
                    <span className="font-semibold text-blue-600 capitalize">{order.status}</span>
                  </div>
                  {order.estimated_delivery && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Est. Delivery</span>
                      <span className="font-semibold text-gray-900">{formatDate(order.estimated_delivery)}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-6 bg-gray-50 rounded-xl border border-gray-200">
                <div className="flex items-center gap-3 mb-4">
                  <MapPin className="w-6 h-6 text-gray-700" />
                  <h3 className="font-bold text-gray-900">Shipping Address</h3>
                </div>
                <div className="text-sm text-gray-700 space-y-1">
                  <p className="font-semibold text-gray-900">{order.shipping_address.name}</p>
                  <p>{order.shipping_address.address}</p>
                  <p>{order.shipping_address.city}, {order.shipping_address.state}</p>
                  <p>{order.shipping_address.pincode}</p>
                  <p className="pt-2 text-gray-600">{order.shipping_address.phone}</p>
                </div>
              </div>
            </div>

            <div className="mb-8 border border-gray-200 rounded-xl overflow-hidden">
              <div className="bg-gray-50 px-6 py-3 border-b border-gray-200">
                <h3 className="font-bold text-gray-900">Order Items</h3>
              </div>
              <div className="p-6">
                <div className="space-y-4 mb-6">
                  {orderItems.map((item) => (
                    <div key={item.id} className="flex items-center justify-between py-3 border-b last:border-b-0">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{item.products.name}</h4>
                        <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">₹{item.total_price.toFixed(2)}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-gray-600">
                    <span>Subtotal</span>
                    <span>₹{(order.total_amount - order.shipping_amount).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-gray-600">
                    <span>Shipping</span>
                    <span>{order.shipping_amount === 0 ? 'Free' : `₹${order.shipping_amount.toFixed(2)}`}</span>
                  </div>
                  <div className="flex justify-between text-xl font-bold text-gray-900 pt-3 border-t-2">
                    <span>Total</span>
                    <span className="text-blue-600">₹{order.total_amount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4">
              <button
                onClick={() => navigate(`/orders/${order.id}`)}
                className="flex-1 px-6 py-4 bg-blue-600 text-white rounded-xl font-semibold hover:bg-green-700 transition-all flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
              >
                Track Order
                <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => navigate('/products')}
                className="flex-1 px-6 py-4 bg-white text-gray-700 border-2 border-gray-300 rounded-xl font-semibold hover:bg-gray-50 transition-all"
              >
                Continue Shopping
              </button>
            </div>

            <div className="mt-8 p-4 bg-gray-50 rounded-xl text-center">
              <p className="text-sm text-gray-600">
                Order confirmation has been sent to <span className="font-semibold text-gray-900">{order.shipping_address.email}</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
