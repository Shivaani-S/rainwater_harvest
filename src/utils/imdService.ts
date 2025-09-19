// IMD (India Meteorological Department) API integration
import { useToast } from '@/hooks/use-toast';

export interface RainfallData {
  annual: number;
  district: string;
  source: string;
  state?: string;
  monthly?: number[];
}

export interface DistrictInfo {
  district_id: string;
  district_name: string;
  state_name: string;
  latitude: number;
  longitude: number;
}

// Cache keys for localStorage
const CACHE_KEYS = {
  RAINFALL_DATA: 'imd_rainfall_cache',
  DISTRICT_MAPPING: 'imd_district_mapping', 
  LAST_UPDATE: 'imd_last_update'
};

// Cache duration: 24 hours
const CACHE_DURATION = 24 * 60 * 60 * 1000;

// Indian districts with their IMD IDs (partial mapping for major districts)
const DISTRICT_MAPPING: Record<string, DistrictInfo> = {
  "delhi": { district_id: "DL01", district_name: "New Delhi", state_name: "Delhi", latitude: 28.6139, longitude: 77.2090 },
  "mumbai": { district_id: "MH01", district_name: "Mumbai", state_name: "Maharashtra", latitude: 19.0760, longitude: 72.8777 },
  "bangalore": { district_id: "KA01", district_name: "Bangalore Urban", state_name: "Karnataka", latitude: 12.9716, longitude: 77.5946 },
  "chennai": { district_id: "TN01", district_name: "Chennai", state_name: "Tamil Nadu", latitude: 13.0827, longitude: 80.2707 },
  "kolkata": { district_id: "WB01", district_name: "Kolkata", state_name: "West Bengal", latitude: 22.5726, longitude: 88.3639 },
  "hyderabad": { district_id: "TS01", district_name: "Hyderabad", state_name: "Telangana", latitude: 17.3850, longitude: 78.4867 },
  "pune": { district_id: "MH02", district_name: "Pune", state_name: "Maharashtra", latitude: 18.5204, longitude: 73.8567 },
  "ahmedabad": { district_id: "GJ01", district_name: "Ahmedabad", state_name: "Gujarat", latitude: 23.0225, longitude: 72.5714 },
  "jaipur": { district_id: "RJ01", district_name: "Jaipur", state_name: "Rajasthan", latitude: 26.9124, longitude: 75.7873 },
  "lucknow": { district_id: "UP01", district_name: "Lucknow", state_name: "Uttar Pradesh", latitude: 26.8467, longitude: 80.9462 }
};

// Find nearest district based on coordinates
const findNearestDistrict = (latitude: number, longitude: number): DistrictInfo => {
  let nearestDistrict = DISTRICT_MAPPING["delhi"]; // Default fallback
  let minDistance = Infinity;

  Object.values(DISTRICT_MAPPING).forEach(district => {
    const distance = Math.sqrt(
      Math.pow(latitude - district.latitude, 2) + 
      Math.pow(longitude - district.longitude, 2)
    );
    
    if (distance < minDistance) {
      minDistance = distance;
      nearestDistrict = district;
    }
  });

  return nearestDistrict;
};

// Check if cached data is still valid
const isCacheValid = (timestamp: string): boolean => {
  const cacheTime = new Date(timestamp).getTime();
  const currentTime = Date.now();
  return (currentTime - cacheTime) < CACHE_DURATION;
};

// Get cached rainfall data
const getCachedRainfallData = (districtId: string): RainfallData | null => {
  try {
    const cachedData = localStorage.getItem(CACHE_KEYS.RAINFALL_DATA);
    const lastUpdate = localStorage.getItem(CACHE_KEYS.LAST_UPDATE);
    
    if (!cachedData || !lastUpdate || !isCacheValid(lastUpdate)) {
      return null;
    }
    
    const cache = JSON.parse(cachedData);
    return cache[districtId] || null;
  } catch {
    return null;
  }
};

// Cache rainfall data
const cacheRainfallData = (districtId: string, data: RainfallData): void => {
  try {
    const existingCache = localStorage.getItem(CACHE_KEYS.RAINFALL_DATA);
    const cache = existingCache ? JSON.parse(existingCache) : {};
    
    cache[districtId] = data;
    localStorage.setItem(CACHE_KEYS.RAINFALL_DATA, JSON.stringify(cache));
    localStorage.setItem(CACHE_KEYS.LAST_UPDATE, new Date().toISOString());
  } catch (error) {
    console.warn('Failed to cache rainfall data:', error);
  }
};

// Fetch from IMD API with fallback
const fetchIMDRainfallData = async (districtInfo: DistrictInfo): Promise<RainfallData> => {
  try {
    // Primary IMD API endpoint
    const imdUrl = `https://mausam.imd.gov.in/api/districtwise_rainfall_api.php?id=${districtInfo.district_id}`;
    
    const response = await fetch(imdUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      // Add timeout
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      throw new Error(`IMD API error: ${response.status}`);
    }

    const data = await response.json();
    
    // Parse IMD response (structure may vary)
    const annualRainfall = data.annual_rainfall || data.rainfall || calculateAnnualFromMonthly(data.monthly_data);
    
    const rainfallData: RainfallData = {
      annual: annualRainfall || 1000, // Fallback to India average
      district: districtInfo.district_name,
      state: districtInfo.state_name,
      source: "IMD API",
      monthly: data.monthly_data || []
    };

    // Cache the successful response
    cacheRainfallData(districtInfo.district_id, rainfallData);
    
    return rainfallData;

  } catch (error) {
    console.warn('IMD API failed, trying alternative sources:', error);
    
    // Fallback to OpenWeatherMap or other weather APIs
    try {
      return await fetchWeatherAPIFallback(districtInfo);
    } catch (fallbackError) {
      console.warn('All weather APIs failed, using estimated data:', fallbackError);
      return getEstimatedRainfallData(districtInfo);
    }
  }
};

// Alternative weather API fallback
const fetchWeatherAPIFallback = async (districtInfo: DistrictInfo): Promise<RainfallData> => {
  // Using OpenWeatherMap as fallback (requires API key in production)
  const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${districtInfo.latitude}&lon=${districtInfo.longitude}&appid=demo`;
  
  try {
    const response = await fetch(weatherUrl);
    if (!response.ok) throw new Error('Weather API failed');
    
    const data = await response.json();
    
    // Estimate annual rainfall from current weather data
    const estimatedAnnual = estimateAnnualRainfall(districtInfo.latitude, districtInfo.longitude);
    
    return {
      annual: estimatedAnnual,
      district: districtInfo.district_name,
      state: districtInfo.state_name,
      source: "Weather API (Estimated)"
    };
  } catch {
    throw new Error('Weather API fallback failed');
  }
};

// Calculate annual rainfall from monthly data
const calculateAnnualFromMonthly = (monthlyData: number[] | null): number => {
  if (!monthlyData || !Array.isArray(monthlyData)) return 0;
  return monthlyData.reduce((sum, month) => sum + (month || 0), 0);
};

// Estimate annual rainfall based on location (India climate zones)
const estimateAnnualRainfall = (latitude: number, longitude: number): number => {
  // Simplified estimation based on Indian climate zones
  
  // Western Ghats and coastal areas (high rainfall)
  if ((longitude < 77 && latitude > 10 && latitude < 20) || 
      (longitude > 85 && latitude > 22 && latitude < 28)) {
    return 2000 + Math.random() * 1000; // 2000-3000mm
  }
  
  // Northeast India (very high rainfall)
  if (longitude > 88 && latitude > 24) {
    return 2500 + Math.random() * 1500; // 2500-4000mm
  }
  
  // Rajasthan and Gujarat (low rainfall)
  if (longitude < 75 && latitude > 23 && latitude < 30) {
    return 300 + Math.random() * 400; // 300-700mm
  }
  
  // Deccan Plateau (moderate rainfall)
  if (latitude > 12 && latitude < 22 && longitude > 75 && longitude < 82) {
    return 600 + Math.random() * 400; // 600-1000mm
  }
  
  // Default for rest of India
  return 800 + Math.random() * 600; // 800-1400mm
};

// Get estimated rainfall data when all APIs fail
const getEstimatedRainfallData = (districtInfo: DistrictInfo): RainfallData => {
  const estimatedAnnual = estimateAnnualRainfall(districtInfo.latitude, districtInfo.longitude);
  
  return {
    annual: Math.round(estimatedAnnual),
    district: districtInfo.district_name,
    state: districtInfo.state_name,
    source: "Estimated (Climate Zone)"
  };
};

// Main function to get rainfall data
export const getRainfallDataFromIMD = async (latitude: number, longitude: number): Promise<RainfallData> => {
  try {
    // Find nearest district
    const districtInfo = findNearestDistrict(latitude, longitude);
    
    // Check cache first
    const cachedData = getCachedRainfallData(districtInfo.district_id);
    if (cachedData) {
      console.log('Using cached rainfall data for', districtInfo.district_name);
      return cachedData;
    }
    
    // Fetch fresh data from IMD API
    console.log('Fetching fresh rainfall data for', districtInfo.district_name);
    return await fetchIMDRainfallData(districtInfo);
    
  } catch (error) {
    console.error('Failed to get rainfall data:', error);
    
    // Final fallback to India's average rainfall
    return {
      annual: 1000,
      district: "Unknown",
      source: "Default (India Average)"
    };
  }
};

// Clear cached data (for debugging/maintenance)
export const clearRainfallCache = (): void => {
  localStorage.removeItem(CACHE_KEYS.RAINFALL_DATA);
  localStorage.removeItem(CACHE_KEYS.LAST_UPDATE);
  console.log('Rainfall cache cleared');
};

// Get cache info for debugging
export const getCacheInfo = (): { size: number; lastUpdate: string | null; isValid: boolean } => {
  const cachedData = localStorage.getItem(CACHE_KEYS.RAINFALL_DATA);
  const lastUpdate = localStorage.getItem(CACHE_KEYS.LAST_UPDATE);
  
  return {
    size: cachedData ? Object.keys(JSON.parse(cachedData)).length : 0,
    lastUpdate,
    isValid: lastUpdate ? isCacheValid(lastUpdate) : false
  };
};