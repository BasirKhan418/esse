import { Package, TrendingUp, Shield, Users, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Wholesale() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <Package className="w-16 h-16 mx-auto text-yellow-600 mb-4" />
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Wholesale Solutions</h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            Premium natural extracts in bulk quantities for manufacturers and large-scale buyers
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12 mb-16">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Wholesale Natural Extracts</h2>
            <p className="text-gray-600 mb-6">
              Esse Naturals & Nutrition offers comprehensive wholesale solutions for businesses requiring
              premium phyto-extracts in bulk quantities. Our SCFE CO₂ extracted ingredients maintain
              the highest quality standards while meeting your volume requirements.
            </p>
            <p className="text-gray-600 mb-6">
              Whether you're manufacturing nutraceuticals, food products, cosmetics, or natural colorants,
              we provide consistent, certified organic extracts that meet international quality standards.
            </p>

            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">Minimum Order Quantities</h3>
                  <p className="text-gray-600 text-sm">Flexible MOQ based on product type and requirements</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">Volume Discounts</h3>
                  <p className="text-gray-600 text-sm">Competitive pricing for bulk orders</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">Quality Certificates</h3>
                  <p className="text-gray-600 text-sm">Complete documentation with each shipment</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
                <div>
                  <h3 className="font-semibold text-gray-900">Custom Specifications</h3>
                  <p className="text-gray-600 text-sm">Tailored extracts to meet your specific needs</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Wholesale Benefits</h2>

            <div className="space-y-6">
              <div className="flex gap-4">
                <div className="bg-yellow-100 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                  <TrendingUp className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Competitive Pricing</h3>
                  <p className="text-gray-600 text-sm">
                    Volume-based discounts with transparent pricing structure for bulk orders
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="bg-yellow-100 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Shield className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Quality Assurance</h3>
                  <p className="text-gray-600 text-sm">
                    FSSAI, USDA Organic, EU Organic, and NPOP certified manufacturing facility
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="bg-yellow-100 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Users className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Dedicated Support</h3>
                  <p className="text-gray-600 text-sm">
                    Personal account manager for seamless ordering and communication
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="bg-yellow-100 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Package className="w-6 h-6 text-yellow-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Reliable Supply Chain</h3>
                  <p className="text-gray-600 text-sm">
                    Consistent availability with timely delivery to meet your production schedules
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-gray-200">
              <Link
                to="/b2b"
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-yellow-600 text-white rounded-lg font-semibold hover:bg-yellow-700 transition-colors"
              >
                Request Wholesale Quote
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8 mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Wholesale Product Categories
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="p-6 border border-gray-200 rounded-lg hover:border-blue-500 transition-colors">
              <h3 className="font-semibold text-gray-900 mb-3">Essential Oils</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Black Pepper Oil</li>
                <li>• Ginger Oil</li>
                <li>• Turmeric Oil</li>
                <li>• Cardamom Oil</li>
                <li>• Cumin Oil</li>
              </ul>
            </div>

            <div className="p-6 border border-gray-200 rounded-lg hover:border-blue-500 transition-colors">
              <h3 className="font-semibold text-gray-900 mb-3">Oleoresins</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Black Pepper Oleoresin</li>
                <li>• Ginger Oleoresin</li>
                <li>• Cardamom Oleoresin</li>
                <li>• Clove Oleoresin</li>
              </ul>
            </div>

            <div className="p-6 border border-gray-200 rounded-lg hover:border-blue-500 transition-colors">
              <h3 className="font-semibold text-gray-900 mb-3">Total Extracts</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Fennel Extract</li>
                <li>• Flaxseed Extract</li>
                <li>• Coffee Extract</li>
                <li>• Vanilla Extract</li>
              </ul>
            </div>

            <div className="p-6 border border-gray-200 rounded-lg hover:border-blue-500 transition-colors">
              <h3 className="font-semibold text-gray-900 mb-3">Specialty Extracts</h3>
              <ul className="text-sm text-gray-600 space-y-2">
                <li>• Nutmeg Oil & Butter</li>
                <li>• Patchouli Oil</li>
                <li>• Vetiver Extract</li>
                <li>• Custom Extracts</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-yellow-700 rounded-2xl p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Order in Bulk?</h2>
          <p className="text-xl text-yellow-100 mb-8 max-w-2xl mx-auto">
            Contact our wholesale team for custom quotes and volume pricing
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href="mailto:ashish.panda@gramtarangfoods.in"
              className="px-8 py-3 bg-white text-yellow-600 rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              Email Wholesale Team
            </a>
            <a
              href="tel:+919938085556"
              className="px-8 py-3 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-yellow-600 transition-all"
            >
              Call +91-9938085556
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
