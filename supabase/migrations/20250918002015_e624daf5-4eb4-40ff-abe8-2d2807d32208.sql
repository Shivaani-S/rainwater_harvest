-- Create assessments table
CREATE TABLE public.assessments (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  location TEXT NOT NULL,
  roof_area NUMERIC NOT NULL,
  residents INTEGER NOT NULL,
  open_space NUMERIC,
  harvestable_water NUMERIC NOT NULL,
  structure TEXT NOT NULL,
  photo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable Row Level Security (since it's a public app, allow all operations)
ALTER TABLE public.assessments ENABLE ROW LEVEL SECURITY;

-- Create policies for public access (no authentication required)
CREATE POLICY "Allow all operations on assessments" 
ON public.assessments 
FOR ALL 
USING (true) 
WITH CHECK (true);

-- Create roof_photos storage bucket
INSERT INTO storage.buckets (id, name, public) VALUES ('roof_photos', 'roof_photos', true);

-- Create policies for roof_photos bucket
CREATE POLICY "Public access to roof photos" 
ON storage.objects 
FOR SELECT 
USING (bucket_id = 'roof_photos');

CREATE POLICY "Allow uploads to roof photos" 
ON storage.objects 
FOR INSERT 
WITH CHECK (bucket_id = 'roof_photos');

CREATE POLICY "Allow updates to roof photos" 
ON storage.objects 
FOR UPDATE 
USING (bucket_id = 'roof_photos');

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.created_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_assessments_updated_at
BEFORE UPDATE ON public.assessments
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();