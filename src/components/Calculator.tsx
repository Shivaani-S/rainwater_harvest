// src/Calculator.tsx
export const calculateAssessment = (roofArea: number, rainfall: number, openSpace: number): any => {
  const runoffCoefficient = 0.85;
  const harvestableWater = (roofArea * rainfall * runoffCoefficient) / 1000;
  const groundwaterDepth = 10;
  const isFeasible = harvestableWater > 10 && groundwaterDepth > 5;
  const feasibilityReason = isFeasible 
    ? "Sufficient water and groundwater depth for harvesting."
    : "Limited water or groundwater depth.";
  const suggestedStructure = {
    type: openSpace > 10 ? 'Percolation Pit' : 'Tank',
    dimensions: openSpace > 10 ? `${openSpace / 2} m²` : '1 m³',
    description: openSpace > 10 ? 'Recharges groundwater in open areas' : 'Stores water for direct use',
  };
  const groundwaterInfo = { aquiferType: 'Unconfined', depth: groundwaterDepth };
  const rainfallData = { annual: rainfall, source: 'IMD (Mock)' };
  const runoffCapacity = runoffCoefficient;
  const costEstimate = {
    structure: openSpace > 10 ? 30000 : 20000,
    installation: 5000,
    total: (openSpace > 10 ? 30000 : 20000) + 5000,
  };
  const costBenefit = {
    annualSavings: harvestableWater * 10000 * 0.01 - costEstimate.total,
    roiYears: costEstimate.total / (harvestableWater * 10000 * 0.01 - costEstimate.total > 0 ? harvestableWater * 10000 * 0.01 - costEstimate.total : 1),
  };
  const environmentalBenefits = [
    'Reduces runoff pollution',
    'Recharges groundwater',
    'Promotes water conservation',
  ];

  return {
    harvestableWater,
    isFeasible,
    feasibilityReason,
    suggestedStructure,
    groundwaterInfo,
    rainfallData,
    runoffCapacity,
    costEstimate,
    costBenefit,
    environmentalBenefits,
    groundwaterDepth,
    openSpace,
  };
};