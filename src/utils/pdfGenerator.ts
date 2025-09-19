import jsPDF from 'jspdf';
import { CalculationResults } from './calculations';

interface ReportData {
  userInfo: {
    name?: string;
    location: string;
    roofArea: number;
    residents: number;
    openSpace?: number;
  };
  results: CalculationResults;
  assessmentDate: Date;
}

export const generateAssessmentReport = (data: ReportData): void => {
  const pdf = new jsPDF('p', 'mm', 'a4');
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 20;
  const contentWidth = pageWidth - 2 * margin;
  
  let yPosition = margin;

  // Helper function to add text with automatic page break
  const addText = (text: string, fontSize: number = 12, fontStyle: string = 'normal', color: string = '#000000') => {
    if (yPosition > pageHeight - 30) {
      pdf.addPage();
      yPosition = margin;
    }
    
    pdf.setFontSize(fontSize);
    pdf.setFont('helvetica', fontStyle);
    pdf.setTextColor(color);
    
    // Handle multi-line text
    const lines = pdf.splitTextToSize(text, contentWidth);
    pdf.text(lines, margin, yPosition);
    yPosition += lines.length * (fontSize * 0.4) + 5;
  };

  // Add header with logo space
  pdf.setFillColor(33, 150, 243); // Primary blue
  pdf.rect(0, 0, pageWidth, 30, 'F');
  
  pdf.setTextColor('#FFFFFF');
  pdf.setFontSize(20);
  pdf.setFont('helvetica', 'bold');
  pdf.text('RTRWH Assessment Report', margin, 20);
  
  yPosition = 45;

  // Report metadata
  pdf.setTextColor('#666666');
  pdf.setFontSize(10);
  pdf.text(`Generated on: ${data.assessmentDate.toLocaleDateString('en-IN')}`, margin, yPosition);
  pdf.text(`Assessment ID: RTRWH-${Date.now().toString().slice(-8)}`, pageWidth - margin - 60, yPosition);
  yPosition += 15;

  // User Information Section
  addText('1. ASSESSMENT DETAILS', 16, 'bold', '#1976D2');
  addText(`Name: ${data.userInfo.name || 'Not provided'}`);
  addText(`Location: ${data.userInfo.location}`);
  addText(`Roof Area: ${data.userInfo.roofArea} m²`);
  addText(`Number of Residents: ${data.userInfo.residents}`);
  addText(`Available Open Space: ${data.userInfo.openSpace || 'Not specified'} m²`);
  yPosition += 10;

  // Feasibility Assessment
  addText('2. FEASIBILITY ASSESSMENT', 16, 'bold', '#1976D2');
  const feasibilityColor = data.results.isFeasible ? '#4CAF50' : '#FF9800';
  addText(`Status: ${data.results.isFeasible ? 'FEASIBLE' : 'LIMITED FEASIBILITY'}`, 14, 'bold', feasibilityColor);
  addText(`Reason: ${data.results.feasibilityReason}`);
  yPosition += 10;

  // Key Results
  addText('3. KEY RESULTS', 16, 'bold', '#1976D2');
  addText(`Annual Harvesting Potential: ${data.results.harvestableWater.toLocaleString()} liters`);
  addText(`                              (${(data.results.harvestableWater / 1000).toFixed(1)} cubic meters)`);
  addText(`Annual Rainfall: ${data.results.rainfallData.annual} mm`);
  addText(`Runoff Coefficient: ${(data.results.runoffCapacity * 100).toFixed(0)}%`);
  addText(`Data Source: ${data.results.rainfallData.source}`);
  yPosition += 10;

  // Recommended Structure
  addText('4. RECOMMENDED STRUCTURE', 16, 'bold', '#1976D2');
  addText(`Structure Type: ${data.results.suggestedStructure.type}`, 12, 'bold');
  addText(`Dimensions: ${data.results.suggestedStructure.dimensions}`);
  addText(`Description: ${data.results.suggestedStructure.description}`);
  yPosition += 10;

  // Cost Analysis
  addText('5. COST ANALYSIS', 16, 'bold', '#1976D2');
  addText(`Structure Cost: ₹${data.results.costEstimate.structure.toLocaleString()}`);
  addText(`Installation Cost: ₹${data.results.costEstimate.installation.toLocaleString()}`);
  addText(`Total Investment: ₹${data.results.costEstimate.total.toLocaleString()}`, 12, 'bold');
  yPosition += 5;
  addText(`Annual Water Savings: ₹${data.results.costBenefit.annualSavings.toLocaleString()}`);
  addText(`Return on Investment: ${data.results.costBenefit.roiYears} years`, 12, 'bold');
  yPosition += 10;

  // Groundwater Information
  addText('6. GROUNDWATER INFORMATION', 16, 'bold', '#1976D2');
  addText(`Aquifer Type: ${data.results.groundwaterInfo.aquiferType}`);
  addText(`Groundwater Depth: ${data.results.groundwaterInfo.depth} meters`);
  yPosition += 10;

  // Environmental Benefits
  addText('7. ENVIRONMENTAL BENEFITS', 16, 'bold', '#1976D2');
  data.results.environmentalBenefits.forEach((benefit, index) => {
    addText(`• ${benefit}`);
  });
  yPosition += 10;

  // Technical Specifications
  addText('8. TECHNICAL SPECIFICATIONS', 16, 'bold', '#1976D2');
  addText('Construction Guidelines:', 12, 'bold');
  addText('• Ensure proper slope (1:40) for water flow to recharge structure');
  addText('• Install first flush diverter to remove initial dirty water');
  addText('• Use appropriate filter media: graded sand, gravel, and boulders');
  addText('• Provide overflow arrangement for excess water during heavy rains');
  addText('• Include inspection chamber for maintenance access');
  addText('• Consider mosquito prevention measures (covers, biological control)');
  yPosition += 10;

  // Government Schemes
  addText('9. GOVERNMENT SUPPORT', 16, 'bold', '#1976D2');
  addText('Applicable Schemes:', 12, 'bold');
  addText('• Jal Shakti Abhiyan - Water conservation initiatives');
  addText('• MGNREGA - Labor support for construction');
  addText('• State water conservation subsidies (check with local authorities)');
  addText('• Property tax rebates for rainwater harvesting (varies by state)');
  yPosition += 10;

  // Add new page for references
  pdf.addPage();
  yPosition = margin;

  // References and Credits
  addText('10. REFERENCES & METHODOLOGY', 16, 'bold', '#1976D2');
  addText('This assessment is based on:');
  addText('• Central Ground Water Board (CGWB) guidelines for rainwater harvesting');
  addText('• India Meteorological Department (IMD) rainfall data');
  addText('• Bureau of Indian Standards (BIS) specifications');
  addText('• Ministry of Jal Shakti water conservation protocols');
  yPosition += 10;

  addText('Calculation Formula:', 12, 'bold');
  addText('Harvestable Water (L) = Roof Area (m²) × Annual Rainfall (mm) × Runoff Coefficient');
  addText(`Applied Values: ${data.userInfo.roofArea} m² × ${data.results.rainfallData.annual} mm × ${data.results.runoffCapacity}`);
  addText(`Result: ${data.results.harvestableWater.toLocaleString()} liters annually`);
  yPosition += 10;

  // Important Notes
  addText('IMPORTANT NOTES:', 14, 'bold', '#D32F2F');
  addText('• This is a preliminary assessment. Consult local engineers for detailed design.');
  addText('• Soil percolation test recommended before construction.');
  addText('• Obtain necessary permissions from local authorities.');
  addText('• Regular maintenance required for optimal performance.');
  addText('• Water quality testing advised for potable use.');
  yPosition += 10;

  // Footer
  pdf.setFontSize(8);
  pdf.setTextColor('#666666');
  pdf.text('Generated by RTRWH Assessor | Powered by xAI & Supabase', margin, pageHeight - 10);
  pdf.text(`Page ${pdf.getCurrentPageInfo().pageNumber}`, pageWidth - margin - 20, pageHeight - 10);

  // Disclaimer
  const disclaimerY = pageHeight - 25;
  pdf.setFontSize(7);
  pdf.text('Disclaimer: This assessment is for guidance only. Professional consultation recommended for implementation.', 
           margin, disclaimerY);

  // Save the PDF
  const fileName = `RTRWH-Assessment-${data.userInfo.name?.replace(/\s+/g, '-') || 'Report'}-${Date.now()}.pdf`;
  pdf.save(fileName);
};