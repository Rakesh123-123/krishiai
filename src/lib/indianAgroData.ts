export const INDIAN_STATES_DISTRICTS: Record<string, string[]> = {
  'West Bengal': ['Bardhaman', 'Hooghly', 'Nadia', 'Murshidabad', 'Birbhum', 'Bankura', 'Malda', 'Howrah', 'Midnapore'],
  'Uttar Pradesh': ['Lucknow', 'Varanasi', 'Agra', 'Kanpur', 'Meerut', 'Prayagraj', 'Gorakhpur', 'Bareilly'],
  Punjab: ['Ludhiana', 'Amritsar', 'Patiala', 'Jalandhar', 'Bathinda', 'Sangrur', 'Moga'],
  Haryana: ['Karnal', 'Hisar', 'Rohtak', 'Ambala', 'Kurukshetra', 'Sirsa', 'Panipat'],
  Maharashtra: ['Pune', 'Nashik', 'Nagpur', 'Kolhapur', 'Solapur', 'Ahmednagar', 'Satara'],
  'Madhya Pradesh': ['Indore', 'Bhopal', 'Ujjain', 'Jabalpur', 'Gwalior', 'Sagar', 'Sehore'],
  Bihar: ['Patna', 'Gaya', 'Muzaffarpur', 'Bhagalpur', 'Darbhanga', 'Purnia', 'Nalanda'],
  Gujarat: ['Ahmedabad', 'Rajkot', 'Surat', 'Vadodara', 'Junagadh', 'Anand', 'Bhavnagar'],
  Rajasthan: ['Jaipur', 'Kota', 'Udaipur', 'Jodhpur', 'Bikaner', 'Alwar', 'Sri Ganganagar'],
  'Tamil Nadu': ['Thanjavur', 'Coimbatore', 'Madurai', 'Salem', 'Erode', 'Tiruchirappalli'],
  Karnataka: ['Bengaluru Rural', 'Mysuru', 'Belagavi', 'Mandya', 'Dharwad', 'Raichur'],
  'Andhra Pradesh': ['Guntur', 'Krishna', 'East Godavari', 'West Godavari', 'Kurnool', 'Nellore'],
  Telangana: ['Warangal', 'Nizamabad', 'Karimnagar', 'Khammam', 'Nalgonda', 'Medak'],
  Odisha: ['Cuttack', 'Puri', 'Sambalpur', 'Balasore', 'Bargarh', 'Ganjam'],
  Assam: ['Kamrup', 'Nagaon', 'Jorhat', 'Dibrugarh', 'Sonitpur', 'Barpeta'],
};

export const SOIL_TYPES = [
  'Alluvial',
  'Black Cotton',
  'Red & Yellow',
  'Laterite',
  'Sandy Loam',
  'Clay Loam',
  'Mountain/Forest',
];

export const SEASONS = ['Kharif', 'Rabi', 'Zaid', 'Perennial', 'All'];

export const GROWTH_STAGES = [
  'Basal / Sowing',
  'Vegetative / Active Growth',
  'Flowering / Panicle Initiation',
  'Fruiting / Grain Filling',
];

export const FERTILIZER_CROPS = [
  'Rice (Paddy)',
  'Wheat',
  'Maize',
  'Potato',
  'Tomato',
  'Cotton',
  'Sugarcane',
  'Mustard',
  'Chickpea',
  'Onion',
  'Banana',
];

export interface GovtScheme {
  id: string;
  name: string;
  ministry: string;
  benefit: string;
  eligibility: string[];
  documents: string[];
  officialUrl: string;
  category: 'Income Support' | 'Crop Insurance' | 'Credit & Soil' | 'Irrigation & Market';
}

export const GOVT_SCHEMES: GovtScheme[] = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN (Pradhan Mantri Kisan Samman Nidhi)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    benefit: '₹6,000 per year in three equal ₹2,000 installments directly into Aadhaar-seeded bank accounts.',
    eligibility: [
      'All landholding farmer families with cultivable land records.',
      'Excludes institutional landholders, constitutional post holders, and income-tax payers.',
    ],
    documents: ['Aadhaar Card', 'Landholding Papers (Khatauni / Record of Rights)', 'Bank Passbook & IFSC', 'e-KYC verification'],
    officialUrl: 'https://pmkisan.gov.in/',
    category: 'Income Support',
  },
  {
    id: 'pmfby',
    name: 'PMFBY (Pradhan Mantri Fasal Bima Yojana)',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    benefit: 'Comprehensive crop insurance against natural calamities, pests, and post-harvest losses at 2% Kharif, 1.5% Rabi, and 5% commercial crop farmer premium.',
    eligibility: [
      'Loanee and non-loanee farmers cultivating notified crops in notified areas.',
      'Tenant farmers and sharecroppers with valid tenancy documents.',
    ],
    documents: ['Aadhaar Card', 'Land Record / Lease Agreement', 'Sowing Certificate', 'Bank Account Details'],
    officialUrl: 'https://pmfby.gov.in/',
    category: 'Crop Insurance',
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC) & Interest Subvention',
    ministry: 'Ministry of Finance / NABARD',
    benefit: 'Short-term crop loans up to ₹3 lakh at an effective 4% annual interest rate (with 3% prompt repayment incentive).',
    eligibility: [
      'Individual/joint cultivators, tenant farmers, oral lessees, and SHGs.',
      'Animal husbandry and fisheries farmers are also eligible.',
    ],
    documents: ['Identity & Address Proof', 'Land Ownership / Tenancy Proof', 'Passport Photo', 'Application Form at Bank/CSC'],
    officialUrl: 'https://www.myscheme.gov.in/schemes/kcc',
    category: 'Credit & Soil',
  },
  {
    id: 'shc',
    name: 'Soil Health Card Scheme',
    ministry: 'Department of Agriculture & Cooperation',
    benefit: 'Free laboratory soil testing (12 parameters including N, P, K, pH, EC, micronutrients) and crop-wise fertilizer dosage card.',
    eligibility: ['All farmers across India can submit soil samples via local agriculture office or KVK.'],
    documents: ['Aadhaar Card', 'Khasra / Plot Number details', 'Mobile Number for SMS updates'],
    officialUrl: 'https://soilhealth.dac.gov.in/',
    category: 'Credit & Soil',
  },
  {
    id: 'enam',
    name: 'e-NAM (National Agriculture Market)',
    ministry: 'SFAC / Ministry of Agriculture',
    benefit: 'Pan-India electronic mandi trading portal enabling transparent online bidding, quality assaying, and direct bank payment.',
    eligibility: ['Farmers bringing produce to e-NAM integrated mandis or FPOs.'],
    documents: ['Aadhaar / Voter ID', 'Bank Passbook with IFSC', 'Mandi Registration at APMC Gate'],
    officialUrl: 'https://www.enam.gov.in/',
    category: 'Irrigation & Market',
  },
  {
    id: 'pm-kusum',
    name: 'PM-KUSUM (Solar Agriculture Pumps)',
    ministry: 'Ministry of New & Renewable Energy',
    benefit: 'Up to 60% combined Central & State subsidy for standalone solar water pumps (up to 7.5 HP) and solarization of grid pumps.',
    eligibility: ['Individual farmers, Farmer Producer Organizations (FPOs), and Panchayats with valid irrigation land.'],
    documents: ['Aadhaar Card', 'Land Ownership Documents', 'Bank Details', 'State Nodal Portal Registration'],
    officialUrl: 'https://pmkusum.mnre.gov.in/',
    category: 'Irrigation & Market',
  },
];

export const DAILY_FARMING_TIPS: string[] = [
  'Test soil moisture 3 inches deep before irrigating — overwatering increases root rot risk and wastes electricity.',
  'Apply nitrogen (Urea) in 2–3 split doses rather than all at sowing to boost uptake efficiency by up to 25%.',
  'Scout leaf undersides early in the morning for aphids, whiteflies, and fungal spores before they spread.',
  'Spray pesticides or foliar nutrients early morning (6–9 AM) when wind speed is below 12 km/h and stomata are open.',
  'Incorporate crop residue or vermicompost instead of burning stubble to preserve beneficial soil microbes and organic carbon.',
  'Maintain proper field drainage channels ahead of forecasted heavy rainfall to protect standing crops from waterlogging.',
];
