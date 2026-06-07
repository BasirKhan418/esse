import { Leaf, Heart, Users, Award, Shield, Truck } from 'lucide-react';

export function About() {
  return (
    <div className="min-h-screen bg-white">
      <div className="bg-gradient-to-br from-blue-50 to-green-100 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-4 sm:mb-6">About ESSE</h1>
          <p className="text-base sm:text-lg lg:text-xl text-gray-700 max-w-3xl mx-auto">
            Empowering sustainable living through premium organic products
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
        <div className="grid md:grid-cols-2 gap-8 sm:gap-12 items-center mb-12 sm:mb-16">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4 sm:mb-6">Our Story</h2>
            <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
              Esse Naturals & Nutrition Private Limited (ENN) specializes in manufacturing premium
              phyto-extracts using advanced Supercritical Fluid Extraction (SCFE) CO₂ technology.
              We produce select oils, oleoresins, and total extracts from spices, herbs, medicinal
              plants, and botanical materials.
            </p>
            <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
              Our natural extracts serve as ingredients for products across four key industry segments:
              nutraceutical, food & flavour, cosmetic & wellness, and natural colour industries.
              Our state-of-the-art manufacturing facility includes both commercial and pilot scale
              units with organic certification for NPOP standards.
            </p>
            <p className="text-gray-600">
              With certifications from FSSAI, USDA Organic, and EU Organic standards, we are your
              trusted partner for premium natural ingredients that meet the highest quality and
              sustainability benchmarks.
            </p>
          </div>
          <div className="bg-gradient-to-br from-blue-50 to-green-100 rounded-2xl p-6 sm:p-8 md:p-12">
            <div className="flex flex-col sm:flex-row items-center justify-center gap-8 md:gap-12">
              <div className="flex-1 flex justify-center">
                <img
                  src="/esse new logo copy.png"
                  alt="ESSE Logo"
                  className="w-full max-w-[280px] h-auto hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="hidden sm:block w-px h-32 bg-gradient-to-b from-transparent via-green-300 to-transparent"></div>
              <div className="flex-1 flex justify-center">
                <img
                  src="/cutm logo.png"
                  alt="CUTM - Centurion University Logo"
                  className="w-full max-w-[240px] h-auto hover:scale-105 transition-transform duration-300"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="mb-12 sm:mb-16">
          <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8 text-center">Our Manufacturing Facility</h2>
          <div className="grid md:grid-cols-2 gap-8 sm:gap-12 items-center">
            <div className="order-2 md:order-1">
              <img
                src="/WhatsApp Image 2025-11-18 at 14.58.03_6822fcf0.jpg"
                alt="ESSE Manufacturing Facility"
                className="w-full h-auto rounded-2xl shadow-2xl"
              />
            </div>
            <div className="order-1 md:order-2">
              <h3 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3 sm:mb-4">State-of-the-Art SCFE Technology</h3>
              <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
                Our modern manufacturing facility is equipped with cutting-edge Supercritical Fluid
                Extraction (SCFE) CO₂ technology, designed to extract the purest natural compounds
                from botanical materials without the use of chemical solvents.
              </p>
              <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
                The facility features both commercial-scale and pilot-scale extraction units, allowing
                us to handle everything from large production runs to custom small-batch extractions
                for specialized applications.
              </p>
              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <p className="text-gray-700">
                    <strong>Advanced Equipment:</strong> Multi-stage extraction systems with precise temperature
                    and pressure control for optimal yield and quality
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <p className="text-gray-700">
                    <strong>Quality Control:</strong> On-site laboratory for real-time testing and quality
                    assurance throughout the extraction process
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <p className="text-gray-700">
                    <strong>Certified Operations:</strong> FSSAI, USDA Organic, EU Organic, and NPOP certified
                    facility ensuring compliance with international standards
                  </p>
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-blue-600 rounded-full mt-2"></div>
                  <p className="text-gray-700">
                    <strong>Sustainable Process:</strong> Zero chemical residue, environmentally friendly
                    CO₂-based extraction that preserves the natural integrity of botanical materials
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Our Values</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Leaf className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Natural Extracts</h3>
              <p className="text-gray-600">
                100% natural phyto-extracts using clean CO₂ technology without chemical solvents
              </p>
            </div>
            <div className="text-center">
              <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Advanced Technology</h3>
              <p className="text-gray-600">
                Supercritical Fluid Extraction (SCFE) CO₂ technology for premium quality extracts
              </p>
            </div>
            <div className="text-center">
              <div className="bg-yellow-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-yellow-600" />
              </div>
              <h3 className="text-xl font-semibold mb-3">Industry Leadership</h3>
              <p className="text-gray-600">
                Serving nutraceutical, food & flavour, cosmetic & wellness, and colour industries
              </p>
            </div>
          </div>
        </div>

        <div className="mb-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">Why Choose ESSE?</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-gray-50 p-6 rounded-lg">
              <Award className="w-8 h-8 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">FSSAI Certified</h3>
              <p className="text-gray-600 text-sm">
                Compliant with Indian food safety standards and regulations
              </p>
            </div>
            <div className="bg-gray-50 p-6 rounded-lg">
              <Shield className="w-8 h-8 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">USDA Organic</h3>
              <p className="text-gray-600 text-sm">
                Certified by USDA for organic manufacturing processes
              </p>
            </div>
            <div className="bg-gray-50 p-6 rounded-lg">
              <Leaf className="w-8 h-8 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">EU Organic</h3>
              <p className="text-gray-600 text-sm">
                Meets European Union organic certification standards
              </p>
            </div>
            <div className="bg-gray-50 p-6 rounded-lg">
              <Truck className="w-8 h-8 text-blue-600 mb-4" />
              <h3 className="text-lg font-semibold mb-2">NPOP Standards</h3>
              <p className="text-gray-600 text-sm">
                National Programme for Organic Production certified facility
              </p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-blue-600 to-green-700 rounded-2xl p-12 text-white text-center">
          <h2 className="text-3xl font-bold mb-4">Partner With Us</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Experience premium natural extracts for your nutraceutical, food, cosmetic, or colour applications
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <a
              href="/products"
              className="px-8 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              Shop Now
            </a>
            <a
              href="/b2b"
              className="px-8 py-3 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-blue-600 transition-all"
            >
              Partner With Us
            </a>
          </div>
        </div>

        <div className="mt-16 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Us</h2>
          <p className="text-gray-600 mb-2"><strong>Manufacturing Unit:</strong> Plot No.1, IDCO Industrial Estate,<br/>Ramaswamipur Village, Paralakhemundi, Gajapati District, Odisha, 761200, India</p>
          <p className="text-gray-600 mb-2"><strong>Email:</strong> ashish.panda@gramtarangfoods.in</p>
          <p className="text-gray-600 mb-1"><strong>Phone:</strong> +91-9938085556</p>
          <p className="text-gray-600 mb-1">+91-9090236624</p>
          <p className="text-gray-600 mb-2">+91-6815-222223</p>
          <p className="text-gray-600"><strong>Web:</strong> www.gramtarangfoods.in</p>
        </div>
      </div>
    </div>
  );
}
