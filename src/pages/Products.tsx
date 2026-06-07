import { useEffect, useState, useRef } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { Search, Leaf, X, CheckCircle, ArrowRight } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  price: number;
  description: string | null;
  stock_quantity: number;
  is_organic_certified: boolean;
  tags: string[] | null;
  product_images?: Array<{
    image_url: string;
    is_primary: boolean;
  }>;
}

export function Products() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(() => searchParams.get('category') || '');
  const [categories, setCategories] = useState<any[]>([]);
  const loadRequestIdRef = useRef(0);

  useEffect(() => {
    const categoryParam = searchParams.get('category') || '';
    if (categoryParam !== selectedCategory) {
      setSelectedCategory(categoryParam);
    }
  }, [searchParams, selectedCategory]);

  useEffect(() => {
    const loadCategories = async () => {
      const { data } = await supabase
        .from('categories')
        .select('*')
        .eq('is_active', true)
        .order('name');
      setCategories(data || []);
    };
    loadCategories();
  }, []);

  useEffect(() => {
    const currentRequestId = ++loadRequestIdRef.current;

    const loadProducts = async () => {
      try {
        setLoading(true);

        let query = supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (selectedCategory && selectedCategory.trim() !== '') {
          query = query.eq('category_id', selectedCategory);
        }

        if (searchQuery && searchQuery.trim() !== '') {
          query = query.ilike('name', `%${searchQuery}%`);
        }

        const { data: products, error } = await query;

        if (error) throw error;

        if (currentRequestId !== loadRequestIdRef.current) {
          return;
        }

        if (products && products.length > 0) {
          const productIds = products.map(p => p.id);
          const { data: images } = await supabase
            .from('product_images')
            .select('product_id, image_url, is_primary, sort_order')
            .in('product_id', productIds)
            .order('sort_order');

          if (currentRequestId !== loadRequestIdRef.current) {
            return;
          }

          const productsWithImages = products.map(product => ({
            ...product,
            product_images: images?.filter(img => img.product_id === product.id) || []
          }));

          setProducts(productsWithImages);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error('Error loading products:', error);
      } finally {
        if (currentRequestId === loadRequestIdRef.current) {
          setLoading(false);
        }
      }
    };

    loadProducts();
  }, [selectedCategory, searchQuery]);

  const currentCategory = categories.find(cat => cat.id === selectedCategory);

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    navigate('/products');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white via-gray-50 to-white">
      <div className="bg-gradient-to-br from-blue-600 via-green-500 to-green-600 text-white py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/10"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center">
            <span className="inline-block px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-full text-sm font-bold mb-6 tracking-wide">
              {currentCategory ? 'CATEGORY' : 'OUR COLLECTION'}
            </span>
            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black mb-6 leading-tight">
              {currentCategory ? currentCategory.name : 'Our Products'}
            </h1>
            <p className="text-xl sm:text-2xl text-blue-50 max-w-3xl mx-auto leading-relaxed font-medium">
              {currentCategory
                ? currentCategory.description || `Explore premium products in ${currentCategory.name}`
                : 'Discover our complete collection of premium organic products'}
            </p>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="bg-white rounded-3xl shadow-2xl p-6 sm:p-8 border border-gray-100">
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative group">
              <Search className="absolute left-6 top-1/2 transform -translate-y-1/2 text-gray-400 w-6 h-6 group-focus-within:text-blue-600 transition-colors" />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-16 pr-6 py-5 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none text-base transition-all bg-gray-50 hover:bg-white font-medium"
              />
            </div>

            <div className="lg:w-80">
              <select
                value={selectedCategory}
                onChange={(e) => {
                  const newCategory = e.target.value;
                  if (newCategory) {
                    navigate(`/products?category=${newCategory}`);
                  } else {
                    navigate('/products');
                  }
                }}
                className="w-full px-6 py-5 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none text-base appearance-none bg-gray-50 hover:bg-white cursor-pointer transition-all font-medium"
              >
                <option value="">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {(searchQuery || selectedCategory) && (
              <button
                onClick={clearFilters}
                className="px-6 py-5 bg-red-50 text-red-600 rounded-2xl font-bold hover:bg-red-100 transition-all flex items-center gap-3 whitespace-nowrap"
              >
                <X className="w-5 h-5" />
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-32">
            <div className="animate-spin rounded-full h-20 w-20 border-4 border-blue-200 border-t-green-600 mb-8"></div>
            <p className="text-gray-600 text-xl font-medium">Loading amazing products...</p>
          </div>
        ) : products.length > 0 ? (
          <>
            <div className="mb-12 flex items-center justify-between">
              <p className="text-gray-600 text-lg font-medium">
                <span className="text-blue-600 font-black text-2xl">{products.length}</span> products found
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {products.map((product, idx) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="group relative bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border border-gray-100"
                  style={{ animationDelay: `${idx * 50}ms` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400/0 to-green-600/0 group-hover:from-blue-400/10 group-hover:to-green-600/10 transition-all duration-500 z-10 pointer-events-none"></div>

                  <div className="relative h-72 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
                    {product.product_images && product.product_images.length > 0 ? (
                      <img
                        src={product.product_images[0].image_url}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Leaf className="w-24 h-24 text-green-300" />
                      </div>
                    )}
                    {product.is_organic_certified && (
                      <div className="absolute top-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-full text-xs font-black shadow-lg flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        CERTIFIED
                      </div>
                    )}
                    {product.stock_quantity > 0 ? (
                      <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm text-blue-600 px-4 py-2 rounded-full text-xs font-black shadow-lg">
                        IN STOCK
                      </div>
                    ) : (
                      <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm text-red-600 px-4 py-2 rounded-full text-xs font-black shadow-lg">
                        OUT OF STOCK
                      </div>
                    )}
                  </div>

                  <div className="p-8 relative z-20">
                    <h3 className="font-black text-2xl mb-3 text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 min-h-[3.5rem]">
                      {product.name}
                    </h3>
                    {product.description && (
                      <p className="text-gray-600 text-base mb-6 line-clamp-2 leading-relaxed">
                        {product.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                      <span className="text-3xl font-black text-blue-600">
                        ₹{product.price}
                      </span>
                      <span className="text-blue-600 font-black group-hover:translate-x-2 transition-transform flex items-center gap-2">
                        VIEW
                        <ArrowRight className="w-5 h-5" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-32">
            <div className="mb-8">
              <Leaf className="w-32 h-32 text-gray-200 mx-auto" />
            </div>
            <h3 className="text-4xl font-black text-gray-900 mb-4">No Products Found</h3>
            <p className="text-gray-500 text-xl mb-12 max-w-md mx-auto">
              We couldn't find any products matching your criteria
            </p>
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-3 px-10 py-5 bg-blue-600 text-white rounded-2xl font-black hover:bg-green-700 hover:shadow-2xl transition-all hover:scale-105 text-lg"
            >
              <X className="w-6 h-6" />
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
