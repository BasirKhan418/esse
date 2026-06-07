import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabase';
import { Building, Users, Package, TrendingUp, Send, CheckCircle } from 'lucide-react';

export function B2B() {
  const { user, profile } = useAuth();
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    company_name: '',
    contact_person: '',
    email: '',
    phone: '',
    message: ''
  });

  useEffect(() => {
    if (user && profile) {
      setFormData({
        ...formData,
        email: profile.email,
        contact_person: profile.full_name || '',
        company_name: profile.company_name || '',
        phone: profile.phone || ''
      });
    }
  }, [user, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const { error } = await supabase.from('b2b_requests').insert({
        user_id: user?.id,
        company_name: formData.company_name,
        contact_person: formData.contact_person,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
        status: 'pending'
      });

      if (error) throw error;

      setSubmitted(true);
      setShowRequestForm(false);
    } catch (error) {
      console.error('Error submitting B2B request:', error);
      alert('Failed to submit request. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <Building className="w-16 h-16 mx-auto text-yellow-600 mb-4" />
          <h1 className="text-5xl font-bold text-gray-900 mb-6">B2B Natural Ingredients</h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            Premium phyto-extracts and natural ingredients for nutraceutical, food, cosmetic, and colour industries
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        {submitted && (
          <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-6 flex items-start gap-4">
            <CheckCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
            <div>
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                Request Submitted Successfully!
              </h3>
              <p className="text-blue-700">
                Thank you for your interest in partnering with ESSE. Our team will review your request and
                contact you within 24-48 hours.
              </p>
            </div>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-12 mb-16">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Why Partner With ESSE?</h2>
            <p className="text-gray-600 mb-6">
              Join leading manufacturers who trust ESSE for premium natural extracts. We use advanced
              Supercritical Fluid Extraction (SCFE) CO₂ technology to produce oils, oleoresins, and total
              extracts from spices, herbs, and botanical materials.
            </p>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="bg-yellow-100 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Package className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">SCFE CO₂ Technology</h3>
                  <p className="text-gray-600 text-sm">
                    Clean extraction process without chemical solvents for pure natural extracts
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="bg-yellow-100 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Multiple Certifications</h3>
                  <p className="text-gray-600 text-sm">
                    FSSAI, USDA Organic, EU Organic, and NPOP certified facility
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="bg-yellow-100 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">18+ Extract Products</h3>
                  <p className="text-gray-600 text-sm">
                    Wide range including ginger, turmeric, black pepper, cardamom, and more
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Request Partnership</h2>
            {!showRequestForm && !submitted ? (
              <div className="text-center py-8">
                <p className="text-gray-600 mb-6">
                  Interested in partnering with us? Fill out a quick form and our team will get in touch.
                </p>
                <button
                  onClick={() => setShowRequestForm(true)}
                  className="px-8 py-3 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-colors"
                >
                  Get Started
                </button>
              </div>
            ) : showRequestForm ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.company_name}
                    onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.contact_person}
                    onChange={(e) => setFormData({ ...formData, contact_person: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Tell us about your business and requirements..."
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:outline-none"
                  />
                </div>

                <div className="flex gap-3">
                  <button
                    type="submit"
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-colors"
                  >
                    <Send className="w-4 h-4" />
                    Submit Request
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRequestForm(false)}
                    className="px-6 py-3 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : null}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Industry Applications
          </h2>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center p-6 border border-gray-200 rounded-lg hover:border-blue-500 transition-colors">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                💊
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Nutraceutical</h3>
              <p className="text-sm text-gray-600">Health supplements and functional ingredients</p>
            </div>
            <div className="text-center p-6 border border-gray-200 rounded-lg hover:border-blue-500 transition-colors">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                🍽️
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Food & Flavour</h3>
              <p className="text-sm text-gray-600">Natural flavoring agents and food ingredients</p>
            </div>
            <div className="text-center p-6 border border-gray-200 rounded-lg hover:border-blue-500 transition-colors">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                🧴
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Cosmetic & Wellness</h3>
              <p className="text-sm text-gray-600">Personal care and aromatherapy ingredients</p>
            </div>
            <div className="text-center p-6 border border-gray-200 rounded-lg hover:border-blue-500 transition-colors">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                🎨
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Natural Colour</h3>
              <p className="text-sm text-gray-600">Plant-based natural colorants and dyes</p>
            </div>
          </div>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Need More Information?
          </h2>
          <p className="text-gray-600 mb-6">
            Our B2B team is ready to answer your questions
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href="mailto:ashish.panda@gramtarangfoods.in"
              className="px-6 py-3 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700"
            >
              Email Us
            </a>
            <a
              href="tel:+919938085556"
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300"
            >
              Call +91-9938085556
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
