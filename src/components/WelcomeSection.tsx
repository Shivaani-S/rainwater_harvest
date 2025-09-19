import React, { useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Droplets, Leaf, Home, Volume2 } from 'lucide-react';

interface WelcomeSectionProps {
  isVoiceEnabled: boolean;
  currentLanguage: string;
}

const WelcomeSection: React.FC<WelcomeSectionProps> = ({ isVoiceEnabled, currentLanguage }) => {
  const welcomeText = {
    en: {
      title: "Assess Your Rooftop Rainwater Harvesting Potential",
      subtitle: "Get instant recommendations in minutes!",
      description: "Discover how much rainwater you can harvest from your roof, get cost-benefit analysis, and receive personalized structure recommendations based on CGWB guidelines.",
      features: [
        "AI-powered roof area detection",
        "Real-time rainfall data integration", 
        "Cost-benefit analysis",
        "Government guideline compliance"
      ]
    },
    hi: {
      title: "अपनी छत की वर्षा जल संचयन क्षमता का आकलन करें",
      subtitle: "मिनटों में तुरंत सिफारिशें प्राप्त करें!",
      description: "जानें कि आप अपनी छत से कितना वर्षा जल संचय कर सकते हैं, लागत-लाभ विश्लेषण प्राप्त करें, और CGWB दिशानिर्देशों के आधार पर व्यक्तिगत संरचना सिफारिशें प्राप्त करें।",
      features: [
        "AI द्वारा छत क्षेत्र की पहचान",
        "वास्तविक समय वर्षा डेटा एकीकरण",
        "लागत-लाभ विश्लेषण", 
        "सरकारी दिशानिर्देश अनुपालन"
      ]
    },
    ta: {
      title: "உங்கள் கூரை மழைநீர் சேகரிப்பு திறனை மதிப்பிடுங்கள்",
      subtitle: "நிமிடங்களில் உடனடி பரிந்துரைகளைப் பெறுங்கள்!",
      description: "உங்கள் கூரையிலிருந்து எவ்வளவு மழைநீரை சேகரிக்க முடியும் என்பதைக் கண்டறியுங்கள், செலவு-பலன் பகுப்பாய்வைப் பெறுங்கள், மற்றும் CGWB வழிகாட்டுதல்களின் அடிப்படையில் தனிப்பயனாக்கப்பட்ட கட்டமைப்பு பரிந்துரைகளைப் பெறுங்கள்.",
      features: [
        "AI இயங்கும் கூரை பரப்பு கண்டறிதல்",
        "நிகழ்நேர மழைப்பொழிவு தரவு ஒருங்கிணைப்பு",
        "செலவு-பலன் பகுப்பாய்வு",
        "அரசு வழிகாட்டுதல் இணக்கம்"
      ]
    }
  };

  const content = welcomeText[currentLanguage as keyof typeof welcomeText] || welcomeText.en;

  useEffect(() => {
    if (isVoiceEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(content.title + ". " + content.description);
      utterance.lang = currentLanguage === 'hi' ? 'hi-IN' : currentLanguage === 'ta' ? 'ta-IN' : 'en-US';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  }, [isVoiceEnabled, currentLanguage, content]);

  const speakText = (text: string) => {
    if (isVoiceEnabled && 'speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = currentLanguage === 'hi' ? 'hi-IN' : currentLanguage === 'ta' ? 'ta-IN' : 'en-US';
      utterance.rate = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  return (
    <div className="text-center space-y-6 mb-8">
      {/* Hero Section */}
      <div className="bg-gradient-hero text-primary-foreground rounded-2xl p-8 shadow-water">
        <div className="flex justify-center mb-4">
          <div className="bg-primary-foreground/20 p-4 rounded-full">
            <Droplets className="h-12 w-12 text-primary-foreground" />
          </div>
        </div>
        
        <h1 className="text-3xl md:text-4xl font-bold mb-4 leading-tight">
          {content.title}
        </h1>
        
        <p className="text-xl mb-6 opacity-90">
          {content.subtitle}
        </p>

        {isVoiceEnabled && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => speakText(content.title + ". " + content.description)}
            className="bg-primary-foreground/20 border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/30"
          >
            <Volume2 className="h-4 w-4 mr-2" />
            Read Aloud
          </Button>
        )}
      </div>

      {/* Description */}
      <Card className="bg-gradient-card shadow-card border-0">
        <CardContent className="p-6">
          <p className="text-lg text-muted-foreground leading-relaxed">
            {content.description}
          </p>
        </CardContent>
      </Card>

      {/* Features Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
        {content.features.map((feature, index) => {
          const icons = [Home, Droplets, TrendingUp, Leaf];
          const Icon = icons[index];
          
          return (
            <Card key={index} className="bg-gradient-card shadow-card border-0 hover:shadow-water transition-smooth">
              <CardContent className="p-4 text-center">
                <div className="flex justify-center mb-3">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                </div>
                <p className="text-sm font-medium text-foreground">
                  {feature}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Call to Action */}
      <div className="bg-muted/50 rounded-xl p-6">
        <p className="text-muted-foreground mb-4">
          Supported by CGWB guidelines • IMD rainfall data • Government approved
        </p>
        <div className="flex justify-center space-x-4 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Droplets className="h-4 w-4" />
            Water Conservation
          </span>
          <span className="flex items-center gap-1">
            <Leaf className="h-4 w-4" />
            Eco-Friendly
          </span>
          <span className="flex items-center gap-1">
            <Home className="h-4 w-4" />
            Cost Effective
          </span>
        </div>
      </div>
    </div>
  );
};

// Add missing import
import { TrendingUp } from 'lucide-react';

export default WelcomeSection;