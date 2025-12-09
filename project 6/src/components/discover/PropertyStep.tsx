import { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { Input } from '../ui/Input';
import { uploadPropertyImage } from '../../lib/imageUpload';

interface PropertyStepProps {
  formData: any;
  onChange: (field: string, value: any) => void;
  userId: string;
}

export function PropertyStep({ formData, onChange, userId }: PropertyStepProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const handleImageClick = () => {
    fileInputRef.current?.click();
  };

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      setUploadError('Image must be less than 5MB');
      return;
    }

    setUploading(true);
    setUploadError(null);

    const { url, error } = await uploadPropertyImage(file, userId);

    if (error || !url) {
      setUploadError('Failed to upload image. Please try again.');
      setUploading(false);
      return;
    }

    onChange('cover_image_url', url);
    setUploading(false);
  };

  const handleRemoveImage = () => {
    onChange('cover_image_url', null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-medium text-[#1C1917] mb-4">Property Essentials</h2>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-[#1C1917] mb-1.5">
              Property Photo <span className="text-[#A8A29E] font-normal">(Optional)</span>
            </label>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/jpg,image/png,image/webp,image/heic"
              onChange={handleImageChange}
              className="hidden"
            />
            {formData.cover_image_url ? (
              <div className="relative rounded-xl overflow-hidden border border-[#E6E2DE]">
                <img
                  src={formData.cover_image_url}
                  alt="Property"
                  className="w-full aspect-[16/9] object-cover"
                />
                <button
                  onClick={handleRemoveImage}
                  className="absolute top-2 right-2 w-8 h-8 bg-black/50 rounded-full flex items-center justify-center hover:bg-black/70 transition-colors"
                >
                  <X size={18} className="text-white" />
                </button>
              </div>
            ) : (
              <div
                onClick={handleImageClick}
                className="border-2 border-dashed border-[#E6E2DE] rounded-xl p-8 text-center hover:border-[#C4745A]/50 transition-colors cursor-pointer"
              >
                {uploading ? (
                  <>
                    <Loader2 className="mx-auto mb-2 text-[#C4745A] animate-spin" size={32} />
                    <p className="text-sm text-[#A8A29E]">Uploading...</p>
                  </>
                ) : (
                  <>
                    <Upload className="mx-auto mb-2 text-[#A8A29E]" size={32} />
                    <p className="text-sm text-[#A8A29E]">Tap to upload property image</p>
                    {uploadError && (
                      <p className="text-xs text-[#C97564] mt-2">{uploadError}</p>
                    )}
                  </>
                )}
              </div>
            )}
          </div>

          <Input
            label="Property Address"
            placeholder="123 Main St, Denver, CO 80202"
            value={formData.address || ''}
            onChange={(e) => onChange('address', e.target.value)}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Purchase Price"
              type="number"
              placeholder="0"
              value={formData.purchase_price || ''}
              onChange={(e) => onChange('purchase_price', parseFloat(e.target.value) || 0)}
              required
            />
            <Input
              label="Square Footage"
              type="number"
              placeholder="0"
              value={formData.sqft || ''}
              onChange={(e) => onChange('sqft', parseFloat(e.target.value) || 0)}
              required
            />
          </div>

          <div className="grid grid-cols-3 gap-3">
            <Input
              label="Bedrooms"
              type="number"
              placeholder="0"
              value={formData.beds || ''}
              onChange={(e) => onChange('beds', parseInt(e.target.value) || 0)}
              required
            />
            <Input
              label="Bathrooms"
              type="number"
              step="0.5"
              placeholder="0"
              value={formData.baths || ''}
              onChange={(e) => onChange('baths', parseFloat(e.target.value) || 0)}
              required
            />
            <Input
              label="Year Built"
              type="number"
              placeholder="2000"
              value={formData.year_built || ''}
              onChange={(e) => onChange('year_built', parseInt(e.target.value) || null)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
