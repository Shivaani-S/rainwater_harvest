import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, MapPin, Home, Users, Droplets, Loader2 } from 'lucide-react';
import { useAssessments } from '@/hooks/useAssessments';
import { getPhotoUrl } from '@/utils/supabaseService';

const AssessmentHistory: React.FC = () => {
  const { assessments, isLoading, refreshAssessments } = useAssessments();

  if (isLoading) {
    return (
      <Card className="bg-gradient-card shadow-card border-0">
        <CardContent className="flex items-center justify-center py-8">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            Loading your assessments...
          </div>
        </CardContent>
      </Card>
    );
  }

  if (assessments.length === 0) {
    return (
      <Card className="bg-gradient-card shadow-card border-0">
        <CardHeader>
          <CardTitle className="text-xl text-primary flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Assessment History
          </CardTitle>
          <CardDescription>
            Your previous assessments will appear here
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-4">
            No assessments found. Complete your first assessment to see it here!
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-card shadow-card border-0">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-xl text-primary flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Assessment History
            </CardTitle>
            <CardDescription>
              Your recent rainwater harvesting assessments
            </CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={refreshAssessments}>
            Refresh
          </Button>
        </div>
      </CardHeader>
      
      <CardContent>
        <div className="space-y-4">
          {assessments.map((assessment, index) => (
            <div key={assessment.id || index} className="border border-border rounded-lg p-4 bg-card/50">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-primary" />
                  <span className="font-medium text-sm">{assessment.location}</span>
                </div>
                {assessment.timestamp && (
                  <span className="text-xs text-muted-foreground">
                    {new Date(assessment.timestamp).toLocaleDateString()}
                  </span>
                )}
              </div>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-3">
                <div className="flex items-center gap-2 text-sm">
                  <Home className="h-3 w-3 text-primary" />
                  <span>{assessment.roof_area} m²</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Users className="h-3 w-3 text-primary" />
                  <span>{assessment.residents} people</span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <Droplets className="h-3 w-3 text-primary" />
                  <span>{Math.round(assessment.harvestable_water / 1000)}k L/year</span>
                </div>
                <div>
                  <Badge variant="secondary" className="text-xs">
                    {assessment.structure}
                  </Badge>
                </div>
              </div>

              {assessment.photo_url && (
                <div className="mt-2">
                  <img 
                    src={getPhotoUrl(assessment.photo_url) || undefined} 
                    alt="Roof photo" 
                    className="w-full h-24 object-cover rounded-md border border-border"
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default AssessmentHistory;