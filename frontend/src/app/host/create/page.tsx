'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/lib/auth-context';
import api from '@/lib/api';
import toast from 'react-hot-toast';

const CATEGORIES = [
  { value: 'APARTMENT', label: 'Apartment' },
  { value: 'HOUSE', label: 'House' },
  { value: 'VILLA', label: 'Villa' },
  { value: 'CABIN', label: 'Cabin' },
  { value: 'STUDIO', label: 'Studio' },
  { value: 'HOTEL', label: 'Hotel' },
  { value: 'RESORT', label: 'Resort' },
  { value: 'HOSTEL', label: 'Hostel' },
];

const AMENITIES = [
  'WiFi', 'Kitchen', 'Parking', 'Air Conditioning', 'TV', 'Washer',
  'Elevator', 'Gym', 'Pool', 'Fireplace', 'Garden', 'BBQ',
  'Pet Friendly', 'Beach Access', 'Hot Tub', 'Lake Access',
  'Workspace', 'Room Service', 'Spa', 'Breakfast',
];

export default function CreateListingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState('APARTMENT');
  const [maxGuests, setMaxGuests] = useState(2);
  const [bedrooms, setBedrooms] = useState(1);
  const [bathrooms, setBathrooms] = useState(1);
  const [amenities, setAmenities] = useState<string[]>([]);
  const [images, setImages] = useState<string[]>([]);
  const [imageUrl, setImageUrl] = useState('');

  const toggle = (a: string) => setAmenities(prev => prev.includes(a) ? prev.filter(x => x !== a) : [...prev, a]);
  const addImage = () => { if (imageUrl.trim()) { setImages(prev => [...prev, imageUrl.trim()]); setImageUrl(''); } };
  const removeImage = (i: number) => setImages(prev => prev.filter((_, idx) => idx !== i));
  const readFileAsDataUrl = (file: File) => new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const files = Array.from(input.files || []);

    if (!files.length) {
      return;
    }

    if (!user) {
      input.value = '';
      toast.error('Sign in first');
      router.push('/auth/login');
      return;
    }

    setUploadingImages(true);

    try {
      const uploadedImages = await Promise.all(
        files.map(async (file) => {
          const base64Image = await readFileAsDataUrl(file);
          const uploaded = await api.uploadImage(base64Image);
          return uploaded.url;
        })
      );

      setImages((prev) => [...prev, ...uploadedImages]);
      toast.success(`${uploadedImages.length} image${uploadedImages.length === 1 ? '' : 's'} uploaded`);
    } catch (err: any) {
      toast.error(err.message || 'Upload failed');
    } finally {
      setUploadingImages(false);
      input.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) { toast.error('Sign in first'); router.push('/auth/login'); return; }
    if (!title || !description || !price || !location) { toast.error('Fill required fields'); return; }

    setLoading(true);
    try {
      const listing = await api.createListing({
        title, description, price, location, category, maxGuests, bedrooms, bathrooms, amenities,
        images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'],
      });
      toast.success('Listing created');
      router.push(`/listing/${listing.id}`);
    } catch (err: any) { toast.error(err.message || 'Failed'); }
    finally { setLoading(false); }
  };

  return (
    <div className="max-w-2xl mx-auto px-6 py-8">
      <h1 className="text-xl font-semibold text-slate-50 mb-8">Create listing</h1>

      <form onSubmit={handleSubmit} className="space-y-8">
        {/* Basic */}
        <section className="space-y-4">
          <h2 className="text-sm font-semibold text-slate-50">Details</h2>
          <div>
            <label className="label">Title</label>
            <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Luxury Penthouse with City Views" className="input w-full" />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea required value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Describe your property…" className="input w-full resize-none" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Price per night (£)</label>
              <input type="number" required min="1" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="100" className="input w-full" />
            </div>
            <div>
              <label className="label">Location</label>
              <input type="text" required value={location} onChange={(e) => setLocation(e.target.value)} placeholder="London, UK" className="input w-full" />
            </div>
          </div>
        </section>

        {/* Category */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-50">Category</h2>
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.value} type="button" onClick={() => setCategory(c.value)}
                className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  category === c.value ? 'bg-amber-500 text-slate-900' : 'bg-slate-800 text-slate-300 border border-slate-700 hover:border-slate-600'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
        </section>

        {/* Counts */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-50">Property details</h2>
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Max guests', value: maxGuests, set: setMaxGuests },
              { label: 'Bedrooms', value: bedrooms, set: setBedrooms },
              { label: 'Bathrooms', value: bathrooms, set: setBathrooms },
            ].map((f) => (
              <div key={f.label}>
                <label className="label">{f.label}</label>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => f.set(Math.max(1, f.value - 1))} className="w-8 h-8 rounded bg-slate-700 text-slate-300 flex items-center justify-center hover:bg-slate-600 transition-colors text-sm">−</button>
                  <span className="text-sm font-medium text-slate-200 w-6 text-center">{f.value}</span>
                  <button type="button" onClick={() => f.set(f.value + 1)} className="w-8 h-8 rounded bg-slate-700 text-slate-300 flex items-center justify-center hover:bg-slate-600 transition-colors text-sm">+</button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Amenities */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-50">Amenities</h2>
          <div className="flex flex-wrap gap-2">
            {AMENITIES.map((a) => (
              <button
                key={a} type="button" onClick={() => toggle(a)}
                className={`px-3 py-2 rounded-lg text-sm transition-colors ${
                  amenities.includes(a) ? 'bg-amber-500/10 text-amber-500 border border-amber-500/30' : 'bg-slate-800 text-slate-400 border border-slate-700 hover:border-slate-600'
                }`}
              >
                {a}
              </button>
            ))}
          </div>
        </section>

        {/* Images */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-slate-50">Photos</h2>
          <div>
            <label className="label">Upload from device</label>
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageUpload}
              className="block w-full text-sm text-slate-400 file:mr-4 file:rounded-lg file:border-0 file:bg-slate-800 file:px-4 file:py-2 file:text-sm file:font-medium file:text-slate-200 hover:file:bg-slate-700"
            />
            <p className="mt-2 text-xs text-slate-500">
              {uploadingImages ? 'Uploading to Cloudinary…' : 'Uploads go through the backend and are stored in Cloudinary.'}
            </p>
          </div>
          <div className="flex gap-2">
            <input type="url" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Image URL" className="input flex-1 text-sm" />
            <button type="button" onClick={addImage} className="btn-secondary text-sm !py-2 !px-4">Add</button>
          </div>
          {images.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {images.map((img, i) => (
                <div key={i} className="relative group rounded overflow-hidden">
                  <img src={img} alt="" className="w-full h-24 object-cover" />
                  <button
                    type="button" onClick={() => removeImage(i)}
                    className="absolute top-1.5 right-1.5 w-5 h-5 rounded bg-slate-900/80 text-slate-300 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>

        <button type="submit" disabled={loading || uploadingImages} className="btn-primary w-full disabled:opacity-50">
          {loading ? 'Creating…' : uploadingImages ? 'Uploading photos…' : 'Create listing'}
        </button>
      </form>
    </div>
  );
}
