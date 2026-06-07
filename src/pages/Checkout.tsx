import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { MapPin, CreditCard, Loader, QrCode, Upload, X, Info } from 'lucide-react';

interface CartItem {
  id: string;
  product_id: string;
  quantity: number;
  products: {
    id: string;
    name: string;
    sku: string;
    price: number;
    b2b_price: number | null;
  };
}

interface QRPaymentSettings {
  id: string;
  qr_code_image_url: string;
  upi_id: string;
  bank_name: string;
  account_holder: string;
  account_number: string;
  ifsc_code: string;
  instructions: string;
  is_active: boolean;
}

declare global {
  interface Window {
    Razorpay: any;
  }
}

export function Checkout() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'razorpay' | 'cod' | 'qr'>('cod');
  const [qrSettings, setQrSettings] = useState<QRPaymentSettings | null>(null);
  const [paymentReference, setPaymentReference] = useState('');
  const [paymentScreenshot, setPaymentScreenshot] = useState<File | null>(null);
  const [paymentScreenshotUrl, setPaymentScreenshotUrl] = useState<string>('');
  const [uploadingScreenshot, setUploadingScreenshot] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [shippingDetails, setShippingDetails] = useState({
    name: profile?.full_name || '',
    email: user?.email || '',
    phone: profile?.phone || '',
    address: '',
    city: '',
    state: '',
    pincode: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadCart();
    loadRazorpayScript();
    loadQRSettings();
  }, [user]);

  const loadRazorpayScript = () => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
  };

  const loadQRSettings = async () => {
    try {
      const { data, error } = await supabase
        .from('qr_payment_settings')
        .select('*')
        .eq('is_active', true)
        .maybeSingle();

      if (!error && data) {
        setQrSettings(data);
      }
    } catch (error) {
      console.error('Error loading QR settings:', error);
    }
  };

  const loadCart = async () => {
    try {
      const { data, error } = await supabase
        .from('cart_items')
        .select(`
          id,
          product_id,
          quantity,
          products (
            id,
            name,
            sku,
            price,
            b2b_price
          )
        `)
        .eq('user_id', user!.id);

      if (error) throw error;
      setCartItems(data as any || []);
    } catch (error) {
      console.error('Error loading cart:', error);
    } finally {
      setLoading(false);
    }
  };

  const getItemPrice = (item: CartItem) => {
    if (profile?.role === 'b2b_client' && item.products.b2b_price) {
      return item.products.b2b_price;
    }
    return item.products.price;
  };

  const calculateTotal = () => {
    const subtotal = cartItems.reduce((sum, item) => {
      return sum + (getItemPrice(item) * item.quantity);
    }, 0);
    const shipping = subtotal > 500 ? 0 : 50;
    return { subtotal, shipping, total: subtotal + shipping };
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setShippingDetails({
      ...shippingDetails,
      [e.target.name]: e.target.value
    });
  };

  const handleScreenshotSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB');
      return;
    }

    setPaymentScreenshot(file);
    setUploadingScreenshot(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `payment-proof/${user!.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('product-images')
        .getPublicUrl(fileName);

      setPaymentScreenshotUrl(publicUrl);
    } catch (error) {
      console.error('Error uploading screenshot:', error);
      alert('Failed to upload screenshot. Please try again.');
      setPaymentScreenshot(null);
      setPaymentScreenshotUrl('');
    } finally {
      setUploadingScreenshot(false);
    }
  };

  const removeScreenshot = () => {
    setPaymentScreenshot(null);
    setPaymentScreenshotUrl('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const createOrder = async () => {
    const { subtotal, shipping, total } = calculateTotal();

    const orderData: any = {
      user_id: user!.id,
      order_number: `ESSE-${Date.now()}`,
      customer_type: profile?.role === 'b2b_client' ? 'b2b' : 'b2c',
      status: 'pending',
      subtotal: subtotal,
      total_amount: total,
      shipping_amount: shipping,
      tax_amount: 0,
      discount_amount: 0,
      shipping_address: JSON.stringify(shippingDetails),
      payment_method: paymentMethod,
      payment_status: 'pending'
    };

    if (paymentMethod === 'qr') {
      orderData.payment_reference = paymentReference || null;
      orderData.payment_screenshot_url = paymentScreenshotUrl || null;
    }

    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert(orderData)
      .select()
      .single();

    if (orderError) throw orderError;

    const orderItems = cartItems.map(item => ({
      order_id: order.id,
      product_id: item.products.id,
      product_name: item.products.name,
      sku: item.products.sku,
      quantity: item.quantity,
      unit_price: getItemPrice(item),
      total_price: getItemPrice(item) * item.quantity
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItems);

    if (itemsError) throw itemsError;

    return order;
  };

  const handlePayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (cartItems.length === 0) {
      alert('Your cart is empty');
      return;
    }

    if (!shippingDetails.name || !shippingDetails.phone || !shippingDetails.address ||
        !shippingDetails.city || !shippingDetails.state || !shippingDetails.pincode) {
      alert('Please fill all shipping details');
      return;
    }

    if (paymentMethod === 'qr' && !paymentReference.trim()) {
      alert('Please enter the payment transaction reference number');
      return;
    }

    setProcessing(true);

    try {
      const order = await createOrder();

      if (paymentMethod === 'cod') {
        await supabase
          .from('orders')
          .update({
            payment_status: 'pending',
            status: 'confirmed'
          })
          .eq('id', order.id);

        await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', user!.id);

        navigate(`/order-confirmation/${order.id}`);
      } else if (paymentMethod === 'qr') {
        await supabase
          .from('orders')
          .update({
            payment_status: 'pending_verification',
            status: 'pending'
          })
          .eq('id', order.id);

        await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', user!.id);

        navigate(`/order-confirmation/${order.id}`);
      } else {
        handleRazorpayPayment(order);
      }
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Failed to create order. Please try again.');
      setProcessing(false);
    }
  };

  const handleRazorpayPayment = async (order: any) => {
    try {
      const { subtotal, shipping, total } = calculateTotal();
      const razorpayKeyId = import.meta.env.VITE_RAZORPAY_KEY_ID;

      if (!razorpayKeyId) {
        alert('Payment gateway not configured. Please contact support.');
        setProcessing(false);
        return;
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-razorpay-order`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: Math.round(total * 100),
            order_id: order.id,
          }),
        }
      );

      const data = await response.json();

      if (!data.id) {
        alert('Failed to initiate payment');
        setProcessing(false);
        return;
      }

      const options = {
        key: razorpayKeyId,
        amount: Math.round(total * 100),
        currency: 'INR',
        name: 'ESSE',
        description: `Order #${order.order_number}`,
        order_id: data.id,
        handler: async (response: any) => {
          try {
            const verifyResponse = await fetch(
              `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/verify-razorpay-payment`,
              {
                method: 'POST',
                headers: {
                  'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`,
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature,
                  order_id: order.id,
                }),
              }
            );

            const verifyData = await verifyResponse.json();

            if (verifyData.success) {
              await supabase
                .from('cart_items')
                .delete()
                .eq('user_id', user!.id);

              navigate(`/order-confirmation/${order.id}`);
            } else {
              alert('Payment verification failed');
              setProcessing(false);
            }
          } catch (error) {
            console.error('Verification error:', error);
            alert('Payment verification failed');
            setProcessing(false);
          }
        },
        modal: {
          ondismiss: async () => {
            await supabase
              .from('orders')
              .update({ status: 'cancelled', payment_status: 'failed' })
              .eq('id', order.id);
            setProcessing(false);
            alert('Payment cancelled');
          },
        },
        prefill: {
          name: shippingDetails.name,
          email: shippingDetails.email,
          contact: shippingDetails.phone,
        },
        theme: {
          color: '#2563eb',
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.open();
    } catch (error) {
      console.error('Payment error:', error);
      alert('Failed to process payment');
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Your cart is empty</h2>
          <button
            onClick={() => navigate('/products')}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-green-700"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  const { subtotal, shipping, total } = calculateTotal();

  return (
    <div className="min-h-screen bg-gray-50 py-6 sm:py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">Checkout</h1>

        <div className="grid lg:grid-cols-3 gap-6 sm:gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handlePayment} className="space-y-4 sm:space-y-6">
              <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <MapPin className="w-4 h-4 sm:w-5 sm:h-5" />
                  Shipping Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                    <input type="text" name="name" value={shippingDetails.name} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                    <input type="tel" name="phone" value={shippingDetails.phone} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <input type="email" name="email" value={shippingDetails.email} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                    <input type="text" name="address" value={shippingDetails.address} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                    <input type="text" name="city" value={shippingDetails.city} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">State *</label>
                    <input type="text" name="state" value={shippingDetails.state} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">PIN Code *</label>
                    <input type="text" name="pincode" value={shippingDetails.pincode} onChange={handleInputChange} required pattern="[0-9]{6}" className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-3 sm:mb-4 flex items-center gap-2">
                  <CreditCard className="w-4 h-4 sm:w-5 sm:h-5" />
                  Payment Method
                </h2>

                <div className="space-y-3">
                  <label className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${paymentMethod === 'cod' ? 'border-blue-600 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'}`}>
                    <input type="radio" name="paymentMethod" value="cod" checked={paymentMethod === 'cod'} onChange={(e) => setPaymentMethod(e.target.value as 'cod')} className="w-4 h-4 text-blue-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Cash on Delivery</p>
                      <p className="text-sm text-gray-600">Pay when you receive your order</p>
                    </div>
                  </label>

                  <label className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${paymentMethod === 'razorpay' ? 'border-blue-600 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'}`}>
                    <input type="radio" name="paymentMethod" value="razorpay" checked={paymentMethod === 'razorpay'} onChange={(e) => setPaymentMethod(e.target.value as 'razorpay')} className="w-4 h-4 text-blue-600" />
                    <CreditCard className="w-6 h-6 text-gray-600" />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900">Online Payment</p>
                      <p className="text-sm text-gray-600">Credit/Debit Card, UPI, Net Banking</p>
                    </div>
                  </label>

                  {qrSettings && qrSettings.qr_code_image_url && (
                    <label className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-all ${paymentMethod === 'qr' ? 'border-blue-600 bg-blue-50' : 'border-gray-300 bg-white hover:border-gray-400'}`}>
                      <input type="radio" name="paymentMethod" value="qr" checked={paymentMethod === 'qr'} onChange={(e) => setPaymentMethod(e.target.value as 'qr')} className="w-4 h-4 text-blue-600" />
                      <QrCode className="w-6 h-6 text-gray-600" />
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">QR Code / UPI Payment</p>
                        <p className="text-sm text-gray-600">Scan QR code and pay via any UPI app</p>
                      </div>
                    </label>
                  )}
                </div>
              </div>

              {paymentMethod === 'qr' && qrSettings && (
                <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 space-y-6">
                  <h2 className="text-lg sm:text-xl font-bold text-gray-900 flex items-center gap-2">
                    <QrCode className="w-5 h-5" />
                    Scan & Pay
                  </h2>

                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
                    <Info className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-amber-800">
                      <p className="font-semibold mb-1">Important Instructions</p>
                      <p>{qrSettings.instructions || 'Scan the QR code and pay the exact amount. Enter the transaction reference number below.'}</p>
                      <p className="mt-2 font-medium">Your order will be confirmed after admin verifies your payment.</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-center gap-4">
                    <div className="bg-white border-2 border-gray-200 rounded-xl p-4 shadow-sm">
                      <img
                        src={qrSettings.qr_code_image_url}
                        alt="Payment QR Code"
                        className="w-56 h-56 object-contain"
                      />
                    </div>
                    <p className="text-sm text-gray-500">Scan this QR code with any UPI app</p>
                  </div>

                  {(qrSettings.upi_id || qrSettings.bank_name) && (
                    <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                      <h3 className="font-semibold text-gray-900 text-sm">Payment Details</h3>
                      {qrSettings.upi_id && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">UPI ID</span>
                          <span className="font-mono font-medium text-gray-900">{qrSettings.upi_id}</span>
                        </div>
                      )}
                      {qrSettings.account_holder && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Account Holder</span>
                          <span className="font-medium text-gray-900">{qrSettings.account_holder}</span>
                        </div>
                      )}
                      {qrSettings.bank_name && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Bank</span>
                          <span className="font-medium text-gray-900">{qrSettings.bank_name}</span>
                        </div>
                      )}
                      {qrSettings.account_number && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Account No.</span>
                          <span className="font-mono font-medium text-gray-900">{qrSettings.account_number}</span>
                        </div>
                      )}
                      {qrSettings.ifsc_code && (
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">IFSC</span>
                          <span className="font-mono font-medium text-gray-900">{qrSettings.ifsc_code}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-sm pt-2 border-t border-gray-200">
                        <span className="text-gray-600 font-semibold">Amount to Pay</span>
                        <span className="font-bold text-lg text-blue-600">₹{total.toFixed(2)}</span>
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Transaction Reference Number *
                    </label>
                    <input
                      type="text"
                      value={paymentReference}
                      onChange={(e) => setPaymentReference(e.target.value)}
                      placeholder="Enter UPI transaction ID / reference number"
                      required
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">Enter the transaction ID from your UPI app after payment</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Payment Screenshot (Optional)
                    </label>
                    {paymentScreenshotUrl ? (
                      <div className="relative inline-block">
                        <img
                          src={paymentScreenshotUrl}
                          alt="Payment screenshot"
                          className="w-32 h-32 object-cover rounded-lg border border-gray-200"
                        />
                        <button
                          type="button"
                          onClick={removeScreenshot}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ) : (
                      <div
                        onClick={() => fileInputRef.current?.click()}
                        className="flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                      >
                        {uploadingScreenshot ? (
                          <Loader className="w-6 h-6 text-blue-600 animate-spin" />
                        ) : (
                          <>
                            <Upload className="w-6 h-6 text-gray-400" />
                            <p className="text-sm text-gray-500 mt-1">Upload screenshot</p>
                          </>
                        )}
                      </div>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleScreenshotSelect}
                      className="hidden"
                    />
                    <p className="text-xs text-gray-500 mt-1">Upload a screenshot of the payment confirmation (max 5MB)</p>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={processing || uploadingScreenshot}
                className="w-full bg-blue-600 text-white py-3 sm:py-4 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2 text-sm sm:text-base"
              >
                {processing ? (
                  <>
                    <Loader className="w-5 h-5 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {paymentMethod === 'cod' && 'Place Order'}
                    {paymentMethod === 'razorpay' && `Pay ₹${total.toFixed(2)}`}
                    {paymentMethod === 'qr' && `Submit Payment Proof`}
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-md p-6 sticky top-4">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Order Summary</h2>

              <div className="space-y-3 mb-4">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex justify-between text-sm">
                    <span className="text-gray-600">
                      {item.products.name} x {item.quantity}
                    </span>
                    <span className="font-semibold">
                      ₹{(getItemPrice(item) * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="border-t pt-4 space-y-2">
                <div className="flex justify-between text-gray-600">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Shipping</span>
                  <span>{shipping === 0 ? 'Free' : `₹${shipping.toFixed(2)}`}</span>
                </div>
                {shipping === 0 && (
                  <p className="text-xs text-blue-600">Free shipping on orders above ₹500</p>
                )}
                <div className="border-t pt-2">
                  <div className="flex justify-between text-lg font-bold text-gray-900">
                    <span>Total</span>
                    <span>₹{total.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
