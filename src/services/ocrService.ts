import { ReportScan } from '../types';

// Diverse set of mock report profiles to make the MVP scan feature dynamic and realistic
const mockReportProfiles = [
  {
    results: [
      { key: 'Hemoglobin (Hb)', value: '10.2 g/dL (Low)', status: 'low' as const },
      { key: 'Vitamin D (25-OH)', value: '32 ng/mL (Normal)', status: 'normal' as const },
      { key: 'Serum Iron', value: '45 mcg/dL (Low)', status: 'low' as const },
      { key: 'White Blood Cells (WBC)', value: '6,500 /mcL (Normal)', status: 'normal' as const },
    ],
    recommendations: [
      'Your Hemoglobin and Serum Iron levels are low, suggesting mild Iron Deficiency Anemia.',
      'Incorporate iron-rich foods into your diet: spinach, red meat, lentils, beans, and eggs.',
      'Take Vitamin C (e.g., orange juice) alongside iron sources to enhance absorption.',
      'Consult a physician to discuss if iron supplements are appropriate for you.',
    ]
  },
  {
    results: [
      { key: 'Hemoglobin (Hb)', value: '14.1 g/dL (Normal)', status: 'normal' as const },
      { key: 'Vitamin D (25-OH)', value: '12.5 ng/mL (Severe Deficiency)', status: 'low' as const },
      { key: 'Calcium', value: '8.4 mg/dL (Low)', status: 'low' as const },
      { key: 'Thyroid Stimulating Hormone (TSH)', value: '2.1 mIU/L (Normal)', status: 'normal' as const },
    ],
    recommendations: [
      'Your Vitamin D and Calcium levels are low, indicating Vitamin D deficiency.',
      'Ensure 15-20 minutes of morning sunlight exposure daily.',
      'Increase intake of calcium-rich foods: milk, yogurt, cheese, almonds, and fortified cereals.',
      'Seek advice from a healthcare professional regarding Vitamin D3 and Calcium supplementation.',
    ]
  },
  {
    results: [
      { key: 'Total Cholesterol', value: '245 mg/dL (High)', status: 'high' as const },
      { key: 'LDL (Bad Cholesterol)', value: '162 mg/dL (High)', status: 'high' as const },
      { key: 'HDL (Good Cholesterol)', value: '42 mg/dL (Normal)', status: 'normal' as const },
      { key: 'Fasting Blood Sugar', value: '94 mg/dL (Normal)', status: 'normal' as const },
    ],
    recommendations: [
      'Your Total Cholesterol and LDL levels are elevated, which can impact heart health.',
      'Reduce consumption of saturated fats, ghee, fried foods, and processed sugars.',
      'Add heart-healthy soluble fibers to your diet: oats, barley, apples, pears, and legumes.',
      'Engage in at least 30 minutes of moderate cardiovascular exercise (like brisk walking) daily.',
      'Schedule a follow-up test in 8-12 weeks and consult with a cardiologist.',
    ]
  }
];

let profileCounter = 0;

/**
 * Simulates uploading a medical report image, running OCR, and using AI to parse parameters.
 * @param imageUri URI of the image chosen from the gallery
 */
export const scanMedicalReport = async (imageUri: string): Promise<ReportScan> => {
  // Simulate network/OCR text processing delay
  await new Promise((resolve) => setTimeout(resolve, 2500));

  // Cycle through the mock profiles
  const profileIndex = profileCounter % mockReportProfiles.length;
  profileCounter++;

  const selectedProfile = mockReportProfiles[profileIndex];

  return {
    id: `report-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
    imageUrl: imageUri,
    timestamp: Date.now(),
    results: selectedProfile.results,
    recommendations: selectedProfile.recommendations,
  };
};
