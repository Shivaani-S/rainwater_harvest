import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { 
  Droplets, 
  CheckCircle, 
  XCircle, 
  Building, 
  MapPin, 
  TrendingUp, 
  DollarSign, 
  Download,
  Leaf
} from 'lucide-react';

interface AssessmentResults {
  harvestableWater: number;
  isFeasible: boolean;
  feasibilityReason: string;
  suggestedStructure: {
    type: string;
    dimensions: string;
    description: string;
  };
  groundwaterInfo: {
    aquiferType: string;
    depth: number;
  };
  rainfallData: {
    annual: number;
    source: string;
  };
  runoffCapacity: number;
  costEstimate: {
    structure: number;
    installation: number;
    total: number;
  };
  costBenefit: {
    annualSavings: number;
    roiYears: number;
  };
  environmentalBenefits: string[];
}

interface ResultsSectionProps {
  results: AssessmentResults;
  onDownloadReport: () => void;
}

const ResultsSection: React.FC<ResultsSectionProps> = ({ results, onDownloadReport }) => {
  const waterSavingsData = [
    { name: 'Harvested Water', value: results.harvestableWater, color: 'hsl(var(--primary))' },
    { name: 'Potential Savings', value: results.costBenefit.annualSavings, color: 'hsl(var(--secondary))' },
  ];

  const monthlyData = [
    { month: 'Jan', rainfall: 25, harvest: 2.5 },
    { month: 'Feb', rainfall: 30, harvest: 3.0 },
    { month: 'Mar', rainfall: 40, harvest: 4.0 },
    { month: 'Apr', rainfall: 60, harvest: 6.0 },
    { month: 'May', rainfall: 120, harvest: 12.0 },
    { month: 'Jun', rainfall: 200, harvest: 20.0 },
    { month: 'Jul', rainfall: 250, harvest: 25.0 },
    { month: 'Aug', rainfall: 220, harvest: 22.0 },
    { month: 'Sep', rainfall: 180, harvest: 18.0 },
    { month: 'Oct', rainfall: 90, harvest: 9.0 },
    { month: 'Nov', rainfall: 45, harvest: 4.5 },
    { month: 'Dec', rainfall: 20, harvest: 2.0 },
  ];

  const pieData = [
    { name: 'Water Harvested', value: 60, color: 'hsl(var(--primary))' },
    { name: 'Lost to Evaporation', value: 25, color: 'hsl(var(--accent))' },
    { name: 'System Loss', value: 15, color: 'hsl(var(--muted))' },
  ];

  return (
    <div className="space-y-6">
      {/* Feasibility Header */}
      <Card className={`bg-gradient-card shadow-card border-0 ${results.isFeasible ? 'ring-2 ring-success' : 'ring-2 ring-warning'}`}>
        <CardHeader className="text-center">
          <div className="flex justify-center mb-2">
            {results.isFeasible ? (
              <CheckCircle className="h-12 w-12 text-success" />
            ) : (
              <XCircle className="h-12 w-12 text-warning" />
            )}
          </div>
          <CardTitle className="text-2xl">
            {results.isFeasible ? 'Rainwater Harvesting is Feasible!' : 'Limited Feasibility'}
          </CardTitle>
          <CardDescription className="text-base">
            {results.feasibilityReason}
          </CardDescription>
        </CardHeader>
      </Card>

      {/* Key Metrics */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-gradient-primary text-primary-foreground shadow-water">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Droplets className="h-4 w-4" />
              Annual Harvesting Potential
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {results.harvestableWater.toLocaleString()} L
            </div>
            <p className="text-xs text-primary-foreground/80">
              {(results.harvestableWater / 1000).toFixed(1)} cubic meters
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-nature text-secondary-foreground shadow-nature">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <DollarSign className="h-4 w-4" />
              Annual Savings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              ₹{results.costBenefit.annualSavings.toLocaleString()}
            </div>
            <p className="text-xs text-secondary-foreground/80">
              ROI in {results.costBenefit.roiYears} years
            </p>
          </CardContent>
        </Card>

        <Card className="bg-accent text-accent-foreground shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Rainfall Data
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {results.rainfallData.annual} mm
            </div>
            <p className="text-xs text-accent-foreground/80">
              Source: {results.rainfallData.source}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Structure Recommendation */}
      <Card className="bg-gradient-card shadow-card border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building className="h-5 w-5 text-primary" />
            Recommended Structure
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <Badge variant="secondary" className="mb-2">
                {results.suggestedStructure.type}
              </Badge>
              <h3 className="font-semibold text-lg">{results.suggestedStructure.dimensions}</h3>
              <p className="text-muted-foreground">{results.suggestedStructure.description}</p>
            </div>
            
            <div className="bg-muted p-4 rounded-lg">
              <h4 className="font-medium mb-2">Cost Breakdown</h4>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Structure Cost:</span>
                  <span>₹{results.costEstimate.structure.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span>Installation:</span>
                  <span>₹{results.costEstimate.installation.toLocaleString()}</span>
                </div>
                <div className="flex justify-between font-medium border-t pt-1">
                  <span>Total Cost:</span>
                  <span>₹{results.costEstimate.total.toLocaleString()}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Monthly Rainfall Chart */}
        <Card className="bg-gradient-card shadow-card border-0">
          <CardHeader>
            <CardTitle className="text-lg">Monthly Rainfall & Harvest Potential</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="rainfall" fill="hsl(var(--primary))" name="Rainfall (mm)" />
                <Bar dataKey="harvest" fill="hsl(var(--secondary))" name="Harvest (m³)" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Water Distribution Pie Chart */}
        <Card className="bg-gradient-card shadow-card border-0">
          <CardHeader>
            <CardTitle className="text-lg">Water Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  outerRadius={80}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}%`}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Groundwater & Environmental Info */}
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="bg-gradient-card shadow-card border-0">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-primary" />
              Groundwater Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-muted-foreground">Aquifer Type:</span>
                <p className="font-medium">{results.groundwaterInfo.aquiferType}</p>
              </div>
              <div>
                <span className="text-sm font-medium text-muted-foreground">Water Table Depth:</span>
                <p className="font-medium">{results.groundwaterInfo.depth} meters</p>
              </div>
              <div>
                <span className="text-sm font-medium text-muted-foreground">Runoff Coefficient:</span>
                <p className="font-medium">{(results.runoffCapacity * 100).toFixed(0)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-nature text-secondary-foreground shadow-nature">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Leaf className="h-5 w-5" />
              Environmental Benefits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {results.environmentalBenefits.map((benefit, index) => (
                <li key={index} className="flex items-start gap-2 text-sm">
                  <CheckCircle className="h-4 w-4 mt-0.5 text-success flex-shrink-0" />
                  {benefit}
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      {/* Download Report */}
      <div className="text-center">
        <Button
          variant="hero"
          size="xl"
          onClick={onDownloadReport}
          className="shadow-water"
        >
          <Download className="h-5 w-5" />
          Download Detailed Report
        </Button>
      </div>
    </div>
  );
};

export default ResultsSection;