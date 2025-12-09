import { supabase } from './supabase';

export async function uploadPropertyImage(file: File, userId: string): Promise<{ url: string | null; error: Error | null }> {
  try {
    const fileExt = file.name.split('.').pop();
    const fileName = `${userId}/${Date.now()}.${fileExt}`;

    const { data, error } = await supabase.storage
      .from('property-images')
      .upload(fileName, file, {
        cacheControl: '3600',
        upsert: false
      });

    if (error) {
      throw error;
    }

    const { data: { publicUrl } } = supabase.storage
      .from('property-images')
      .getPublicUrl(data.path);

    return { url: publicUrl, error: null };
  } catch (error) {
    console.error('Error uploading image:', error);
    return { url: null, error: error as Error };
  }
}

export async function deletePropertyImage(url: string, userId: string): Promise<{ error: Error | null }> {
  try {
    const path = url.split('/property-images/').pop();
    if (!path || !path.startsWith(userId)) {
      throw new Error('Invalid image path or unauthorized');
    }

    const { error } = await supabase.storage
      .from('property-images')
      .remove([path]);

    if (error) {
      throw error;
    }

    return { error: null };
  } catch (error) {
    console.error('Error deleting image:', error);
    return { error: error as Error };
  }
}
