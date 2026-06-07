import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit, Trash2, Loader } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock_quantity: number;
  is_active: boolean;
  is_featured: boolean;
  sku: string;
  category_id: string | null;
  image_url?: string | null;
  product_images?: Array<{
    id: string;
    image_url: string;
    is_primary: boolean;
    sort_order: number;
  }>;
}

interface ProductImage {
  id: string;
  product_id: string;
  image_url: string;
  sort_order: number;
  is_primary: boolean;
}

export function ProductManagement() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    description: '',
    short_description: '',
    price: '',
    cost_price: '',
    b2b_price: '',
    stock_quantity: '',
    low_stock_threshold: '10',
    sku: '',
    category_id: '',
    is_active: true,
    is_featured: false,
    is_organic_certified: true,
    weight: '',
    tags: ''
  });

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);

  useEffect(() => {
    loadProducts();
    loadCategories();

    const refreshInterval = setInterval(async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) {
        console.warn('Session expired, please refresh');
      }
    }, 60000);

    return () => clearInterval(refreshInterval);
  }, []);

  const loadProducts = async () => {
    try {
      const { data: products, error } = await supabase
        .from('products')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;

      if (products && products.length > 0) {
        const productIds = products.map(p => p.id);
        const { data: images } = await supabase
          .from('product_images')
          .select('id, product_id, image_url, is_primary, sort_order')
          .in('product_id', productIds)
          .order('sort_order');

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
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('*')
      .eq('is_active', true)
      .order('name');
    setCategories(data || []);
  };

  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  };

  const extractTags = (productName: string, aiResponse: string): string => {
    const commonTags = ['organic', 'natural', 'fresh', 'pure', 'healthy', 'vegan', 'gluten-free'];
    const foundTags = commonTags.filter(tag =>
      productName.toLowerCase().includes(tag) || aiResponse.toLowerCase().includes(tag)
    );

    const nameWords = productName.toLowerCase().split(/\s+/).filter(w => w.length > 3);
    return [...new Set([...foundTags, ...nameWords])].slice(0, 5).join(', ');
  };

  const analyzeProductByName = async (name: string) => {
    if (name.length < 3) return;

    setAiAnalyzing(true);
    try {
      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/ai-assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
        },
        body: JSON.stringify({
          message: `Generate a product description for: ${name}. Write 2-3 detailed sentences about the product's benefits, uses, and features. Include estimated price in INR (₹), weight in grams if applicable, and mention relevant qualities like organic, natural, pure, healthy, etc.`,
          userRole: 'admin'
        })
      });

      const result = await response.json();
      console.log('AI Response:', result);

      if (result && result.message) {
        const aiResponse = result.message;

        const priceMatch = aiResponse.match(/₹\s*(\d+)/);
        const weightMatch = aiResponse.match(/(\d+)\s*g/i);

        const sentences = aiResponse.split(/[.!?]+/).filter((s: string) => s.trim().length > 10);

        setFormData(prev => ({
          ...prev,
          description: sentences.slice(0, 3).join('. ').trim() + '.' || prev.description,
          short_description: sentences[0]?.trim() + '.' || prev.short_description,
          price: priceMatch ? priceMatch[1] : prev.price,
          weight: weightMatch ? weightMatch[1] : prev.weight,
          tags: extractTags(name, aiResponse)
        }));
      }
    } catch (error) {
      console.error('AI analysis error:', error);
    } finally {
      setAiAnalyzing(false);
    }
  };

  const analyzeImageWithAI = async (file: File) => {
    setAiAnalyzing(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append('image', file);

      const response = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/analyze-product-image`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
        },
        body: formDataToSend
      });

      const result = await response.json();

      if (result.success) {
        setFormData(prev => ({
          ...prev,
          name: result.name || prev.name,
          description: result.description || prev.description,
          short_description: result.short_description || prev.short_description,
          tags: result.tags ? result.tags.join(', ') : prev.tags,
          slug: result.name ? generateSlug(result.name) : prev.slug
        }));
      }
    } catch (error) {
      console.error('AI analysis error:', error);
    } finally {
      setAiAnalyzing(false);
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
      analyzeImageWithAI(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await supabase.auth.getSession();
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        alert('Your session has expired. Please refresh the page and log in again.');
        setLoading(false);
        return;
      }
      let imageUrl: string | null = null;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
        const filePath = `${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(filePath, imageFile, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) {
          console.error('Upload error:', uploadError);
          throw uploadError;
        }

        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(filePath);

        imageUrl = publicUrl;
      }

      const productData = {
        name: formData.name,
        slug: formData.slug,
        description: formData.description,
        short_description: formData.short_description,
        price: parseFloat(formData.price),
        cost_price: formData.cost_price ? parseFloat(formData.cost_price) : null,
        b2b_price: formData.b2b_price ? parseFloat(formData.b2b_price) : null,
        stock_quantity: parseInt(formData.stock_quantity),
        low_stock_threshold: parseInt(formData.low_stock_threshold),
        sku: formData.sku,
        category_id: formData.category_id || null,
        is_active: formData.is_active,
        is_featured: formData.is_featured,
        is_organic_certified: formData.is_organic_certified,
        weight: formData.weight ? parseFloat(formData.weight) : null,
        tags: formData.tags ? formData.tags.split(',').map(t => t.trim()) : [],
        created_by: user?.id
      };

      let productId: string;

      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);

        if (error) throw error;
        productId = editingProduct.id;

        if (imageUrl) {
          const { data: existingImages } = await supabase
            .from('product_images')
            .select('id, image_url')
            .eq('product_id', productId);

          if (existingImages && existingImages.length > 0) {
            for (const img of existingImages) {
              const filePath = img.image_url.split('/').pop();
              if (filePath) {
                await supabase.storage
                  .from('product-images')
                  .remove([filePath]);
              }
            }

            await supabase
              .from('product_images')
              .delete()
              .eq('product_id', productId);
          }

          await supabase.from('product_images').insert({
            product_id: productId,
            image_url: imageUrl,
            sort_order: 1,
            is_primary: true
          });
        }
      } else {
        const { data, error } = await supabase
          .from('products')
          .insert(productData)
          .select()
          .single();

        if (error) throw error;
        productId = data.id;

        if (imageUrl) {
          await supabase.from('product_images').insert({
            product_id: productId,
            image_url: imageUrl,
            sort_order: 1,
            is_primary: true
          });
        }

        await fetch(`${import.meta.env.VITE_SUPABASE_URL}/functions/v1/post-to-social-media`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${import.meta.env.VITE_SUPABASE_ANON_KEY}`
          },
          body: JSON.stringify({
            productId,
            productName: formData.name,
            productDescription: formData.short_description,
            price: formData.price
          })
        });
      }

      await supabase.from('crm_activities').insert({
        user_id: user?.id,
        activity_type: editingProduct ? 'update' : 'create',
        entity_type: 'product',
        entity_id: productId,
        description: `${editingProduct ? 'Updated' : 'Created'} product: ${formData.name}`
      });

      resetForm();
      await loadProducts();
      setShowModal(false);
    } catch (error: any) {
      console.error('Error saving product:', error);

      if (error.message?.includes('JWT') || error.message?.includes('session') || error.message?.includes('auth')) {
        alert('Your session has expired. Please refresh the page and log in again.');
      } else if (error.code === 'PGRST301') {
        alert('Authentication error. Please refresh the page and try again.');
      } else {
        alert(`Failed to save product: ${error.message || 'Please try again.'}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      slug: product.slug,
      description: product.description || '',
      short_description: '',
      price: product.price.toString(),
      cost_price: '',
      b2b_price: '',
      stock_quantity: product.stock_quantity.toString(),
      low_stock_threshold: '10',
      sku: product.sku,
      category_id: product.category_id || '',
      is_active: product.is_active,
      is_featured: product.is_featured,
      is_organic_certified: true,
      weight: '',
      tags: ''
    });

    if (product.image_url) {
      setImagePreview(product.image_url);
    } else {
      const { data: images } = await supabase
        .from('product_images')
        .select('image_url')
        .eq('product_id', product.id)
        .eq('is_primary', true)
        .maybeSingle();

      if (images) {
        setImagePreview(images.image_url);
      }
    }

    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this product?')) return;

    try {
      const { error } = await supabase.from('products').delete().eq('id', id);
      if (error) throw error;
      loadProducts();
    } catch (error) {
      console.error('Error deleting product:', error);
    }
  };

  const toggleActive = async (id: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('products')
        .update({ is_active: !currentStatus })
        .eq('id', id);

      if (error) throw error;
      loadProducts();
    } catch (error) {
      console.error('Error updating product status:', error);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      slug: '',
      description: '',
      short_description: '',
      price: '',
      cost_price: '',
      b2b_price: '',
      stock_quantity: '',
      low_stock_threshold: '10',
      sku: '',
      category_id: '',
      is_active: true,
      is_featured: false,
      is_organic_certified: true,
      weight: '',
      tags: ''
    });
    setEditingProduct(null);
    setImageFile(null);
    setImagePreview(null);
    setAiAnalyzing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-900">Product Management</h1>
        <button
          onClick={() => {
            resetForm();
            setShowModal(true);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Add Product
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Product
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  SKU
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Price
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Stock
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {products.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      {product.product_images && product.product_images.length > 0 ? (
                        <img
                          src={product.product_images[0].image_url}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded"
                        />
                      ) : (
                        <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                          <span className="text-gray-400 text-xs">No img</span>
                        </div>
                      )}
                      <div className="text-sm font-medium text-gray-900">{product.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {product.sku}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    ₹{product.price}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm ${product.stock_quantity < 10 ? 'text-red-600 font-semibold' : 'text-gray-900'}`}>
                      {product.stock_quantity}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => toggleActive(product.id, product.is_active)}
                      className={`px-2 py-1 text-xs rounded-full ${
                        product.is_active
                          ? 'bg-blue-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {product.is_active ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => handleEdit(product)}
                      className="text-blue-600 hover:text-blue-900 mr-4"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="text-red-600 hover:text-red-900"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6">
            <h2 className="text-2xl font-bold mb-4">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Image (AI will analyze and fill details)
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                />
                {imagePreview && (
                  <div className="mt-3">
                    <img src={imagePreview} alt="Preview" className="w-32 h-32 object-cover rounded-lg" />
                  </div>
                )}
                {aiAnalyzing && (
                  <p className="text-sm text-blue-600 mt-1 flex items-center gap-2">
                    <Loader className="w-4 h-4 animate-spin" />
                    AI is analyzing the image...
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Product Name *
                  {aiAnalyzing && <span className="text-blue-600 text-xs ml-2">(AI is analyzing...)</span>}
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value, slug: generateSlug(e.target.value), sku: formData.sku || `ESSE-${generateSlug(e.target.value).toUpperCase()}` })}
                    required
                    placeholder="Type product name (e.g., Cinnamon Extract CO2, Vanilla Extract CO2)"
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    type="button"
                    onClick={() => formData.name.length >= 3 && analyzeProductByName(formData.name)}
                    disabled={aiAnalyzing || formData.name.length < 3}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                  >
                    {aiAnalyzing ? <Loader className="w-4 h-4 animate-spin" /> : '✨'}
                    Generate
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Click "Generate" to auto-fill description and pricing with AI
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">SKU *</label>
                  <input
                    type="text"
                    value={formData.sku}
                    onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">B2B Price (₹)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.b2b_price}
                    onChange={(e) => setFormData({ ...formData, b2b_price: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock *</label>
                  <input
                    type="number"
                    value={formData.stock_quantity}
                    onChange={(e) => setFormData({ ...formData, stock_quantity: e.target.value })}
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags (comma-separated)</label>
                <input
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="organic, natural, vegan"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-4">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">Active</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.is_featured}
                    onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">Featured</span>
                </label>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={formData.is_organic_certified}
                    onChange={(e) => setFormData({ ...formData, is_organic_certified: e.target.checked })}
                    className="rounded"
                  />
                  <span className="text-sm text-gray-700">Organic Certified</span>
                </label>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading || aiAnalyzing}
                  className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:opacity-50"
                >
                  {loading ? 'Saving...' : editingProduct ? 'Update' : 'Create'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
