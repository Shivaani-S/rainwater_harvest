import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface AssessmentData {
  id?: string;
  timestamp?: string;
  location: string;
  roof_area: number;
  residents: number;
  open_space?: number;
  harvestable_water: number;
  structure: string;
  photo_url?: string;
}

// LocalStorage fallback keys
const STORAGE_KEYS = {
  ASSESSMENTS: 'rtrwh_assessments',
  PHOTOS: 'rtrwh_photos'
};

// Save assessment to Supabase with localStorage fallback
export const saveAssessment = async (assessmentData: AssessmentData): Promise<string | null> => {
  try {
    const { data, error } = await supabase
      .from('assessments')
      .insert([assessmentData])
      .select('id')
      .single();

    if (error) throw error;
    
    return data.id;
  } catch (error) {
    console.warn('Supabase failed, using localStorage:', error);
    
    // Fallback to localStorage
    const assessments = getLocalAssessments();
    const newAssessment = {
      ...assessmentData,
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString()
    };
    
    assessments.push(newAssessment);
    localStorage.setItem(STORAGE_KEYS.ASSESSMENTS, JSON.stringify(assessments));
    
    return newAssessment.id;
  }
};

// Upload roof photo to Supabase Storage with localStorage fallback
export const uploadRoofPhoto = async (file: File): Promise<string | null> => {
  try {
    const fileName = `${Date.now()}-${file.name}`;
    const filePath = `roof-photos/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('roof_photos')
      .upload(filePath, file);

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from('roof_photos')
      .getPublicUrl(filePath);

    return data.publicUrl;
    
  } catch (error) {
    console.warn('Supabase storage failed, using localStorage:', error);
    
    // Fallback to localStorage (base64 encoding)
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        const photoId = crypto.randomUUID();
        
        // Store in localStorage
        const photos = getLocalPhotos();
        photos[photoId] = result;
        localStorage.setItem(STORAGE_KEYS.PHOTOS, JSON.stringify(photos));
        
        resolve(`local:${photoId}`);
      };
      reader.readAsDataURL(file);
    });
  }
};

// Get recent assessments
export const getRecentAssessments = async (limit: number = 10): Promise<AssessmentData[]> => {
  try {
    const { data, error } = await supabase
      .from('assessments')
      .select('*')
      .order('timestamp', { ascending: false })
      .limit(limit);

    if (error) throw error;
    
    return data || [];
  } catch (error) {
    console.warn('Supabase failed, using localStorage:', error);
    
    // Fallback to localStorage
    const assessments = getLocalAssessments();
    return assessments
      .sort((a, b) => new Date(b.timestamp || '').getTime() - new Date(a.timestamp || '').getTime())
      .slice(0, limit);
  }
};

// Helper functions for localStorage
const getLocalAssessments = (): AssessmentData[] => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.ASSESSMENTS);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
};

const getLocalPhotos = (): Record<string, string> => {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.PHOTOS);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
};

// Get photo URL (handles both Supabase and localStorage)
export const getPhotoUrl = (photoUrl: string | null): string | null => {
  if (!photoUrl) return null;
  
  if (photoUrl.startsWith('local:')) {
    const photoId = photoUrl.replace('local:', '');
    const photos = getLocalPhotos();
    return photos[photoId] || null;
  }
  
  return photoUrl;
};

// Clear local storage (for development/testing)
export const clearLocalStorage = () => {
  localStorage.removeItem(STORAGE_KEYS.ASSESSMENTS);
  localStorage.removeItem(STORAGE_KEYS.PHOTOS);
};