import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { ShoppingCart, Leaf, Package, Truck, Shield, Plus, Minus, Star } from 'lucide-react';
import { ReviewForm } from '../components/Reviews/ReviewForm';
import { ReviewsList } from '../components/Reviews/ReviewsList';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string;
  short_description: string;
  price: number;
  b2b_price: number;
  stock_quantity: number;
  is_organic_certified: boolean;
  tags: string[];
  weight: number;
  sku: string;
  average_rating: number;
  review_count: number;
  product_images?: Array<{
    image_url: string;
    is_primary: boolean;
  }>;
}

export function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [addingToCart, setAddingToCart] = useState(false);
  const [reviewRefresh, setReviewRefresh] = useState(0);

  useEffect(() => {
    if (id) {
      loadProduct();
    }
  }, [id]);

  const loadProduct = async () => {
    try {
      const { data: productData, error: productError } = await supabase
        .from('products')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (productError) throw productError;

      if (productData) {
        const { data: images } = await supabase
          .from('product_images')
          .select('image_url, is_primary, sort_order')
          .eq('product_id', id)
          .order('sort_order');

        setProduct({
          ...productData,
          product_images: images || []
        });
      } else {
        setProduct(null);
      }
    } catch (error) {
      console.error('Error loading product:', error);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!product) return;

    setAddingToCart(true);
    try {
      const { data: existingCart } = await supabase
        .from('cart_items')
        .select('*')
        .eq('user_id', user.id)
        .eq('product_id', product.id)
        .maybeSingle();

      if (existingCart) {
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: existingCart.quantity + quantity })
          .eq('id', existingCart.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('cart_items')
          .insert({
            user_id: user.id,
            product_id: product.id,
            quantity: quantity
          });

        if (error) throw error;
      }

      alert('Product added to cart!');
    } catch (error) {
      console.error('Error adding to cart:', error);
      alert('Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const buyNow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    await addToCart();
    navigate('/cart');
  };

  const decreaseQuantity = () => {
    if (quantity > 1) setQuantity(quantity - 1);
  };

  const increaseQuantity = () => {
    if (product && quantity < product.stock_quantity) {
      setQuantity(quantity + 1);
    }
  };

  const handleReviewSubmitted = () => {
    setReviewRefresh(prev => prev + 1);
    loadProduct();
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-5 h-5 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Product not found</h2>
          <button
            onClick={() => navigate('/products')}
            className="text-blue-600 hover:text-blue-700"
          >
            Back to Products
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-6 sm:py-8 lg:py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <button
          onClick={() => navigate('/products')}
          className="text-blue-600 hover:text-blue-700 mb-4 sm:mb-6 flex items-center gap-2 text-sm sm:text-base"
        >
          ← Back to Products
        </button>

        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 p-4 sm:p-6 lg:p-8">
            <div className="space-y-4">
              <div className="aspect-square bg-gradient-to-br from-blue-100 to-green-200 rounded-lg flex items-center justify-center overflow-hidden">
                {product.product_images && product.product_images.length > 0 ? (
                  <img
                    src={product.product_images[0].image_url}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Leaf className="w-40 h-40 text-blue-600 opacity-50" />
                )}
              </div>

              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  <span>SKU: {product.sku}</span>
                </div>
                {product.weight && (
                  <div className="flex items-center gap-2">
                    <span>Weight: {product.weight}g</span>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4 sm:space-y-6">
              <div>
                <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 mb-2">
                  <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">{product.name}</h1>
                  {product.is_organic_certified && (
                    <span className="inline-flex items-center gap-1 bg-blue-100 text-green-800 px-3 py-1 rounded-full text-xs sm:text-sm font-medium w-fit">
                      <Leaf className="w-3 h-3 sm:w-4 sm:h-4" />
                      Certified Organic
                    </span>
                  )}
                </div>

                {product.review_count > 0 && (
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-3">
                    {renderStars(Math.round(product.average_rating))}
                    <span className="text-sm sm:text-base text-gray-600">
                      {product.average_rating.toFixed(1)} ({product.review_count} {product.review_count === 1 ? 'review' : 'reviews'})
                    </span>
                  </div>
                )}

                {product.short_description && (
                  <p className="text-gray-600 text-base sm:text-lg mb-4">{product.short_description}</p>
                )}

                <div className="flex flex-wrap items-baseline gap-3 sm:gap-4 mb-4 sm:mb-6">
                  <span className="text-3xl sm:text-4xl font-bold text-blue-600">₹{product.price}</span>
                  {product.b2b_price && product.b2b_price < product.price && (
                    <span className="text-base sm:text-lg text-gray-500">
                      B2B: ₹{product.b2b_price}
                    </span>
                  )}
                </div>

                {product.tags && product.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-6">
                    {product.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="border-t pt-4 sm:pt-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-4 sm:mb-6">
                  <span className="text-gray-700 font-medium text-sm sm:text-base">Quantity:</span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={decreaseQuantity}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-blue-600 hover:text-blue-600 transition-colors"
                    >
                      <Minus className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                    <span className="text-lg sm:text-xl font-semibold w-10 sm:w-12 text-center">{quantity}</span>
                    <button
                      onClick={increaseQuantity}
                      className="w-9 h-9 sm:w-10 sm:h-10 rounded-full border-2 border-gray-300 flex items-center justify-center hover:border-blue-600 hover:text-blue-600 transition-colors"
                    >
                      <Plus className="w-3 h-3 sm:w-4 sm:h-4" />
                    </button>
                  </div>
                  <span className="text-xs sm:text-sm text-gray-500">
                    {product.stock_quantity} available
                  </span>
                </div>

                {product.stock_quantity > 0 ? (
                  <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                    <button
                      onClick={addToCart}
                      disabled={addingToCart}
                      className="flex-1 bg-blue-600 text-white py-3 sm:py-4 px-4 sm:px-6 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center justify-center gap-2 disabled:opacity-50 text-sm sm:text-base"
                    >
                      <ShoppingCart className="w-4 h-4 sm:w-5 sm:h-5" />
                      {addingToCart ? 'Adding...' : 'Add to Cart'}
                    </button>
                    <button
                      onClick={buyNow}
                      className="flex-1 bg-gray-900 text-white py-3 sm:py-4 px-4 sm:px-6 rounded-lg font-semibold hover:bg-gray-800 transition-colors text-sm sm:text-base"
                    >
                      Buy Now
                    </button>
                  </div>
                ) : (
                  <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm sm:text-base">
                    Out of Stock
                  </div>
                )}
              </div>

              <div className="border-t pt-6 space-y-4">
                <div className="flex items-center gap-3 text-gray-600">
                  <Truck className="w-5 h-5 text-blue-600" />
                  <span>Free shipping on orders above ₹500</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <span>100% Organic & Certified</span>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <Package className="w-5 h-5 text-blue-600" />
                  <span>Secure packaging & delivery</span>
                </div>
              </div>
            </div>
          </div>

          {product.description && (
            <div className="border-t p-4 sm:p-6 lg:p-8">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">Product Description</h2>
              <p className="text-sm sm:text-base text-gray-700 leading-relaxed whitespace-pre-line">
                {product.description}
              </p>
            </div>
          )}

          <div className="border-t p-4 sm:p-6 lg:p-8 space-y-6 sm:space-y-8">
            <ReviewForm productId={product.id} onReviewSubmitted={handleReviewSubmitted} />
            <ReviewsList productId={product.id} refresh={reviewRefresh} />
          </div>
        </div>
      </div>
    </div>
  );
}
