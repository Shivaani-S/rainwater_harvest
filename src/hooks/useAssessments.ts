import { useState, useEffect } from 'react';
import { saveAssessment, getRecentAssessments, type AssessmentData } from '@/utils/supabaseService';
import { useToast } from '@/hooks/use-toast';

export const useAssessments = () => {
  const [assessments, setAssessments] = useState<AssessmentData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Load recent assessments
  const loadAssessments = async () => {
    setIsLoading(true);
    try {
      const data = await getRecentAssessments(10);
      setAssessments(data);
    } catch (error) {
      toast({
        title: "Failed to load assessments",
        description: "Using local storage data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Save new assessment
  const addAssessment = async (assessmentData: AssessmentData) => {
    try {
      const id = await saveAssessment(assessmentData);
      if (id) {
        // Refresh the list
        await loadAssessments();
        toast({
          title: "Assessment saved",
          description: "Your assessment has been saved successfully",
        });
      }
      return id;
    } catch (error) {
      toast({
        title: "Save failed",
        description: "Assessment saved locally instead",
        variant: "destructive",
      });
      return null;
    }
  };

  useEffect(() => {
    loadAssessments();
  }, []);

  return {
    assessments,
    isLoading,
    addAssessment,
    refreshAssessments: loadAssessments,
  };
};