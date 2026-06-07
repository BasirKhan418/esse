import { Handshake, Globe, Award, Target, CheckCircle, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export function Partnerships() {
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-blue-50 to-blue-100 py-16">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <Handshake className="w-16 h-16 mx-auto text-blue-600 mb-4" />
          <h1 className="text-5xl font-bold text-gray-900 mb-6">Strategic Partnerships</h1>
          <p className="text-xl text-gray-700 max-w-3xl mx-auto">
            Collaborate with Esse Naturals & Nutrition for long-term growth and mutual success
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-16">
        <div className="grid md:grid-cols-2 gap-12 mb-16">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Partner With Innovation</h2>
            <p className="text-gray-600 mb-6">
              Esse Naturals & Nutrition seeks strategic partners who share our commitment to excellence
              in natural extracts. We leverage cutting-edge SCFE CO₂ technology to create premium
              phyto-extracts that meet the evolving needs of global markets.
            </p>
            <p className="text-gray-600 mb-6">
              Our partnership programs are designed to create mutual value through collaborative
              innovation, market expansion, and shared expertise in natural ingredient development.
            </p>

            <div className="bg-blue-50 rounded-lg p-6 mb-6">
              <h3 className="font-semibold text-gray-900 mb-3">Partnership Opportunities</h3>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Distribution partnerships in new markets</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Contract manufacturing arrangements</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Joint product development initiatives</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Technology transfer and licensing</span>
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <span>Supply chain integration</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Globe className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Global Reach</h3>
                  <p className="text-gray-600 text-sm">
                    Expand your market presence with our international certifications (FSSAI, USDA
                    Organic, EU Organic, NPOP) and established supply chains.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Award className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Quality Excellence</h3>
                  <p className="text-gray-600 text-sm">
                    Leverage our advanced SCFE CO₂ extraction technology and rigorous quality control
                    systems to enhance your product offerings.
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <div className="flex items-start gap-4">
                <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Target className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Market Expertise</h3>
                  <p className="text-gray-600 text-sm">
                    Access deep industry knowledge across nutraceutical, food & flavour, cosmetic &
                    wellness, and natural colour segments.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-8 mb-16">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Partnership Models
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6 border border-gray-200 rounded-lg hover:border-blue-500 transition-colors">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🤝</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-3">Distribution Partners</h3>
              <p className="text-sm text-gray-600 mb-4">
                Become an authorized distributor of our natural extracts in your region with exclusive
                territorial rights and marketing support.
              </p>
              <ul className="text-sm text-gray-600 text-left space-y-1">
                <li>• Exclusive territory rights</li>
                <li>• Marketing materials</li>
                <li>• Technical training</li>
                <li>• Volume incentives</li>
              </ul>
            </div>

            <div className="text-center p-6 border border-gray-200 rounded-lg hover:border-blue-500 transition-colors">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🔬</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-3">Contract Manufacturing</h3>
              <p className="text-sm text-gray-600 mb-4">
                Utilize our SCFE CO₂ facility for custom extraction services tailored to your specific
                product requirements and formulations.
              </p>
              <ul className="text-sm text-gray-600 text-left space-y-1">
                <li>• Custom formulations</li>
                <li>• Private labeling</li>
                <li>• Quality assurance</li>
                <li>• Regulatory support</li>
              </ul>
            </div>

            <div className="text-center p-6 border border-gray-200 rounded-lg hover:border-blue-500 transition-colors">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💡</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-3">Innovation Partners</h3>
              <p className="text-sm text-gray-600 mb-4">
                Collaborate on R&D projects to develop novel natural extracts and applications for
                emerging market opportunities.
              </p>
              <ul className="text-sm text-gray-600 text-left space-y-1">
                <li>• Joint R&D projects</li>
                <li>• IP co-development</li>
                <li>• Market co-creation</li>
                <li>• Technology sharing</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <div className="bg-white rounded-lg shadow-md p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Why Partner With Us?</h3>
            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-gray-600 text-sm">
                  <strong>Proven Track Record:</strong> Years of experience in natural extract manufacturing
                </p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-gray-600 text-sm">
                  <strong>Advanced Technology:</strong> State-of-the-art SCFE CO₂ extraction facilities
                </p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-gray-600 text-sm">
                  <strong>Multiple Certifications:</strong> FSSAI, USDA Organic, EU Organic, NPOP certified
                </p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-gray-600 text-sm">
                  <strong>Flexible Solutions:</strong> Customized partnership models to fit your needs
                </p>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <p className="text-gray-600 text-sm">
                  <strong>Commitment to Quality:</strong> Consistent, reliable supply of premium extracts
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-md p-8">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Partnership Process</h3>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="bg-blue-100 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-blue-600">
                  1
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Initial Consultation</h4>
                  <p className="text-sm text-gray-600">Discuss your goals and explore partnership opportunities</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="bg-blue-100 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-blue-600">
                  2
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Needs Assessment</h4>
                  <p className="text-sm text-gray-600">Evaluate requirements and define partnership scope</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="bg-blue-100 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-blue-600">
                  3
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Agreement Development</h4>
                  <p className="text-sm text-gray-600">Finalize terms and partnership structure</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="bg-blue-100 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 font-bold text-blue-600">
                  4
                </div>
                <div>
                  <h4 className="font-semibold text-gray-900">Implementation</h4>
                  <p className="text-sm text-gray-600">Launch partnership with ongoing support</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-2xl p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Interested in Partnership?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Let's explore how we can grow together and create value in the natural ingredients market
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/b2b"
              className="inline-flex items-center gap-2 px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              Submit Partnership Inquiry
              <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="mailto:ashish.panda@gramtarangfoods.in"
              className="px-8 py-3 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-all"
            >
              Contact Partnership Team
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
