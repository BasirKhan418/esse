import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Database, HardDrive, Trash2, AlertTriangle, RefreshCw } from 'lucide-react';

interface StorageStats {
  totalSize: number;
  totalFiles: number;
  totalSizeFormatted: string;
  buckets: {
    bucket: string;
    size: number;
    files: number;
    sizeFormatted: string;
  }[];
}

interface DatabaseStats {
  products: number;
  orders: number;
  users: number;
  reviews: number;
  categories: number;
  heroSections: number;
}

export function DataManagement() {
  const [loading, setLoading] = useState(true);
  const [storageStats, setStorageStats] = useState<StorageStats | null>(null);
  const [databaseStats, setDatabaseStats] = useState<DatabaseStats | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [processing, setProcessing] = useState<string | null>(null);

  useEffect(() => {
    checkSuperAdmin();
    loadStats();
  }, []);

  const checkSuperAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const { data: profile } = await supabase
      .from('user_profiles')
      .select('role')
      .eq('id', user.id)
      .single();

    setIsSuperAdmin(profile?.role === 'super_admin');
  };

  const loadStats = async () => {
    try {
      setLoading(true);
      const { data: { session } } = await supabase.auth.getSession();

      if (!session) {
        throw new Error('No active session');
      }

      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/get-storage-stats`,
        {
          headers: {
            'Authorization': `Bearer ${session.access_token}`,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        throw new Error('Failed to fetch storage stats');
      }

      const data = await response.json();
      setStorageStats(data.storage);
      setDatabaseStats(data.database);
    } catch (error) {
      console.error('Error loading stats:', error);
      alert('Failed to load storage statistics. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const clearSection = async (sectionName: string, confirmMessage: string) => {
    if (!isSuperAdmin) {
      alert('This operation requires super admin privileges.');
      return;
    }

    if (!confirm(confirmMessage)) return;

    try {
      setProcessing(sectionName);
      const { data, error } = await supabase.rpc('clear_section_data', {
        section_name: sectionName
      });

      if (error) throw error;

      alert(`Successfully cleared ${sectionName}. Deleted ${data.deleted_count} records.`);
      await loadStats();
    } catch (error: any) {
      console.error('Error clearing section:', error);
      alert(`Failed to clear section: ${error.message}`);
    } finally {
      setProcessing(null);
    }
  };

  const deleteAllProducts = async () => {
    if (!isSuperAdmin) {
      alert('This operation requires super admin privileges.');
      return;
    }

    if (!confirm('WARNING: This will delete ALL products and their related data (images, reviews, cart items, order items). This action CANNOT be undone. Are you absolutely sure?')) {
      return;
    }

    try {
      setProcessing('products');

      const { data: products } = await supabase
        .from('products')
        .select('id');

      if (!products || products.length === 0) {
        alert('No products to delete.');
        setProcessing(null);
        return;
      }

      const productIds = products.map(p => p.id);
      const { data, error } = await supabase.rpc('delete_products_cascade', {
        product_ids: productIds
      });

      if (error) throw error;

      alert(`Successfully deleted ${data.deleted_count} products and all related data.`);
      await loadStats();
    } catch (error: any) {
      console.error('Error deleting products:', error);
      alert(`Failed to delete products: ${error.message}`);
    } finally {
      setProcessing(null);
    }
  };

  const deleteAllOrders = async () => {
    if (!isSuperAdmin) {
      alert('This operation requires super admin privileges.');
      return;
    }

    if (!confirm('WARNING: This will delete ALL orders and order items. This action CANNOT be undone. Are you absolutely sure?')) {
      return;
    }

    try {
      setProcessing('orders');

      const { data: orders } = await supabase
        .from('orders')
        .select('id');

      if (!orders || orders.length === 0) {
        alert('No orders to delete.');
        setProcessing(null);
        return;
      }

      const orderIds = orders.map(o => o.id);
      const { data, error } = await supabase.rpc('delete_orders_cascade', {
        order_ids: orderIds
      });

      if (error) throw error;

      alert(`Successfully deleted ${data.deleted_count} orders and all related data.`);
      await loadStats();
    } catch (error: any) {
      console.error('Error deleting orders:', error);
      alert(`Failed to delete orders: ${error.message}`);
    } finally {
      setProcessing(null);
    }
  };

  const deleteAllReviews = async () => {
    if (!isSuperAdmin) {
      alert('This operation requires super admin privileges.');
      return;
    }

    if (!confirm('WARNING: This will delete ALL reviews. This action CANNOT be undone. Are you sure?')) {
      return;
    }

    try {
      setProcessing('reviews');

      const { data: reviews } = await supabase
        .from('reviews')
        .select('id');

      if (!reviews || reviews.length === 0) {
        alert('No reviews to delete.');
        setProcessing(null);
        return;
      }

      const reviewIds = reviews.map(r => r.id);
      const { data, error } = await supabase.rpc('delete_reviews_cascade', {
        review_ids: reviewIds
      });

      if (error) throw error;

      alert(`Successfully deleted ${data.deleted_count} reviews.`);
      await loadStats();
    } catch (error: any) {
      console.error('Error deleting reviews:', error);
      alert(`Failed to delete reviews: ${error.message}`);
    } finally {
      setProcessing(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!isSuperAdmin) {
    return (
      <div className="flex flex-col items-center justify-center h-96">
        <AlertTriangle className="w-16 h-16 text-red-600 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
        <p className="text-gray-600">This page is only accessible to super administrators.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Data Management</h1>
          <p className="text-gray-600 mt-1">Monitor storage and manage database cleanup</p>
        </div>
        <button
          onClick={loadStats}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-green-700"
        >
          <RefreshCw className="w-5 h-5" />
          Refresh Stats
        </button>
      </div>

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
          <div>
            <h3 className="text-yellow-900 font-semibold mb-1">Super Admin Feature</h3>
            <p className="text-yellow-800 text-sm">
              This section contains advanced data management tools. All deletion operations are permanent and cannot be undone. Use with extreme caution.
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-3 mb-4">
            <HardDrive className="w-8 h-8 text-blue-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">Storage Usage</h2>
              <p className="text-sm text-gray-600">Monitor file storage across all buckets</p>
            </div>
          </div>

          {storageStats && (
            <>
              <div className="bg-blue-50 rounded-lg p-4 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-gray-600">Total Storage Used</span>
                  <span className="text-2xl font-bold text-blue-600">{storageStats.totalSizeFormatted}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Total Files</span>
                  <span className="text-lg font-semibold text-gray-900">{storageStats.totalFiles}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-sm font-semibold text-gray-700">Storage by Bucket</h3>
                {storageStats.buckets.map((bucket) => (
                  <div key={bucket.bucket} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-900">{bucket.bucket}</span>
                      <span className="text-sm font-semibold text-gray-900">{bucket.sizeFormatted}</span>
                    </div>
                    <div className="text-xs text-gray-600">{bucket.files} files</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center gap-3 mb-4">
            <Database className="w-8 h-8 text-blue-600" />
            <div>
              <h2 className="text-xl font-bold text-gray-900">Database Records</h2>
              <p className="text-sm text-gray-600">Overview of data across all tables</p>
            </div>
          </div>

          {databaseStats && (
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Products</div>
                <div className="text-2xl font-bold text-gray-900">{databaseStats.products}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Orders</div>
                <div className="text-2xl font-bold text-gray-900">{databaseStats.orders}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Users</div>
                <div className="text-2xl font-bold text-gray-900">{databaseStats.users}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Reviews</div>
                <div className="text-2xl font-bold text-gray-900">{databaseStats.reviews}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Categories</div>
                <div className="text-2xl font-bold text-gray-900">{databaseStats.categories}</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-sm text-gray-600 mb-1">Hero Sections</div>
                <div className="text-2xl font-bold text-gray-900">{databaseStats.heroSections}</div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center gap-3 mb-4">
          <Trash2 className="w-8 h-8 text-red-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Data Cleanup Operations</h2>
            <p className="text-sm text-gray-600">Permanently delete data sections (use with extreme caution)</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <button
            onClick={deleteAllProducts}
            disabled={processing === 'products'}
            className="flex items-center justify-between p-4 border-2 border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="text-left">
              <div className="font-semibold text-gray-900">Delete All Products</div>
              <div className="text-sm text-gray-600">Removes all products & related data</div>
            </div>
            <Trash2 className="w-5 h-5 text-red-600" />
          </button>

          <button
            onClick={deleteAllOrders}
            disabled={processing === 'orders'}
            className="flex items-center justify-between p-4 border-2 border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="text-left">
              <div className="font-semibold text-gray-900">Delete All Orders</div>
              <div className="text-sm text-gray-600">Removes all orders & items</div>
            </div>
            <Trash2 className="w-5 h-5 text-red-600" />
          </button>

          <button
            onClick={deleteAllReviews}
            disabled={processing === 'reviews'}
            className="flex items-center justify-between p-4 border-2 border-red-200 rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="text-left">
              <div className="font-semibold text-gray-900">Delete All Reviews</div>
              <div className="text-sm text-gray-600">Removes all product reviews</div>
            </div>
            <Trash2 className="w-5 h-5 text-red-600" />
          </button>

          <button
            onClick={() => clearSection('hero_sections', 'Are you sure you want to delete all hero sections? This cannot be undone.')}
            disabled={processing === 'hero_sections'}
            className="flex items-center justify-between p-4 border-2 border-orange-200 rounded-lg hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="text-left">
              <div className="font-semibold text-gray-900">Clear Hero Sections</div>
              <div className="text-sm text-gray-600">Removes all hero banners</div>
            </div>
            <Trash2 className="w-5 h-5 text-blue-600" />
          </button>

          <button
            onClick={() => clearSection('categories', 'Are you sure you want to delete all categories? Products will be unassigned. This cannot be undone.')}
            disabled={processing === 'categories'}
            className="flex items-center justify-between p-4 border-2 border-orange-200 rounded-lg hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="text-left">
              <div className="font-semibold text-gray-900">Clear Categories</div>
              <div className="text-sm text-gray-600">Removes all product categories</div>
            </div>
            <Trash2 className="w-5 h-5 text-blue-600" />
          </button>

          <button
            onClick={() => clearSection('offers', 'Are you sure you want to delete all offers? This cannot be undone.')}
            disabled={processing === 'offers'}
            className="flex items-center justify-between p-4 border-2 border-orange-200 rounded-lg hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="text-left">
              <div className="font-semibold text-gray-900">Clear Offers</div>
              <div className="text-sm text-gray-600">Removes all promotional offers</div>
            </div>
            <Trash2 className="w-5 h-5 text-blue-600" />
          </button>

          <button
            onClick={() => clearSection('b2b_requests', 'Are you sure you want to delete all B2B requests? This cannot be undone.')}
            disabled={processing === 'b2b_requests'}
            className="flex items-center justify-between p-4 border-2 border-yellow-200 rounded-lg hover:bg-yellow-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="text-left">
              <div className="font-semibold text-gray-900">Clear B2B Requests</div>
              <div className="text-sm text-gray-600">Removes all B2B inquiries</div>
            </div>
            <Trash2 className="w-5 h-5 text-yellow-600" />
          </button>

          <button
            onClick={() => clearSection('crm_activities', 'This will delete activity logs older than 90 days. Continue?')}
            disabled={processing === 'crm_activities'}
            className="flex items-center justify-between p-4 border-2 border-yellow-200 rounded-lg hover:bg-yellow-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <div className="text-left">
              <div className="font-semibold text-gray-900">Clear Old Activity Logs</div>
              <div className="text-sm text-gray-600">Removes logs older than 90 days</div>
            </div>
            <Trash2 className="w-5 h-5 text-yellow-600" />
          </button>
        </div>
      </div>
    </div>
  );
}
