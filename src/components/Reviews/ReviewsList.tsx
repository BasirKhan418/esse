import { useEffect, useState } from 'react';
import { Star, CheckCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';

interface Review {
  id: string;
  rating: number;
  review_text: string;
  admin_reply: string | null;
  admin_replied_at: string | null;
  is_verified_purchase: boolean;
  created_at: string;
  user_profiles: {
    full_name: string;
  };
}

interface ReviewsListProps {
  productId: string;
  refresh: number;
}

export function ReviewsList({ productId, refresh }: ReviewsListProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReviews();
  }, [productId, refresh]);

  const loadReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('product_reviews')
        .select(`
          *,
          user_profiles:user_id (full_name)
        `)
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`w-4 h-4 ${
              star <= rating ? 'fill-yellow-400 text-yellow-400' : 'text-gray-300'
            }`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (reviews.length === 0) {
    return (
      <div className="text-center py-8 bg-gray-50 rounded-lg">
        <p className="text-gray-600">No reviews yet. Be the first to review this product!</p>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <h3 className="text-lg sm:text-xl font-semibold">Customer Reviews ({reviews.length})</h3>

      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="bg-white p-4 sm:p-6 rounded-lg shadow-md border border-gray-200">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-0 mb-3">
              <div className="flex-1">
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <p className="text-sm sm:text-base font-semibold text-gray-900">
                    {review.user_profiles?.full_name || 'Anonymous'}
                  </p>
                  {review.is_verified_purchase && (
                    <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full whitespace-nowrap">
                      <CheckCircle className="w-3 h-3" />
                      Verified Purchase
                    </span>
                  )}
                </div>
                {renderStars(review.rating)}
              </div>
              <p className="text-xs sm:text-sm text-gray-500 whitespace-nowrap">
                {new Date(review.created_at).toLocaleDateString()}
              </p>
            </div>

            <p className="text-sm sm:text-base text-gray-700 mb-3">{review.review_text}</p>

            {review.admin_reply && (
              <div className="mt-4 pl-4 border-l-4 border-blue-500 bg-blue-50 p-4 rounded">
                <p className="text-sm font-semibold text-blue-900 mb-1">
                  Response from ESSE
                </p>
                <p className="text-sm text-gray-700">{review.admin_reply}</p>
                {review.admin_replied_at && (
                  <p className="text-xs text-gray-500 mt-2">
                    {new Date(review.admin_replied_at).toLocaleDateString()}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
