import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ImageUpload } from '@/components/ImageUpload';
import { toast } from 'sonner';
import { ArrowLeft, Save, Image, Trash2, Plus } from 'lucide-react';
import { categoryLabels, ServiceCategory } from '@/types/order';
import blazentraLogo from '@/assets/logo';

interface CategoryImage {
  id: string;
  category: string;
  image_url: string;
  description: string | null;
}

const allCategories: ServiceCategory[] = [
  'fast-food',
  'groceries',
  'clothes',
  'laundry',
  'delivery',
  'events',
  'shopping',
];

const CategoryImagesManagement = () => {
  const navigate = useNavigate();
  const [images, setImages] = useState<CategoryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    category: '' as ServiceCategory | '',
    image_url: '',
    description: '',
  });

  useEffect(() => {
    checkAuthAndLoad();
  }, []);

  const checkAuthAndLoad = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    
    if (!session) {
      navigate('/auth');
      return;
    }

    const { data: roles } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', session.user.id);

    if (!roles?.some(r => r.role === 'admin')) {
      navigate('/');
      return;
    }

    loadImages();
  };

  const loadImages = async () => {
    const { data, error } = await supabase
      .from('category_images')
      .select('*')
      .order('category');

    if (error) {
      toast.error('Failed to load category images');
    } else {
      setImages(data || []);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.category || !formData.image_url) {
      toast.error('Please select a category and upload an image');
      return;
    }

    const { error } = await supabase
      .from('category_images')
      .upsert({
        category: formData.category,
        image_url: formData.image_url,
        description: formData.description || null,
      }, {
        onConflict: 'category',
      });

    if (error) {
      toast.error('Failed to save category image');
    } else {
      toast.success('Category image saved!');
      loadImages();
      setShowForm(false);
      setFormData({ category: '', image_url: '', description: '' });
    }
  };

  const handleDelete = async (id: string) => {
    const { error } = await supabase
      .from('category_images')
      .delete()
      .eq('id', id);

    if (error) {
      toast.error('Failed to delete image');
    } else {
      toast.success('Image deleted');
      loadImages();
    }
  };

  // Get categories that don't have images yet
  const availableCategories = allCategories.filter(
    cat => !images.some(img => img.category === cat)
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/30 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <Button variant="ghost" onClick={() => navigate('/admin')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div className="flex items-center gap-3">
              <img src={blazentraLogo} alt="BLAZENTRA" className="h-10 w-10 rounded-lg" />
              <div>
                <h1 className="text-2xl font-bold">Category Images</h1>
                <p className="text-sm text-muted-foreground">
                  Add images for each service category (Admin only)
                </p>
              </div>
            </div>
          </div>
          {availableCategories.length > 0 && !showForm && (
            <Button variant="accent" onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Image
            </Button>
          )}
        </div>

        {/* Add Form */}
        {showForm && (
          <div className="bg-card rounded-2xl p-6 shadow-elevated mb-6">
            <h3 className="font-bold text-lg mb-4">Add Category Image</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value as ServiceCategory })}
                  className="w-full h-10 rounded-lg border border-input bg-background px-3"
                  required
                >
                  <option value="">Select a category</option>
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>{categoryLabels[cat]}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1.5">Image</label>
                <ImageUpload
                  currentImage={formData.image_url}
                  onUpload={(url) => setFormData({ ...formData, image_url: url })}
                  onRemove={() => setFormData({ ...formData, image_url: '' })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1.5">Description (Optional)</label>
                <Input
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g., Delicious fast food delivery"
                />
              </div>

              <div className="flex gap-2">
                <Button type="submit" variant="accent">
                  <Save className="w-4 h-4 mr-2" />
                  Save Image
                </Button>
                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                  Cancel
                </Button>
              </div>
            </form>
          </div>
        )}

        {/* Images Grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((img) => (
            <div key={img.id} className="bg-card rounded-2xl overflow-hidden shadow-elevated">
              <div className="h-40 relative">
                <img
                  src={img.image_url}
                  alt={categoryLabels[img.category as ServiceCategory]}
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => handleDelete(img.id)}
                  className="absolute top-2 right-2 p-2 bg-destructive text-white rounded-lg hover:bg-destructive/90"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4">
                <h3 className="font-bold">
                  {categoryLabels[img.category as ServiceCategory] || img.category}
                </h3>
                {img.description && (
                  <p className="text-sm text-muted-foreground">{img.description}</p>
                )}
              </div>
            </div>
          ))}
        </div>

        {images.length === 0 && !showForm && (
          <div className="text-center py-12 bg-card rounded-2xl">
            <Image className="w-12 h-12 mx-auto text-muted-foreground mb-3" />
            <p className="text-muted-foreground mb-4">No category images yet.</p>
            <Button variant="accent" onClick={() => setShowForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add First Image
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryImagesManagement;
