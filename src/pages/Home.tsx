import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ArrowRight, Leaf, Shield, Truck, Award, ChevronLeft, ChevronRight, Star, CheckCircle, Users, Package } from 'lucide-react';
import { CollegeInquiryPopup } from '../components/CollegeInquiryPopup';

interface HeroSection {
  id: string;
  title: string;
  subtitle: string | null;
  cta_text: string | null;
  cta_link: string | null;
  image_url: string | null;
  background_color: string;
  text_color: string;
  display_mode: 'logo' | 'background';
}

interface Product {
  id: string;
  name: string;
  price: number;
  short_description: string | null;
  is_organic_certified: boolean;
  product_images?: Array<{
    image_url: string;
    is_primary: boolean;
  }>;
}

export function Home() {
  const [heroSections, setHeroSections] = useState<HeroSection[]>([]);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [, setLoading] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    loadHomeData();
  }, []);

  useEffect(() => {
    if (heroSections.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSections.length);
    }, 8000);

    return () => clearInterval(interval);
  }, [heroSections.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % heroSections.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + heroSections.length) % heroSections.length);
  };

  const goToSlide = (index: number) => {
    setCurrentSlide(index);
  };

  const loadHomeData = async () => {
    try {
      const [{ data: heroes }, { data: products }] = await Promise.all([
        supabase
          .from('hero_sections')
          .select('*')
          .eq('is_active', true)
          .order('sort_order'),
        supabase
          .from('products')
          .select('id, name, price, short_description, is_organic_certified')
          .eq('is_active', true)
          .eq('is_featured', true)
          .limit(8)
      ]);

      if (products && products.length > 0) {
        const productIds = products.map(p => p.id);
        const { data: images } = await supabase
          .from('product_images')
          .select('product_id, image_url, is_primary, sort_order')
          .in('product_id', productIds)
          .order('sort_order');

        const productsWithImages = products.map(product => ({
          ...product,
          product_images: images?.filter(img => img.product_id === product.id) || []
        }));

        setFeaturedProducts(productsWithImages);
      } else {
        setFeaturedProducts([]);
      }

      const defaultHero: HeroSection = {
        id: 'default',
        title: 'Welcome to ESSE',
        subtitle: 'Premium Organic Products for a Sustainable Future',
        cta_text: 'Shop Now',
        cta_link: '/products',
        image_url: null,
        background_color: 'linear-gradient(to bottom right, #f0fdf4, #dcfce7)',
        text_color: '#111827',
        display_mode: 'logo'
      };

      const allHeroSections = [...(heroes || []), defaultHero];
      setHeroSections(allHeroSections);
    } catch (error) {
      console.error('Error loading home data:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <CollegeInquiryPopup />
      {heroSections.length > 0 && (
        <div className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-blue-50">
          <div className="absolute inset-0 bg-grid-white/10 opacity-20"></div>
          <div className="relative">
            {heroSections.map((hero, index) => {
              const isBackgroundMode = hero.display_mode === 'background';
              const isActive = index === currentSlide;

              return (
                <div
                  key={hero.id}
                  className={`w-full transition-all duration-1000 ease-in-out ${
                    isActive ? 'opacity-100 relative z-10' : 'opacity-0 absolute inset-0 z-0 pointer-events-none'
                  }`}
                >
                  <div
                    className={`relative w-full ${isBackgroundMode ? 'min-h-[600px] md:min-h-[700px] lg:min-h-[800px] flex items-center' : 'min-h-[600px] md:min-h-[700px] flex items-center'}`}
                    style={{
                      background: hero.id === 'default'
                        ? 'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 50%, #bae6fd 100%)'
                        : hero.background_color
                    }}
                  >
                    {isBackgroundMode && hero.image_url && (
                      <>
                        <div
                          className="absolute inset-0 z-0"
                          style={{
                            backgroundImage: `url(${hero.image_url})`,
                            backgroundSize: 'cover',
                            backgroundPosition: 'center',
                            backgroundRepeat: 'no-repeat'
                          }}
                        />
                        <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-black/60 to-black/70 z-[1]"></div>
                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent z-[1]"></div>
                      </>
                    )}

                    <div className={`container max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 ${isBackgroundMode ? 'relative z-10' : ''}`}>
                      {isBackgroundMode ? (
                        <div className="max-w-4xl py-16 md:py-20">
                          <div className="space-y-6 md:space-y-8">
                            <h1
                              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight"
                              style={{
                                color: '#ffffff',
                                textShadow: '2px 2px 8px rgba(0,0,0,0.7), 0 0 20px rgba(0,0,0,0.4)'
                              }}
                            >
                              {hero.title}
                            </h1>
                            {hero.subtitle && (
                              <p
                                className="text-lg sm:text-xl md:text-2xl leading-relaxed max-w-3xl"
                                style={{
                                  color: '#ffffff',
                                  textShadow: '2px 2px 6px rgba(0,0,0,0.7)',
                                  opacity: 0.95
                                }}
                              >
                                {hero.subtitle}
                              </p>
                            )}
                            {hero.cta_text && hero.cta_link && (
                              <div className="pt-4">
                                <Link
                                  to={hero.cta_link}
                                  className="inline-flex items-center gap-3 px-8 py-4 bg-white text-blue-600 rounded-xl font-bold hover:shadow-2xl transition-all hover:scale-105 text-base md:text-lg shadow-xl group"
                                >
                                  {hero.cta_text}
                                  <ArrowRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1 transition-transform" />
                                </Link>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="flex flex-col-reverse md:flex-row items-center justify-between gap-8 md:gap-12 py-12 md:py-16">
                          {hero.image_url && (
                            <div className="w-full md:w-1/2 flex justify-center animate-fade-in">
                              <div className="relative w-full max-w-md">
                                <img
                                  src={hero.image_url}
                                  alt={hero.title}
                                  className="w-full h-auto object-contain transform hover:scale-105 transition-transform duration-500"
                                />
                              </div>
                            </div>
                          )}
                          <div className="w-full md:w-1/2 text-center md:text-left space-y-6">
                            <h1
                              className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold leading-tight"
                              style={{ color: hero.text_color }}
                            >
                              {hero.title}
                            </h1>
                            {hero.subtitle && (
                              <p
                                className="text-base sm:text-lg md:text-xl lg:text-2xl leading-relaxed"
                                style={{ color: hero.text_color, opacity: 0.85 }}
                              >
                                {hero.subtitle}
                              </p>
                            )}
                            {hero.cta_text && hero.cta_link && (
                              <div className="pt-2">
                                <Link
                                  to={hero.cta_link}
                                  className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl font-bold hover:shadow-xl transition-all hover:scale-105 text-base md:text-lg group"
                                >
                                  {hero.cta_text}
                                  <ArrowRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1 transition-transform" />
                                </Link>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {heroSections.length > 1 && (
            <>
              <button
                onClick={prevSlide}
                className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 bg-white/95 backdrop-blur-sm hover:bg-white text-gray-800 p-4 rounded-full shadow-2xl transition-all hover:scale-110"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-7 h-7" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 bg-white/95 backdrop-blur-sm hover:bg-white text-gray-800 p-4 rounded-full shadow-2xl transition-all hover:scale-110"
                aria-label="Next slide"
              >
                <ChevronRight className="w-7 h-7" />
              </button>

              <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex gap-3 bg-black/30 backdrop-blur-md px-6 py-3 rounded-full">
                {heroSections.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => goToSlide(index)}
                    className={`rounded-full transition-all ${
                      index === currentSlide
                        ? 'bg-white w-12 h-3'
                        : 'bg-white/50 hover:bg-white/75 w-3 h-3'
                    }`}
                    aria-label={`Go to slide ${index + 1}`}
                  />
                ))}
              </div>
            </>
          )}
        </div>
      )}

      <div className="py-24 bg-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-blue-50/50 to-transparent"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-20">
            <span className="inline-block px-6 py-3 bg-blue-100 text-blue-700 rounded-full text-sm font-bold mb-6 tracking-wide">WHY CHOOSE US</span>
            <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-gray-900 mb-6 leading-tight">
              Excellence in Every Detail
            </h2>
            <p className="text-gray-600 text-xl sm:text-2xl max-w-3xl mx-auto leading-relaxed">
              Experience the ESSE difference with our commitment to quality and innovation
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-600 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"></div>
              <div className="relative bg-white rounded-3xl p-10 shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-100 group-hover:border-blue-200 group-hover:-translate-y-2">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-lg">
                  <Leaf className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-black text-2xl mb-4 text-gray-900">100% Organic</h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  Certified organic products sourced from trusted farms
                </p>
              </div>
            </div>

            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-600 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"></div>
              <div className="relative bg-white rounded-3xl p-10 shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-100 group-hover:border-blue-200 group-hover:-translate-y-2">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-lg">
                  <Shield className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-black text-2xl mb-4 text-gray-900">Quality Assured</h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  Rigorous quality checks for every product
                </p>
              </div>
            </div>

            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-400 to-blue-600 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"></div>
              <div className="relative bg-white rounded-3xl p-10 shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-100 group-hover:border-blue-200 group-hover:-translate-y-2">
                <div className="bg-gradient-to-br from-blue-500 to-blue-600 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-lg">
                  <Truck className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-black text-2xl mb-4 text-gray-900">Fast Delivery</h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  Quick and reliable delivery to your doorstep
                </p>
              </div>
            </div>

            <div className="group relative">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-blue-700 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 blur-xl"></div>
              <div className="relative bg-white rounded-3xl p-10 shadow-xl hover:shadow-2xl transition-all duration-300 border border-gray-100 group-hover:border-blue-300 group-hover:-translate-y-2">
                <div className="bg-gradient-to-br from-blue-600 to-blue-700 w-20 h-20 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-lg">
                  <Award className="w-10 h-10 text-white" />
                </div>
                <h3 className="font-black text-2xl mb-4 text-gray-900">Best Value</h3>
                <p className="text-gray-600 leading-relaxed text-lg">
                  Competitive pricing with B2B discounts
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {featuredProducts.length > 0 && (
        <div className="py-24 bg-gradient-to-b from-white to-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-20">
              <span className="inline-block px-6 py-3 bg-blue-100 text-blue-700 rounded-full text-sm font-bold mb-6 tracking-wide">FEATURED COLLECTION</span>
              <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black text-gray-900 mb-6 leading-tight">
                Our Premium Products
              </h2>
              <p className="text-gray-600 text-xl sm:text-2xl max-w-3xl mx-auto leading-relaxed">
                Handpicked selection of our finest organic offerings
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredProducts.map((product, idx) => (
                <Link
                  key={product.id}
                  to={`/products/${product.id}`}
                  className="group relative bg-white rounded-3xl shadow-xl overflow-hidden hover:shadow-2xl transition-all duration-500 hover:-translate-y-3 border border-gray-100"
                  style={{ animationDelay: `${idx * 100}ms` }}
                >
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-400/0 to-blue-600/0 group-hover:from-blue-400/10 group-hover:to-blue-600/10 transition-all duration-500 z-10"></div>

                  <div className="relative h-72 bg-gradient-to-br from-gray-50 to-gray-100 overflow-hidden">
                    {product.product_images && product.product_images.length > 0 ? (
                      <img
                        src={product.product_images[0].image_url}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Leaf className="w-24 h-24 text-blue-300" />
                      </div>
                    )}
                    {product.is_organic_certified && (
                      <div className="absolute top-4 right-4 bg-blue-600 text-white px-4 py-2 rounded-full text-xs font-black shadow-lg flex items-center gap-2">
                        <CheckCircle className="w-4 h-4" />
                        CERTIFIED
                      </div>
                    )}
                  </div>

                  <div className="p-8">
                    <h3 className="font-black text-2xl mb-3 text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 min-h-[3.5rem]">
                      {product.name}
                    </h3>
                    {product.short_description && (
                      <p className="text-gray-600 text-base mb-6 line-clamp-2 leading-relaxed">
                        {product.short_description}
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

            <div className="text-center mt-20">
              <Link
                to="/products"
                className="inline-flex items-center gap-4 px-12 py-6 bg-blue-600 text-white rounded-2xl font-black hover:bg-blue-700 hover:shadow-2xl transition-all hover:scale-105 text-xl group"
              >
                Explore All Products
                <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform" />
              </Link>
            </div>
          </div>
        </div>
      )}

      <div className="py-32 bg-gradient-to-br from-blue-600 via-blue-500 to-blue-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/10"></div>
        <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-700/50 to-transparent"></div>
        <div className="absolute bottom-0 left-0 w-1/2 h-full bg-gradient-to-r from-blue-700/50 to-transparent"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <span className="inline-block px-6 py-3 bg-white/20 backdrop-blur-sm text-white rounded-full text-sm font-bold mb-8 tracking-wide">B2B SOLUTIONS</span>
          <h2 className="text-5xl sm:text-6xl lg:text-7xl font-black mb-8 leading-tight">
            Partner With Us
          </h2>
          <p className="text-xl sm:text-2xl lg:text-3xl mb-12 text-blue-50 max-w-4xl mx-auto leading-relaxed font-medium">
            Unlock exclusive benefits with bulk orders, special pricing, and dedicated support for your business
          </p>
          <Link
            to="/b2b"
            className="inline-flex items-center gap-4 px-12 py-6 bg-white text-blue-600 rounded-2xl font-black hover:shadow-2xl transition-all hover:scale-105 text-xl group"
          >
            Explore B2B Solutions
            <ArrowRight className="w-7 h-7 group-hover:translate-x-2 transition-transform" />
          </Link>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-20 max-w-5xl mx-auto">
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
              <Users className="w-12 h-12 mb-4 mx-auto" />
              <h3 className="text-2xl font-black mb-2">5000+</h3>
              <p className="text-blue-100 text-lg">Happy Customers</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
              <Package className="w-12 h-12 mb-4 mx-auto" />
              <h3 className="text-2xl font-black mb-2">500+</h3>
              <p className="text-blue-100 text-lg">Products Available</p>
            </div>
            <div className="bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/20">
              <Star className="w-12 h-12 mb-4 mx-auto" />
              <h3 className="text-2xl font-black mb-2">4.9/5</h3>
              <p className="text-blue-100 text-lg">Customer Rating</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
