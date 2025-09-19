import React, { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import Header from '@/components/Header';
import WelcomeSection from '@/components/WelcomeSection';
import AssessmentForm from '@/components/AssessmentForm';
import ResultsSection from '@/components/ResultsSection';
import RainfallStatus from '@/components/RainfallStatus';
import Footer from '@/components/Footer';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';
import { 
  calculateRainwaterHarvesting, 
  getRainfallData, 
  getGroundwaterData,
  type CalculationResults
} from '@/utils/calculations';
import { generateAssessmentReport } from '@/utils/pdfGenerator';
import { saveAssessment, uploadRoofPhoto, type AssessmentData as SupabaseAssessmentData } from '@/utils/supabaseService';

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

const Index = () => {
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [assessmentResults, setAssessmentResults] = useState<CalculationResults | null>(null);
  const [userFormData, setUserFormData] = useState<AssessmentData | null>(null);
  
  const { toast } = useToast();
  const { isOnline, wasOffline, isBackOnline } = useNetworkStatus();

  // Detect browser language on mount
  useEffect(() => {
    const browserLang = navigator.language.slice(0, 2);
    if (['en', 'hi', 'ta'].includes(browserLang)) {
      setCurrentLanguage(browserLang);
    }
  }, []);

  // Network status notifications
  useEffect(() => {
    if (isBackOnline) {
      toast({
        title: "Back Online",
        description: "Rainfall data will now use live IMD API",
      });
    } else if (wasOffline && !isOnline) {
      toast({
        title: "Offline Mode",
        description: "Using cached rainfall data for assessments",
        variant: "destructive",
      });
    }
  }, [isOnline, wasOffline, isBackOnline, toast]);

  // Voice assistance setup
  useEffect(() => {
    if (isVoiceEnabled && !('speechSynthesis' in window)) {
      toast({
        title: "Voice not supported",
        description: "Your browser doesn't support voice features",
        variant: "destructive",
      });
      setIsVoiceEnabled(false);
    }
  }, [isVoiceEnabled, toast]);

  const handleVoiceToggle = () => {
    setIsVoiceEnabled(!isVoiceEnabled);
    
    if (!isVoiceEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance("Voice guidance activated. I will help you through the assessment process.");
      utterance.lang = currentLanguage === 'hi' ? 'hi-IN' : currentLanguage === 'ta' ? 'ta-IN' : 'en-US';
      speechSynthesis.speak(utterance);
    }
  };

  const handleLanguageChange = (language: string) => {
    setCurrentLanguage(language);
    toast({
      title: "Language changed",
      description: `Interface language set to ${language === 'hi' ? 'Hindi' : language === 'ta' ? 'Tamil' : 'English'}`,
    });
  };

  const handleAssessmentSubmit = async (formData: AssessmentData) => {
    setIsLoading(true);
    setUserFormData(formData);

    try {
      // Speak assessment start if voice is enabled
      if (isVoiceEnabled && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance("Starting your rainwater harvesting assessment. Please wait while I analyze your data.");
        utterance.lang = currentLanguage === 'hi' ? 'hi-IN' : currentLanguage === 'ta' ? 'ta-IN' : 'en-US';
        speechSynthesis.speak(utterance);
      }

      // Upload roof image if provided
      let photoUrl: string | null = null;
      if (formData.roofImage) {
        photoUrl = await uploadRoofPhoto(formData.roofImage);
      }

      // Get location-based data
      let rainfallData, groundwaterData;
      
      if (formData.latitude && formData.longitude) {
        [rainfallData, groundwaterData] = await Promise.all([
          getRainfallData(formData.latitude, formData.longitude),
          getGroundwaterData(formData.latitude, formData.longitude)
        ]);
      } else {
        // Use default values if no location
        rainfallData = { annual: 1000, district: "Unknown", source: "Estimated" };
        groundwaterData = { depth: 10, aquiferType: "Mixed Aquifer", quality: "Good" };
      }

      // Calculate rainwater harvesting potential
      const results = calculateRainwaterHarvesting({
        roofArea: formData.roofArea!,
        annualRainfall: rainfallData.annual,
        residents: formData.residents!,
        openSpace: formData.openSpace || 20, // Default open space
        groundwaterDepth: groundwaterData.depth,
        aquiferType: groundwaterData.aquiferType,
        location: formData.location
      });

      // Save assessment to Supabase
      const assessmentData: SupabaseAssessmentData = {
        location: formData.location,
        roof_area: formData.roofArea!,
        residents: formData.residents!,
        open_space: formData.openSpace || 20,
        harvestable_water: results.harvestableWater,
        structure: results.suggestedStructure.type,
        photo_url: photoUrl
      };

      const assessmentId = await saveAssessment(assessmentData);
      
      setAssessmentResults(results);
      setShowResults(true);

      // Voice feedback for results
      if (isVoiceEnabled && 'speechSynthesis' in window) {
        const resultMessage = results.isFeasible 
          ? `Great news! Rainwater harvesting is feasible for your location. You can harvest approximately ${Math.round(results.harvestableWater / 1000)} thousand liters annually.`
          : "The assessment shows limited feasibility. Please review the recommendations for alternative solutions.";
        
        const utterance = new SpeechSynthesisUtterance(resultMessage);
        utterance.lang = currentLanguage === 'hi' ? 'hi-IN' : currentLanguage === 'ta' ? 'ta-IN' : 'en-US';
        setTimeout(() => speechSynthesis.speak(utterance), 1000);
      }

      toast({
        title: "Assessment Complete",
        description: `Rainfall data: ${rainfallData.annual}mm/year from ${rainfallData.source}. Your rainwater harvesting potential calculated successfully.`,
      });

    } catch (error) {
      console.error('Assessment error:', error);
      toast({
        title: "Assessment Failed",
        description: "Unable to complete the assessment. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!assessmentResults || !userFormData) {
      toast({
        title: "No data available",
        description: "Please complete an assessment first",
        variant: "destructive",
      });
      return;
    }

    try {
      generateAssessmentReport({
        userInfo: {
          name: userFormData.name,
          location: userFormData.location,
          roofArea: userFormData.roofArea!,
          residents: userFormData.residents!,
          openSpace: userFormData.openSpace || undefined,
        },
        results: assessmentResults,
        assessmentDate: new Date(),
      });

      toast({
        title: "Report Generated",
        description: "Your detailed assessment report has been downloaded",
      });

      if (isVoiceEnabled && 'speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance("Your detailed assessment report has been generated and downloaded. You can now share this with local authorities or contractors.");
        utterance.lang = currentLanguage === 'hi' ? 'hi-IN' : currentLanguage === 'ta' ? 'ta-IN' : 'en-US';
        speechSynthesis.speak(utterance);
      }

    } catch (error) {
      console.error('PDF generation error:', error);
      toast({
        title: "Report Generation Failed",
        description: "Unable to generate the PDF report",
        variant: "destructive",
      });
    }
  };

  const resetAssessment = () => {
    setShowResults(false);
    setAssessmentResults(null);
    setUserFormData(null);
    
    if (isVoiceEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance("Starting a new assessment. Please fill in your details.");
      utterance.lang = currentLanguage === 'hi' ? 'hi-IN' : currentLanguage === 'ta' ? 'ta-IN' : 'en-US';
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <Header
        isVoiceEnabled={isVoiceEnabled}
        onVoiceToggle={handleVoiceToggle}
        currentLanguage={currentLanguage}
        onLanguageChange={handleLanguageChange}
      />

      {/* Main Content */}
      <main className="container mx-auto px-4 py-8">
        {!showResults ? (
          <>
            {/* Welcome Section */}
            <WelcomeSection 
              isVoiceEnabled={isVoiceEnabled}
              currentLanguage={currentLanguage}
            />

            {/* Assessment Form */}
            <div className="max-w-2xl mx-auto space-y-6">
              <AssessmentForm
                onSubmit={handleAssessmentSubmit}
                isLoading={isLoading}
              />
              
              {/* Rainfall Status Component */}
              <RainfallStatus isOnline={isOnline} />
            </div>
          </>
        ) : (
          <>
            {/* Results Section */}
            <div className="mb-8">
              <div className="flex flex-col sm:flex-row gap-4 items-center justify-between mb-6">
                <h2 className="text-3xl font-bold text-primary">Assessment Results</h2>
                <button
                  onClick={resetAssessment}
                  className="text-sm text-muted-foreground hover:text-primary transition-colors underline"
                >
                  Start New Assessment
                </button>
              </div>
              
              {assessmentResults && (
                <ResultsSection
                  results={assessmentResults}
                  onDownloadReport={handleDownloadReport}
                />
              )}
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Index;
