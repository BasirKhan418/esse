import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { Image, Plus, Edit, Trash2, X, Eye, EyeOff } from 'lucide-react';

interface HeroSection {
  id: string;
  title: string;
  subtitle: string;
  cta_text: string;
  cta_link: string;
  image_url: string;
  mobile_image_url: string;
  background_color: string;
  text_color: string;
  display_mode: 'logo' | 'background';
  sort_order: number;
  is_active: boolean;
  start_date: string;
  end_date: string;
  created_at: string;
}

export function HeroSectionManagement() {
  const [sections, setSections] = useState<HeroSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingSection, setEditingSection] = useState<HeroSection | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    subtitle: '',
    cta_text: '',
    cta_link: '',
    image_url: '',
    mobile_image_url: '',
    background_color: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)',
    text_color: '#111827',
    display_mode: 'logo' as 'logo' | 'background',
    sort_order: 0,
    is_active: true,
    start_date: new Date().toISOString().split('T')[0],
    end_date: ''
  });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    loadSections();
    initializeDefaultStyles();
  }, []);

  const initializeDefaultStyles = () => {
    const defaultGradient = 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)';
    const defaultTextColor = '#111827';

    setFormData(prev => ({
      ...prev,
      background_color: defaultGradient,
      text_color: defaultTextColor
    }));
  };

  const loadSections = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('hero_sections')
        .select('*')
        .order('sort_order', { ascending: true });

      if (error) throw error;
      setSections(data || []);
    } catch (error) {
      console.error('Error loading hero sections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      await supabase.auth.getSession();
      const { data: sessionData } = await supabase.auth.getSession();
      if (!sessionData.session) {
        alert('Your session has expired. Please refresh the page and log in again.');
        setUploading(false);
        return;
      }

      let imageUrl = formData.image_url;

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `hero-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;

        const { error: uploadError } = await supabase.storage
          .from('product-images')
          .upload(fileName, imageFile, {
            cacheControl: '3600',
            upsert: false
          });

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('product-images')
          .getPublicUrl(fileName);

        imageUrl = publicUrl;
      }

      const heroData = {
        ...formData,
        image_url: imageUrl,
        mobile_image_url: imageUrl
      };
      if (editingSection) {
        const { error } = await supabase
          .from('hero_sections')
          .update(heroData)
          .eq('id', editingSection.id);

        if (error) throw error;

        await supabase.from('crm_activities').insert({
          activity_type: 'hero_section_updated',
          entity_type: 'hero_section',
          entity_id: editingSection.id,
          description: `Hero section "${formData.title}" updated`,
          metadata: heroData
        });
      } else {
        const { error } = await supabase
          .from('hero_sections')
          .insert([heroData]);

        if (error) throw error;

        await supabase.from('crm_activities').insert({
          activity_type: 'hero_section_created',
          entity_type: 'hero_section',
          description: `New hero section "${formData.title}" created`,
          metadata: heroData
        });
      }

      resetForm();
      await loadSections();
    } catch (error: any) {
      console.error('Error saving hero section:', error);
      alert(`Failed to save hero section: ${error.message || 'Please try again.'}`);
    } finally {
      setUploading(false);
    }
  };

  const deleteSection = async (id: string) => {
    if (!confirm('Are you sure you want to delete this hero section?')) return;

    try {
      const { error } = await supabase
        .from('hero_sections')
        .delete()
        .eq('id', id);

      if (error) throw error;

      await supabase.from('crm_activities').insert({
        activity_type: 'hero_section_deleted',
        entity_type: 'hero_section',
        entity_id: id,
        description: 'Hero section deleted'
      });

      loadSections();
    } catch (error) {
      console.error('Error deleting hero section:', error);
    }
  };

  const editSection = (section: HeroSection) => {
    setEditingSection(section);
    setFormData({
      title: section.title,
      subtitle: section.subtitle,
      cta_text: section.cta_text,
      cta_link: section.cta_link,
      image_url: section.image_url,
      mobile_image_url: section.mobile_image_url,
      background_color: section.background_color,
      text_color: section.text_color,
      display_mode: section.display_mode || 'logo',
      sort_order: section.sort_order,
      is_active: section.is_active,
      start_date: section.start_date.split('T')[0],
      end_date: section.end_date ? section.end_date.split('T')[0] : ''
    });
    setShowForm(true);
  };

  const resetForm = () => {
    const defaultGradient = 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 50%, #bbf7d0 100%)';
    const defaultTextColor = '#111827';

    setFormData({
      title: '',
      subtitle: '',
      cta_text: '',
      cta_link: '',
      image_url: '',
      mobile_image_url: '',
      background_color: defaultGradient,
      text_color: defaultTextColor,
      display_mode: 'logo',
      sort_order: 0,
      is_active: true,
      start_date: new Date().toISOString().split('T')[0],
      end_date: ''
    });
    setEditingSection(null);
    setShowForm(false);
    setImageFile(null);
    setUploading(false);
  };

  const toggleSectionStatus = async (section: HeroSection) => {
    try {
      const { error } = await supabase
        .from('hero_sections')
        .update({ is_active: !section.is_active })
        .eq('id', section.id);

      if (error) throw error;
      loadSections();
    } catch (error) {
      console.error('Error toggling section status:', error);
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
        <h1 className="text-3xl font-bold text-gray-900">Hero Sections</h1>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-green-700"
        >
          <Plus className="w-5 h-5" />
          Add Hero Section
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
          <p className="text-sm text-gray-600">Total Sections</p>
          <p className="text-2xl font-bold text-gray-900">{sections.length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-blue-500">
          <p className="text-sm text-gray-600">Active Sections</p>
          <p className="text-2xl font-bold text-gray-900">{sections.filter(s => s.is_active).length}</p>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-md border-l-4 border-gray-500">
          <p className="text-sm text-gray-600">Inactive Sections</p>
          <p className="text-2xl font-bold text-gray-900">{sections.filter(s => !s.is_active).length}</p>
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((section) => (
          <div key={section.id} className="bg-white rounded-lg shadow-md overflow-hidden">
            <div className="md:flex">
              <div className="md:w-1/3">
                {section.image_url ? (
                  <img
                    src={section.image_url}
                    alt={section.title}
                    className="w-full h-48 md:h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-48 md:h-full bg-gray-200 flex items-center justify-center">
                    <Image className="w-12 h-12 text-gray-400" />
                  </div>
                )}
              </div>

              <div className="md:w-2/3 p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{section.title}</h3>
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        section.is_active ? 'bg-blue-100 text-green-800' : 'bg-gray-100 text-gray-800'
                      }`}>
                        {section.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                    {section.subtitle && (
                      <p className="text-gray-600 mb-3">{section.subtitle}</p>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => toggleSectionStatus(section)}
                      className={`p-2 rounded ${
                        section.is_active ? 'text-gray-600 hover:bg-gray-100' : 'text-blue-600 hover:bg-blue-50'
                      }`}
                      title={section.is_active ? 'Hide' : 'Show'}
                    >
                      {section.is_active ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                    <button
                      onClick={() => editSection(section)}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded"
                      title="Edit"
                    >
                      <Edit className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => deleteSection(section.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded"
                      title="Delete"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                  {section.cta_text && (
                    <div>
                      <span className="text-gray-600">CTA Button:</span>
                      <p className="font-medium">{section.cta_text}</p>
                    </div>
                  )}
                  {section.cta_link && (
                    <div>
                      <span className="text-gray-600">CTA Link:</span>
                      <p className="font-medium text-blue-600 truncate">{section.cta_link}</p>
                    </div>
                  )}
                  <div>
                    <span className="text-gray-600">Sort Order:</span>
                    <p className="font-medium">{section.sort_order}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Valid Until:</span>
                    <p className="font-medium">
                      {section.end_date ? new Date(section.end_date).toLocaleDateString() : 'No expiry'}
                    </p>
                  </div>
                </div>

                <div className="flex gap-2">
                  <div
                    className="w-8 h-8 rounded border border-gray-300"
                    style={{ backgroundColor: section.background_color }}
                    title={`Background: ${section.background_color}`}
                  />
                  <div
                    className="w-8 h-8 rounded border border-gray-300"
                    style={{ backgroundColor: section.text_color }}
                    title={`Text: ${section.text_color}`}
                  />
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {sections.length === 0 && (
        <div className="text-center py-12 bg-white rounded-lg shadow-md">
          <Image className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No hero sections yet</h3>
          <p className="text-gray-600 mb-4">Create your first hero section to showcase on the homepage</p>
          <button
            onClick={() => setShowForm(true)}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-green-700"
          >
            Create First Section
          </button>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingSection ? 'Edit Hero Section' : 'Create Hero Section'}
                </h2>
                <button onClick={resetForm} className="text-gray-400 hover:text-gray-600">
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Title *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="e.g., Welcome to ESSE Organics"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subtitle
                </label>
                <textarea
                  value={formData.subtitle}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Supporting text..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={formData.cta_text}
                    onChange={(e) => setFormData({ ...formData, cta_text: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Shop Now"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    CTA Link
                  </label>
                  <input
                    type="text"
                    value={formData.cta_link}
                    onChange={(e) => setFormData({ ...formData, cta_link: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="/products"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Background Image *
                </label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) setImageFile(file);
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {formData.image_url && !imageFile && (
                  <div className="mt-2">
                    <img src={formData.image_url} alt="Current" className="h-32 rounded object-cover" />
                    <p className="text-xs text-gray-500 mt-1">Current image (upload new to replace)</p>
                  </div>
                )}
                {imageFile && (
                  <p className="text-sm text-blue-600 mt-1">New image ready to upload: {imageFile.name}</p>
                )}
                {!formData.image_url && !imageFile && (
                  <p className="text-xs text-gray-500 mt-1">Upload a responsive background image (recommended: 1920x1080px, will adapt to all screens)</p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Display Mode *
                </label>
                <select
                  value={formData.display_mode}
                  onChange={(e) => {
                    const newMode = e.target.value as 'logo' | 'background';
                    setFormData({
                      ...formData,
                      display_mode: newMode,
                      text_color: newMode === 'background' ? '#ffffff' : '#111827'
                    });
                  }}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="logo">Logo Mode (Side-by-side layout)</option>
                  <option value="background">Background Mode (Full background image)</option>
                </select>
                <p className="text-xs text-gray-500 mt-1">
                  {formData.display_mode === 'logo'
                    ? 'Image displays as a logo on the right side with text on the left'
                    : 'Image covers the entire hero section with text overlaid'}
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Background Styling
                  </label>
                  <div
                    className="w-full h-24 rounded-lg border-2 border-gray-300 flex items-center justify-center"
                    style={{ background: formData.background_color }}
                  >
                    <div
                      className="px-6 py-3 rounded-lg font-bold text-lg"
                      style={{ color: formData.text_color }}
                    >
                      Preview: {formData.title || 'Your Hero Section'}
                    </div>
                  </div>
                  <p className="text-xs text-blue-600 mt-2 font-medium">
                    ✓ Automatically matches homepage gradient and text styling
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sort Order
                </label>
                <input
                  type="number"
                  value={formData.sort_order}
                  onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0"
                />
              </div>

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

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                  className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                />
                <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                  Active (show on homepage)
                </label>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  type="submit"
                  disabled={uploading || (!formData.image_url && !imageFile)}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {uploading ? 'Uploading...' : editingSection ? 'Update Section' : 'Create Section'}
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
