import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Star, MessageSquare, CheckCircle, Search } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface Review {
  id: string;
  rating: number;
  review_text: string;
  admin_reply: string | null;
  admin_replied_at: string | null;
  is_verified_purchase: boolean;
  created_at: string;
  products: {
    name: string;
    slug: string;
  };
  user_profiles: {
    full_name: string;
    email: string;
  };
}

export function ReviewManagement() {
  const { user } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRating, setFilterRating] = useState<number | null>(null);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadReviews();
  }, []);

  const loadReviews = async () => {
    try {
      const { data, error } = await supabase
        .from('product_reviews')
        .select(`
          *,
          products:product_id (name, slug),
          user_profiles:user_id (full_name, email)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setReviews(data || []);
    } catch (error) {
      console.error('Error loading reviews:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleReplySubmit = async (reviewId: string) => {
    if (!replyText.trim() || !user) return;

    setSubmitting(true);
    try {
      const { error } = await supabase
        .from('product_reviews')
        .update({
          admin_reply: replyText.trim(),
          admin_replied_at: new Date().toISOString(),
          admin_replied_by: user.id
        })
        .eq('id', reviewId);

      if (error) throw error;

      await loadReviews();
      setReplyingTo(null);
      setReplyText('');
    } catch (error) {
      console.error('Error submitting reply:', error);
      alert('Failed to submit reply');
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditReply = (reviewId: string, currentReply: string) => {
    setReplyingTo(reviewId);
    setReplyText(currentReply);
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

  const filteredReviews = reviews.filter((review) => {
    const matchesSearch =
      review.products?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.user_profiles?.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      review.review_text.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRating = filterRating === null || review.rating === filterRating;

    return matchesSearch && matchesRating;
  });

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
        <h1 className="text-3xl font-bold text-gray-900">Review Management</h1>
        <div className="text-sm text-gray-600">
          Total Reviews: {reviews.length}
        </div>
      </div>

      <div className="bg-white p-4 rounded-lg shadow-md">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search reviews, products, or customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <select
              value={filterRating || ''}
              onChange={(e) => setFilterRating(e.target.value ? parseInt(e.target.value) : null)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">All Ratings</option>
              <option value="5">5 Stars</option>
              <option value="4">4 Stars</option>
              <option value="3">3 Stars</option>
              <option value="2">2 Stars</option>
              <option value="1">1 Star</option>
            </select>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredReviews.length === 0 ? (
          <div className="bg-white p-8 rounded-lg shadow-md text-center">
            <p className="text-gray-500">No reviews found</p>
          </div>
        ) : (
          filteredReviews.map((review) => (
            <div key={review.id} className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <h3 className="font-semibold text-lg text-gray-900">
                      {review.products?.name || 'Unknown Product'}
                    </h3>
                    {review.is_verified_purchase && (
                      <span className="flex items-center gap-1 text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                        <CheckCircle className="w-3 h-3" />
                        Verified Purchase
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-gray-600 mb-2">
                    <span>{review.user_profiles?.full_name || 'Anonymous'}</span>
                    <span>•</span>
                    <span>{review.user_profiles?.email}</span>
                    <span>•</span>
                    <span>{new Date(review.created_at).toLocaleDateString()}</span>
                  </div>
                  {renderStars(review.rating)}
                </div>
              </div>

              <p className="text-gray-700 mb-4">{review.review_text}</p>

              {review.admin_reply && replyingTo !== review.id ? (
                <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <p className="text-sm font-semibold text-blue-900">Your Reply</p>
                    <button
                      onClick={() => handleEditReply(review.id, review.admin_reply!)}
                      className="text-sm text-blue-600 hover:text-blue-700"
                    >
                      Edit
                    </button>
                  </div>
                  <p className="text-sm text-gray-700">{review.admin_reply}</p>
                  {review.admin_replied_at && (
                    <p className="text-xs text-gray-500 mt-2">
                      {new Date(review.admin_replied_at).toLocaleDateString()}
                    </p>
                  )}
                </div>
              ) : null}

              {(replyingTo === review.id || !review.admin_reply) && (
                <div className="border-t pt-4">
                  <div className="flex items-start gap-2">
                    <MessageSquare className="w-5 h-5 text-blue-600 mt-2" />
                    <div className="flex-1">
                      <textarea
                        value={replyingTo === review.id ? replyText : ''}
                        onChange={(e) => setReplyText(e.target.value)}
                        placeholder="Write your reply to the customer..."
                        rows={3}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                      <div className="flex gap-2 mt-2">
                        <button
                          onClick={() => handleReplySubmit(review.id)}
                          disabled={submitting || !replyText.trim()}
                          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-400 transition-colors"
                        >
                          {submitting ? 'Submitting...' : review.admin_reply ? 'Update Reply' : 'Submit Reply'}
                        </button>
                        {replyingTo === review.id && (
                          <button
                            onClick={() => {
                              setReplyingTo(null);
                              setReplyText('');
                            }}
                            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
