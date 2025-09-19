// CGWB-based calculations for rainwater harvesting assessment

export interface CalculationInputs {
  roofArea: number; // in m²
  annualRainfall: number; // in mm
  residents: number;
  openSpace: number; // in m²
  groundwaterDepth: number; // in meters
  aquiferType: string;
  location: string;
}

export interface CalculationResults {
  harvestableWater: number; // in liters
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
  runoffCapacity: number; // runoff coefficient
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

export const calculateRainwaterHarvesting = (inputs: CalculationInputs): CalculationResults => {
  // CGWB Formula: Harvestable Water = Roof Area × Annual Rainfall × Runoff Coefficient / 1000
  const runoffCoefficient = 0.85; // For typical concrete/tile roofs (0.8-0.9)
  
  // Calculate harvestable water in liters
  const harvestableWater = Math.round(
    (inputs.roofArea * inputs.annualRainfall * runoffCoefficient)
  );

  // Feasibility check based on CGWB guidelines
  const minHarvestableThreshold = 10000; // 10,000 liters minimum
  const minGroundwaterDepth = 5; // 5 meters minimum for recharge
  
  const isFeasible = harvestableWater >= minHarvestableThreshold && 
                    inputs.groundwaterDepth >= minGroundwaterDepth &&
                    inputs.roofArea >= 50; // Minimum 50 m² roof area

  const feasibilityReason = isFeasible 
    ? "Excellent conditions for rainwater harvesting! Your roof area and local rainfall provide sufficient water collection potential."
    : harvestableWater < minHarvestableThreshold 
      ? "Limited rainfall or roof area. Consider increasing collection area or supplementary water sources."
      : inputs.groundwaterDepth < minGroundwaterDepth
      ? "Shallow groundwater table. Surface storage recommended over ground recharge."
      : "Roof area too small for effective harvesting. Consider community-level solutions.";

  // Structure recommendation based on available space and volume
  const structureVolume = harvestableWater / 1000; // Convert to cubic meters
  let suggestedStructure;

  if (inputs.openSpace >= 25 && structureVolume >= 15) {
    // Large recharge pit
    const pitDiameter = Math.min(4, Math.sqrt(inputs.openSpace / 3.14));
    suggestedStructure = {
      type: "Recharge Pit",
      dimensions: `${pitDiameter.toFixed(1)}m diameter × 3m depth`,
      description: `A cylindrical recharge pit with filter media layers. Suitable for high-volume recharge with good soil permeability. Includes pre-filtration chamber and overflow arrangement.`
    };
  } else if (inputs.openSpace >= 15 && structureVolume >= 8) {
    // Medium recharge trench
    const trenchLength = Math.min(inputs.openSpace / 2, 8);
    suggestedStructure = {
      type: "Recharge Trench",
      dimensions: `${trenchLength.toFixed(1)}m length × 1.5m width × 2m depth`,
      description: `A rectangular trench filled with graded filter material. Ideal for moderate volumes with linear drainage pattern. Includes silt removal chamber.`
    };
  } else if (inputs.openSpace >= 10) {
    // Small percolation pit
    suggestedStructure = {
      type: "Percolation Pit",
      dimensions: `2m × 2m × 2m`,
      description: `A square percolation pit with boulder and graded sand filling. Suitable for smaller areas with basic recharge needs. Cost-effective solution.`
    };
  } else {
    // Storage tank for limited space
    const tankCapacity = Math.min(structureVolume, 5);
    suggestedStructure = {
      type: "Storage Tank",
      dimensions: `${tankCapacity.toFixed(1)} m³ capacity`,
      description: `Underground or surface storage tank for direct water use. Includes first-flush diverter and filtration system. Suitable for limited space.`
    };
  }

  // Cost estimation based on CGWB rates and market prices
  const baseCostPerCubicMeter = {
    "Recharge Pit": 15000,
    "Recharge Trench": 12000, 
    "Percolation Pit": 10000,
    "Storage Tank": 20000
  };

  const structureCost = Math.round(
    (baseCostPerCubicMeter[suggestedStructure.type as keyof typeof baseCostPerCubicMeter] || 12000) * 
    Math.max(1, structureVolume / 3)
  );
  
  const installationCost = Math.round(structureCost * 0.3); // 30% of structure cost
  const totalCost = structureCost + installationCost;

  // Cost-benefit analysis
  const waterCostPerLiter = 0.01; // ₹0.01 per liter (average municipal water cost)
  const annualSavings = Math.round(harvestableWater * waterCostPerLiter);
  const roiYears = totalCost > 0 ? Math.round(totalCost / Math.max(annualSavings, 1)) : 0;

  // Environmental benefits
  const environmentalBenefits = [
    `Reduces water bills by ${((annualSavings / (inputs.residents * 1500 * 12)) * 100).toFixed(0)}% annually`,
    `Prevents ${(harvestableWater / 1000).toFixed(1)} m³ of stormwater runoff`,
    `Recharges local groundwater aquifer naturally`,
    `Reduces flood risk in your area during heavy rains`,
    `Supports sustainable water management practices`,
    `Qualifies for government water conservation incentives`
  ];

  return {
    harvestableWater,
    isFeasible,
    feasibilityReason,
    suggestedStructure,
    groundwaterInfo: {
      aquiferType: inputs.aquiferType,
      depth: inputs.groundwaterDepth
    },
    rainfallData: {
      annual: inputs.annualRainfall,
      source: "IMD (India Meteorological Department)"
    },
    runoffCapacity: runoffCoefficient,
    costEstimate: {
      structure: structureCost,
      installation: installationCost,
      total: totalCost
    },
    costBenefit: {
      annualSavings,
      roiYears
    },
    environmentalBenefits
  };
};

// Function to estimate roof area from uploaded image (mock AI implementation)
export const estimateRoofAreaFromImage = async (imageFile: File): Promise<number> => {
  // Simulate AI processing time
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  // Mock calculation based on image size and typical roof dimensions
  // In real implementation, this would use TensorFlow.js for image segmentation
  const baseArea = 100; // Base area in m²
  const randomVariation = (Math.random() - 0.5) * 50; // ±25 m² variation
  
  return Math.max(50, Math.round(baseArea + randomVariation));
};

// Function to get location-based rainfall data (IMD API integration)
export const getRainfallData = async (latitude: number, longitude: number): Promise<{
  annual: number;
  district: string;
  source: string;
}> => {
  // Import the IMD service dynamically to avoid circular dependencies
  const { getRainfallDataFromIMD } = await import('./imdService');
  
  try {
    const data = await getRainfallDataFromIMD(latitude, longitude);
    return {
      annual: data.annual,
      district: data.district,
      source: data.source
    };
  } catch (error) {
    console.error('Failed to get rainfall data from IMD:', error);
    
    // Fallback to estimated data based on location
    const estimatedAnnual = estimateLocationRainfall(latitude, longitude);
    return {
      annual: estimatedAnnual,
      district: "Estimated Location",
      source: "Fallback Estimation"
    };
  }
};

// Helper function for location-based rainfall estimation
const estimateLocationRainfall = (latitude: number, longitude: number): number => {
  // Western coast and Ghats (high rainfall)
  if (longitude < 77 && latitude > 10 && latitude < 20) {
    return 2500;
  }
  
  // Northeast (very high rainfall)  
  if (longitude > 88 && latitude > 24) {
    return 3000;
  }
  
  // Rajasthan/Gujarat (low rainfall)
  if (longitude < 75 && latitude > 23 && latitude < 30) {
    return 500;
  }
  
  // Default India average
  return 1000;
};

// Function to get groundwater data (mock implementation)
export const getGroundwaterData = async (latitude: number, longitude: number): Promise<{
  depth: number;
  aquiferType: string;
  quality: string;
}> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Mock groundwater data
  const aquiferTypes = [
    "Alluvial Aquifer",
    "Hard Rock Aquifer", 
    "Consolidated Sedimentary Rock",
    "Unconsolidated Sediments"
  ];
  
  const depth = Math.round(5 + Math.random() * 15); // 5-20 meters
  const aquiferType = aquiferTypes[Math.floor(Math.random() * aquiferTypes.length)];
  
  return {
    depth,
    aquiferType,
    quality: "Good"
  };
};