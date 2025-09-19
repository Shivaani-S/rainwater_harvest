import React from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Volume2, VolumeX, Droplets } from 'lucide-react';

interface HeaderProps {
  isVoiceEnabled: boolean;
  onVoiceToggle: () => void;
  currentLanguage: string;
  onLanguageChange: (language: string) => void;
}

const Header: React.FC<HeaderProps> = ({
  isVoiceEnabled,
  onVoiceToggle,
  currentLanguage,
  onLanguageChange,
}) => {
  return (
    <header className="bg-gradient-primary shadow-water sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          {/* Logo and Title */}
          <div className="flex items-center space-x-3">
            <div className="bg-primary-foreground p-2 rounded-lg shadow-card">
              <Droplets className="h-8 w-8 text-primary" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-primary-foreground">
                RTRWH Assessor
              </h1>
              <p className="text-sm text-primary-foreground/80">
                Rainwater Harvesting Calculator
              </p>
            </div>
          </div>

          {/* Navigation Controls */}
          <div className="flex items-center space-x-4">
            {/* Language Selector */}
            <Select value={currentLanguage} onValueChange={onLanguageChange}>
              <SelectTrigger className="w-32 bg-primary-foreground text-primary border-0 shadow-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="hi">हिन्दी</SelectItem>
                <SelectItem value="ta">தமிழ்</SelectItem>
              </SelectContent>
            </Select>

            {/* Voice Toggle */}
            <Button
              variant="outline"
              size="icon"
              onClick={onVoiceToggle}
              className="bg-primary-foreground text-primary border-0 shadow-card hover:bg-primary hover:text-primary-foreground"
              aria-label={isVoiceEnabled ? "Disable voice guidance" : "Enable voice guidance"}
            >
              {isVoiceEnabled ? (
                <Volume2 className="h-5 w-5" />
              ) : (
                <VolumeX className="h-5 w-5" />
              )}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;