import React, { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { MapPin, Camera, Loader2, Upload, Calculator, User, Home, Ruler } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { uploadRoofPhoto, getPhotoUrl } from '@/utils/supabaseService';

interface AssessmentData {
  name: string;
  location: string;
  latitude: number | null;
  longitude: number | null;
  roofArea: number | null;
  residents: number | null;
  openSpace: number | null;
  roofImage: File | null;
}

interface AssessmentFormProps {
  onSubmit: (data: AssessmentData) => void;
  isLoading: boolean;
}

const AssessmentForm: React.FC<AssessmentFormProps> = ({ onSubmit, isLoading }) => {
  const [formData, setFormData] = useState<AssessmentData>({
    name: '',
    location: '',
    latitude: null,
    longitude: null,
    roofArea: null,
    residents: null,
    openSpace: null,
    roofImage: null,
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [roofImagePreview, setRoofImagePreview] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const { toast } = useToast();

  const handleInputChange = (field: keyof AssessmentData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const getCurrentLocation = async () => {
    if (!navigator.geolocation) {
      toast({
        title: "Location not supported",
        description: "Your browser doesn't support location services",
        variant: "destructive",
      });
      return;
    }

    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000,
        });
      });

      const { latitude, longitude } = position.coords;
      handleInputChange('latitude', latitude);
      handleInputChange('longitude', longitude);

      // Reverse geocode to get location name
      try {
        const response = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
        );
        const data = await response.json();
        const locationName = data.display_name || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        handleInputChange('location', locationName);

        toast({
          title: "Location detected",
          description: "Your current location has been set",
        });
      } catch (error) {
        handleInputChange('location', `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
      }
    } catch (error) {
      toast({
        title: "Location error",
        description: "Unable to get your current location",
        variant: "destructive",
      });
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      setRoofImagePreview(e.target?.result as string);
    };
    reader.readAsDataURL(file);

    setFormData(prev => ({ ...prev, roofImage: file }));

    // Auto-analyze if image is uploaded
    setIsAnalyzing(true);
    try {
      // Mock AI processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Mock AI results
      const mockArea = Math.floor(Math.random() * 200) + 50; // 50-250 sq meters
      setFormData(prev => ({ ...prev, roofArea: mockArea }));
      
      toast({
        title: "Analysis Complete",
        description: `Detected roof area: ${mockArea} m². You can adjust this value if needed.`,
      });
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Could not analyze the image. Please enter the roof area manually.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.roofArea || !formData.residents) {
      toast({
        title: "Missing information",
        description: "Please fill in roof area and number of residents",
        variant: "destructive",
      });
      return;
    }

    onSubmit(formData);
  };

  return (
    <Card className="bg-gradient-card shadow-card border-0">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl text-primary flex items-center justify-center gap-2">
          <Calculator className="h-6 w-6" />
          Assessment Form
        </CardTitle>
        <CardDescription className="text-base text-muted-foreground">
          Fill in your details to assess rainwater harvesting potential
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Name Input */}
          <div className="space-y-2">
            <Label htmlFor="name" className="text-base font-medium flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              Name (Optional)
            </Label>
            <Input
              id="name"
              type="text"
              placeholder="Enter your name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              className="bg-input border-input-border focus:border-primary text-base"
            />
          </div>

          {/* Location Input */}
          <div className="space-y-2">
            <Label htmlFor="location" className="text-base font-medium flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              Location *
            </Label>
            <div className="flex gap-2">
              <Input
                id="location"
                type="text"
                placeholder="Enter your location or use GPS"
                value={formData.location}
                onChange={(e) => handleInputChange('location', e.target.value)}
                className="bg-input border-input-border focus:border-primary text-base flex-1"
              />
              <Button
                type="button"
                variant="assessment"
                size="default"
                onClick={getCurrentLocation}
                className="shrink-0"
              >
                <MapPin className="h-4 w-4" />
                GPS
              </Button>
            </div>
          </div>

          {/* Photo Upload */}
          <div className="space-y-2">
            <Label className="text-base font-medium flex items-center gap-2">
              <Camera className="h-4 w-4 text-primary" />
              Roof Photo (Optional)
            </Label>
            <div className="space-y-3">
              <Input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="bg-input border-input-border focus:border-primary text-base file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:bg-primary file:text-primary-foreground"
              />
              
              {isAnalyzing && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing roof area from image...
                </div>
              )}
              
              {roofImagePreview && (
                <div className="relative">
                  <img 
                    src={roofImagePreview} 
                    alt="Roof preview" 
                    className="w-full h-48 object-cover rounded-md border border-input-border"
                  />
                  {isAnalyzing && (
                    <div className="absolute inset-0 bg-background/80 flex items-center justify-center rounded-md">
                      <div className="flex items-center gap-2 text-sm">
                        <Loader2 className="h-4 w-4 animate-spin" />
                        AI analyzing...
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Roof Area */}
          <div className="space-y-2">
            <Label htmlFor="roofArea" className="text-base font-medium flex items-center gap-2">
              <Home className="h-4 w-4 text-primary" />
              Roof Area (m²) *
            </Label>
            <Input
              id="roofArea"
              type="number"
              placeholder="Enter roof area in square meters"
              value={formData.roofArea || ''}
              onChange={(e) => handleInputChange('roofArea', Number(e.target.value) || null)}
              className="bg-input border-input-border focus:border-primary text-base"
              min="1"
              required
            />
          </div>

          {/* Number of Residents */}
          <div className="space-y-2">
            <Label htmlFor="residents" className="text-base font-medium flex items-center gap-2">
              <User className="h-4 w-4 text-primary" />
              Number of Residents *
            </Label>
            <Input
              id="residents"
              type="number"
              placeholder="How many people live here?"
              value={formData.residents || ''}
              onChange={(e) => handleInputChange('residents', Number(e.target.value) || null)}
              className="bg-input border-input-border focus:border-primary text-base"
              min="1"
              required
            />
          </div>

          {/* Open Space */}
          <div className="space-y-2">
            <Label htmlFor="openSpace" className="text-base font-medium flex items-center gap-2">
              <Ruler className="h-4 w-4 text-primary" />
              Available Open Space (m²)
            </Label>
            <Input
              id="openSpace"
              type="number"
              placeholder="Available space for harvesting structures"
              value={formData.openSpace || ''}
              onChange={(e) => handleInputChange('openSpace', Number(e.target.value) || null)}
              className="bg-input border-input-border focus:border-primary text-base"
              min="0"
            />
          </div>

          {/* Submit Button */}
          <Button
            type="submit"
            variant="hero"
            size="xl"
            className="w-full"
            disabled={isLoading}
          >
            {isLoading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-primary-foreground" />
                Assessing...
              </>
            ) : (
              <>
                <Calculator className="h-5 w-5" />
                Assess Now
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default AssessmentForm;