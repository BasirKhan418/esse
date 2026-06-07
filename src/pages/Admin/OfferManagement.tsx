import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Tag, Plus, Edit, Trash2, X, Search } from 'lucide-react';

interface Offer {
  id: string;
  title: string;
  description: string;
  discount_type: string;
  discount_value: number;
  minimum_purchase: number;
  applicable_to: string;
  target_ids: string[];
  start_date: string;
  end_date: string;
  is_active: boolean;
  usage_limit: number;
  usage_count: number;
  created_at: string;
}

interface Category {
  id: string;
  name: string;
}

interface Product {
  id: string;
  name: string;
  category_id: string;
}

export function OfferManagement() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingOffer, setEditingOffer] = useState<Offer | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    discount_type: 'percentage',
    discount_value: 0,
    minimum_purchase: 0,
    applicable_to: 'all',
    target_ids: [] as string[],
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    is_active: true,
    usage_limit: 0,
    offer_code: ''
  });

  const generateOfferCode = () => {
    const prefix = formData.title.substring(0, 4).toUpperCase().replace(/[^A-Z]/g, '') || 'ESSE';
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    return `${prefix}${random}`;
  };

  useEffect(() => {
    loadOffers();
    loadCategories();
    loadProducts();
  }, []);

  useEffect(() => {
    if (formData.applicable_to === 'category' && formData.target_ids.length > 0) {
      const filtered = products.filter(p => formData.target_ids.includes(p.category_id));
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [formData.applicable_to, formData.target_ids, products]);

  const loadOffers = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('offers')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOffers(data || []);
    } catch (error) {
      console.error('Error loading offers:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    const { data } = await supabase
      .from('categories')
      .select('id, name')
      .eq('is_active', true)
      .order('name');
    setCategories(data || []);
  };

  const loadProducts = async () => {
    const { data } = await supabase
      .from('products')
      .select('id, name, category_id')
      .eq('is_active', true)
      .order('name');
    setProducts(data || []);
    setFilteredProducts(data || []);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingOffer) {
        const { error } = await supabase
          .from('offers')
          .update(formData)
          .eq('id', editingOffer.id);

        if (error) throw error;

        await supabase.from('crm_activities').insert({
          activity_type: 'offer_updated',
          entity_type: 'offer',
          entity_id: editingOffer.id,
          description: `Offer "${formData.title}" updated`,
          metadata: formData
        });
      } else {
        const { error } = await supabase
          .from('offers')
          .insert([formData]);

        if (error) throw error;

        await supabase.from('crm_activities').insert({
          activity_type: 'offer_created',
          entity_type: 'offer',
          description: `New offer "${formData.title}" created`,
          metadata: formData
        });
      }

      resetForm();
      loadOffers();
    } catch (error) {
      console.error('Error saving offer:', error);
    }
  };

  const deleteOffer = async (id: string) => {
    if (!confirm('Are you sure you want to delete this offer?')) return;

    try {
      const { error } = await supabase
        .from('offers')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await supabase.from('crm_activities').insert({
        activity_type: 'offer_deleted',
        entity_type: 'offer',
        entity_id: id,
        description: 'Offer deleted'
      });

      loadOffers();
    } catch (error) {
      console.error('Error deleting offer:', error);
    }
  };

  const editOffer = (offer: Offer) => {
    setEditingOffer(offer);
    setFormData({
      title: offer.title,
      description: offer.description,
      discount_type: offer.discount_type,
      discount_value: offer.discount_value,
      minimum_purchase: offer.minimum_purchase,
      applicable_to: offer.applicable_to,
      target_ids: offer.target_ids || [],
      start_date: offer.start_date.split('T')[0],
      end_date: offer.end_date ? offer.end_date.split('T')[0] : '',
      is_active: offer.is_active,
      usage_limit: offer.usage_limit,
      offer_code: (offer as any).offer_code || ''
    });
    setShowForm(true);
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      discount_type: 'percentage',
      discount_value: 0,
      minimum_purchase: 0,
      applicable_to: 'all',
      target_ids: [],
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      is_active: true,
      usage_limit: 0,
      offer_code: ''
    });
    setEditingOffer(null);
    setShowForm(false);
  };

  const filteredOffers = offers.filter(offer => {
    const matchesSearch = offer.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         offer.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' ||
                         (statusFilter === 'active' && offer.is_active) ||
                         (statusFilter === 'inactive' && !offer.is_active);
    return matchesSearch && matchesStatus;
  });

  const getTargetNames = (offer: Offer) => {
    if (!offer.target_ids || offer.target_ids.length === 0) return 'All';

    if (offer.applicable_to === 'category') {
      return categories
        .filter(c => offer.target_ids.includes(c.id))
        .map(c => c.name)
        .join(', ');
    }

    if (offer.applicable_to === 'product') {
      return products
        .filter(p => offer.target_ids.includes(p.id))
        .map(p => p.name)
        .join(', ');
    }

    return 'All';
  };

  const toggleOfferStatus = async (offer: Offer) => {
    try {
      const { error } = await supabase
        .from('offers')
        .update({ is_active: !offer.is_active })
        .eq('id', offer.id);

      if (error) throw error;
      loadOffers();
    } catch (error) {
      console.error('Error toggling offer status:', error);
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
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Offers & Promotions</h1>
          <p className="text-gray-600 mt-1">Create and manage promotional offers and discounts</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-green-700 transition-colors"
        >
          <Plus className="w-5 h-5" />
          Create Offer
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search offers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Status</option>
          <option value="active">Active Only</option>
          <option value="inactive">Inactive Only</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
          <p className="text-sm text-gray-600">Total Offers</p>
          <p className="text-2xl font-bold text-gray-900">{offers.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
          <p className="text-sm text-gray-600">Active Offers</p>
          <p className="text-2xl font-bold text-gray-900">{offers.filter(o => o.is_active).length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
          <p className="text-sm text-gray-600">Percentage Discounts</p>
          <p className="text-2xl font-bold text-gray-900">{offers.filter(o => o.discount_type === 'percentage').length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
          <p className="text-sm text-gray-600">Fixed Discounts</p>
          <p className="text-2xl font-bold text-gray-900">{offers.filter(o => o.discount_type === 'fixed').length}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredOffers.map((offer) => (
          <div key={offer.id} className="bg-white rounded-lg shadow-md p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Tag className="w-5 h-5 text-blue-600" />
                  <h3 className="font-semibold text-gray-900">{offer.title}</h3>
                </div>
                <p className="text-sm text-gray-600">{offer.description}</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => editOffer(offer)}
                  className="text-blue-600 hover:text-blue-700"
                >
                  <Edit className="w-4 h-4" />
                </button>
                <button
                  onClick={() => deleteOffer(offer.id)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              {(offer as any).offer_code && (
                <div className="flex justify-between items-center bg-blue-50 -mx-2 px-2 py-1 rounded">
                  <span className="text-gray-600">Code:</span>
                  <span className="font-mono font-bold text-blue-700">{(offer as any).offer_code}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Discount:</span>
                <span className="font-medium">
                  {offer.discount_type === 'percentage' ? `${offer.discount_value}%` : `₹${offer.discount_value}`}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Min Purchase:</span>
                <span className="font-medium">₹{offer.minimum_purchase}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Applicable To:</span>
                <span className="font-medium capitalize">{offer.applicable_to}</span>
              </div>
              {offer.target_ids && offer.target_ids.length > 0 && (
                <div className="col-span-2">
                  <span className="text-gray-600 text-xs">Targets:</span>
                  <p className="text-sm font-medium text-blue-600 truncate" title={getTargetNames(offer)}>
                    {getTargetNames(offer)}
                  </p>
                </div>
              )}
              {offer.usage_limit > 0 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">Usage:</span>
                  <span className="font-medium">{offer.usage_count} / {offer.usage_limit}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-gray-600">Valid Until:</span>
                <span className="font-medium">
                  {offer.end_date ? new Date(offer.end_date).toLocaleDateString() : 'No expiry'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t">
              <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                offer.is_active ? 'bg-blue-100 text-green-800' : 'bg-gray-100 text-gray-800'
              }`}>
                {offer.is_active ? 'Active' : 'Inactive'}
              </span>
              <button
                onClick={() => toggleOfferStatus(offer)}
                className={`px-4 py-1 rounded text-sm font-medium ${
                  offer.is_active
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    : 'bg-blue-600 text-white hover:bg-green-700'
                }`}
              >
                {offer.is_active ? 'Deactivate' : 'Activate'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {offers.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <Tag className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No offers yet</h3>
          <p className="text-gray-600 mb-4">Create your first promotional offer to attract customers</p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-green-700"
          >
            Create First Offer
          </button>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingOffer ? 'Edit Offer' : 'Create New Offer'}
                </h2>
                <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Offer Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Summer Sale 2024"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Offer Code (Optional)
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={formData.offer_code}
                    onChange={(e) => setFormData({ ...formData, offer_code: e.target.value.toUpperCase() })}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent uppercase"
                    placeholder="e.g., SUMMER2024"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, offer_code: generateOfferCode() })}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Generate
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-1">Customers can use this code at checkout to apply the discount</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Describe the offer..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Discount Type *
                  </label>
                  <select
                    required
                    value={formData.discount_type}
                    onChange={(e) => setFormData({ ...formData, discount_type: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Discount Value *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.discount_value}
                    onChange={(e) => setFormData({ ...formData, discount_value: parseFloat(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder={formData.discount_type === 'percentage' ? '10' : '100'}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Minimum Purchase (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.minimum_purchase}
                    onChange={(e) => setFormData({ ...formData, minimum_purchase: parseFloat(e.target.value) })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Applicable To *
                  </label>
                  <select
                    required
                    value={formData.applicable_to}
                    onChange={(e) => setFormData({ ...formData, applicable_to: e.target.value, target_ids: [] })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="all">All Products</option>
                    <option value="category">Specific Categories</option>
                    <option value="product">Specific Products</option>
                    <option value="b2b">B2B Only</option>
                    <option value="b2c">B2C Only</option>
                  </select>
                </div>
              </div>

              {formData.applicable_to === 'category' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Categories *
                  </label>
                  <div className="border border-gray-300 rounded-lg p-4 max-h-48 overflow-y-auto space-y-2">
                    {categories.map((category) => (
                      <label key={category.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                        <input
                          type="checkbox"
                          checked={formData.target_ids.includes(category.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({ ...formData, target_ids: [...formData.target_ids, category.id] });
                            } else {
                              setFormData({ ...formData, target_ids: formData.target_ids.filter(id => id !== category.id) });
                            }
                          }}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{category.name}</span>
                      </label>
                    ))}
                  </div>
                  {formData.target_ids.length === 0 && (
                    <p className="text-xs text-red-600 mt-1">Please select at least one category</p>
                  )}
                </div>
              )}

              {formData.applicable_to === 'product' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Products *
                  </label>
                  <div className="border border-gray-300 rounded-lg p-4 max-h-64 overflow-y-auto space-y-2">
                    {filteredProducts.map((product) => (
                      <label key={product.id} className="flex items-center gap-2 cursor-pointer hover:bg-gray-50 p-2 rounded">
                        <input
                          type="checkbox"
                          checked={formData.target_ids.includes(product.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData({ ...formData, target_ids: [...formData.target_ids, product.id] });
                            } else {
                              setFormData({ ...formData, target_ids: formData.target_ids.filter(id => id !== product.id) });
                            }
                          }}
                          className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{product.name}</span>
                      </label>
                    ))}
                  </div>
                  {formData.target_ids.length === 0 && (
                    <p className="text-xs text-red-600 mt-1">Please select at least one product</p>
                  )}
                </div>
              )}

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date
                  </label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Usage Limit (0 = unlimited)
                </label>
                <input
                  type="number"
                  min="0"
                  value={formData.usage_limit}
                  onChange={(e) => setFormData({ ...formData, usage_limit: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                  Active (offer is live)
                </label>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700"
                >
                  {editingOffer ? 'Update Offer' : 'Create Offer'}
                </button>
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50"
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
