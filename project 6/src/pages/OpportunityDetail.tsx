import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Menu, Home as HomeIcon, Camera } from 'lucide-react';
import { supabase, type Opportunity } from '../lib/supabase';
import { OverviewTab } from '../components/opportunity/OverviewTab';
import { ExitStrategyTab } from '../components/opportunity/ExitStrategyTab';
import { DocumentsTab } from '../components/opportunity/DocumentsTab';
import { BottomNav } from '../components/layout/BottomNav';
import { uploadPropertyImage } from '../lib/imageUpload';

type Tab = 'overview' | 'exit_strategy' | 'documents';

interface OpportunityDetailProps {
  userId: string;
}

export function OpportunityDetail({ userId }: OpportunityDetailProps) {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [opportunity, setOpportunity] = useState<Opportunity | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (id) {
      fetchOpportunity();
    }
  }, [id]);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 150);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchOpportunity = async () => {
    try {
      const { data, error } = await supabase
        .from('opportunities')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      setOpportunity(data);
    } catch (error) {
      console.error('Error fetching opportunity:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateOpportunity = async (updates: Partial<Opportunity>) => {
    if (!opportunity) return;

    try {
      const { data, error } = await supabase
        .from('opportunities')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', opportunity.id)
        .select()
        .single();

      if (error) throw error;
      setOpportunity(data);
    } catch (error) {
      console.error('Error updating opportunity:', error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !opportunity) return;

    setUploadingImage(true);
    const { url, error } = await uploadPropertyImage(file, userId);

    if (error || !url) {
      console.error('Failed to upload image:', error);
      setUploadingImage(false);
      return;
    }

    await handleUpdateOpportunity({ cover_image_url: url });
    setUploadingImage(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F7] flex items-center justify-center">
        <p className="text-[#A8A29E]">Loading...</p>
      </div>
    );
  }

  if (!opportunity) {
    return null;
  }

  return (
    <div
      className="min-h-dvh bg-[#FAF9F7]"
      style={{
        paddingBottom: 'calc(80px + env(safe-area-inset-bottom))'
      }}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp,image/heic"
        onChange={handleImageUpload}
        className="hidden"
      />

      <header
        className={`fixed top-0 left-0 right-0 z-50 bg-white border-b border-[#E6E2DE] transition-all duration-200 ${
          isScrolled ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-full pointer-events-none'
        }`}
        style={{ paddingTop: 'env(safe-area-inset-top)' }}
      >
        <div className="flex items-center justify-between px-4 h-14">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center">
              <ChevronLeft className="w-5 h-5 text-[#1C1917]" />
            </button>
            <span className="text-base font-medium text-[#1C1917] truncate">
              {opportunity.address || 'Untitled Property'}
            </span>
          </div>
          <button onClick={() => setMenuOpen(!menuOpen)} className="w-10 h-10 flex items-center justify-center">
            <Menu className="w-5 h-5 text-[#1C1917]" />
          </button>
        </div>
      </header>

      <div className="flex items-center justify-between px-4 py-3" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <button
          onClick={() => navigate(-1)}
          className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-[#E6E2DE]/50 transition-all"
        >
          <ChevronLeft className="w-5 h-5 text-[#1C1917]" />
        </button>
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-[#E6E2DE]/50 transition-all"
        >
          <Menu className="w-5 h-5 text-[#1C1917]" />
        </button>
      </div>

      <button
        onClick={() => fileInputRef.current?.click()}
        disabled={uploadingImage}
        className="relative w-full h-40 bg-[#E6E2DE] flex items-center justify-center group"
      >
        {opportunity.cover_image_url ? (
          <img
            src={opportunity.cover_image_url}
            alt={opportunity.address}
            className="w-full h-full object-cover"
          />
        ) : (
          <HomeIcon className="w-12 h-12 text-[#A8A29E]" />
        )}

        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white/90 rounded-full p-2">
            <Camera className="w-5 h-5 text-[#1C1917]" />
          </div>
        </div>

        <div className="absolute bottom-2 right-2 bg-white/90 rounded-full p-1.5 shadow-sm">
          <Camera className="w-4 h-4 text-[#A8A29E]" />
        </div>
      </button>

      <div className="px-4 py-4">
        <h1 className="text-2xl font-medium text-[#1C1917] mb-1">
          {opportunity.address || 'Untitled Property'}
        </h1>
        <p className="text-sm text-[#A8A29E]">Discover Phase</p>
      </div>

      <div className="sticky top-0 z-40 bg-[#FAF9F7] px-4 py-3 border-b border-[#E6E2DE]" style={{ top: 'env(safe-area-inset-top)' }}>
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 text-sm font-medium rounded-full transition-all ${
              activeTab === 'overview'
                ? 'bg-[#4A6156] text-white'
                : 'bg-[#E6E2DE] text-[#1C1917]'
            }`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab('exit_strategy')}
            className={`px-4 py-2 text-sm font-medium rounded-full transition-all ${
              activeTab === 'exit_strategy'
                ? 'bg-[#4A6156] text-white'
                : 'bg-[#E6E2DE] text-[#1C1917]'
            }`}
          >
            Exit Strategy
          </button>
          <button
            onClick={() => setActiveTab('documents')}
            className={`px-4 py-2 text-sm font-medium rounded-full transition-all ${
              activeTab === 'documents'
                ? 'bg-[#4A6156] text-white'
                : 'bg-[#E6E2DE] text-[#1C1917]'
            }`}
          >
            Documents
          </button>
        </div>
      </div>

      <div>
        {activeTab === 'overview' && (
          <OverviewTab opportunity={opportunity} onUpdate={handleUpdateOpportunity} />
        )}
        {activeTab === 'exit_strategy' && (
          <ExitStrategyTab opportunity={opportunity} onUpdate={handleUpdateOpportunity} />
        )}
        {activeTab === 'documents' && <DocumentsTab />}
      </div>

      <BottomNav />
    </div>
  );
}
