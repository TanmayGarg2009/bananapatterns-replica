function seededRand(seedStr) {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i += 1) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = Math.imul(h ^ (h >>> 15), 1 | h);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const AS_OF_DATE = '2026-11-26';
export const AS_OF_LABEL = 'Thu, 26/11/2026';

export const INDUSTRIES = [
  { name: 'Telecom - Equipment & Accessories', slug: 'telecom-equipment-accessories', rs: 89, mom: 1, quad: 'Powering up', count: 6, freshCount: 1, leaders: 4 },
  { name: 'Pharmaceuticals & Biotechnology', slug: 'pharmaceuticals-biotechnology', rs: 79, mom: 3, quad: 'Powering up', count: 97, freshCount: 10, leaders: 62 },
  { name: 'Diversified FMCG', slug: 'diversified-fmcg', rs: 60, mom: 30, quad: 'Powering up', count: 14, freshCount: 1, leaders: 7 },
  { name: 'Personal Products', slug: 'personal-products', rs: 58, mom: 18, quad: 'Powering up', count: 18, freshCount: 2, leaders: 9 },
  { name: 'Automobiles', slug: 'automobiles', rs: 68, mom: 17, quad: 'Powering up', count: 24, freshCount: 1, leaders: 14 },
  { name: 'Banks', slug: 'banks', rs: 72, mom: 14, quad: 'Powering up', count: 38, freshCount: 4, leaders: 21 },
  { name: 'Realty', slug: 'realty', rs: 61, mom: 14, quad: 'Powering up', count: 31, freshCount: 6, leaders: 16 },
  { name: 'Healthcare Services', slug: 'healthcare-services', rs: 72, mom: 11, quad: 'Powering up', count: 29, freshCount: 9, leaders: 18 },
  { name: 'Finance', slug: 'finance', rs: 53, mom: 11, quad: 'Powering up', count: 64, freshCount: 6, leaders: 19 },
  { name: 'Capital Markets', slug: 'capital-markets', rs: 65, mom: 10, quad: 'Powering up', count: 27, freshCount: 2, leaders: 15 },
  { name: 'Industrial Products', slug: 'industrial-products', rs: 67, mom: 2, quad: 'Powering up', count: 84, freshCount: 7, leaders: 55 },
  { name: 'Auto Components', slug: 'auto-components', rs: 68, mom: 4, quad: 'Powering up', count: 62, freshCount: 4, leaders: 37 },
  { name: 'Industrial Manufacturing', slug: 'industrial-manufacturing', rs: 76, mom: 2, quad: 'Powering up', count: 56, freshCount: 2, leaders: 33 },
  { name: 'Chemicals & Petrochemicals', slug: 'chemicals-petrochemicals', rs: 61, mom: 1, quad: 'Powering up', count: 78, freshCount: 4, leaders: 33 },
  { name: 'Consumer Durables', slug: 'consumer-durables', rs: 52, mom: 3, quad: 'Powering up', count: 48, freshCount: 4, leaders: 31 },
  { name: 'Textiles & Apparels', slug: 'textiles-apparels', rs: 72, mom: -4, quad: 'Cooling off', count: 52, freshCount: 4, leaders: 21 },
  { name: 'IT - Software', slug: 'it-software', rs: 64, mom: 6, quad: 'Powering up', count: 59, freshCount: 5, leaders: 24 },
  { name: 'Electrical Equipment', slug: 'electrical-equipment', rs: 54, mom: -2, quad: 'Cooling off', count: 43, freshCount: 2, leaders: 19 },
  { name: 'Aerospace & Defense', slug: 'aerospace-defense', rs: 78, mom: -5, quad: 'Cooling off', count: 22, freshCount: 1, leaders: 15 },
  { name: 'Transport Services', slug: 'transport-services', rs: 65, mom: 6, quad: 'Powering up', count: 19, freshCount: 2, leaders: 11 },
  { name: 'Construction', slug: 'construction', rs: 32, mom: 7, quad: 'Turning up', count: 44, freshCount: 1, leaders: 9 },
  { name: 'Oil', slug: 'oil', rs: 79, mom: 9, quad: 'Powering up', count: 16, freshCount: 1, leaders: 10 },
  { name: 'Beverages', slug: 'beverages', rs: 45, mom: 8, quad: 'Turning up', count: 14, freshCount: 0, leaders: 5 },
  { name: 'Cement & Cement Products', slug: 'cement-cement-products', rs: 40, mom: 7, quad: 'Turning up', count: 26, freshCount: 1, leaders: 6 },
  { name: 'Power', slug: 'power', rs: 36, mom: -3, quad: 'Falling back', count: 23, freshCount: 0, leaders: 7 },
  { name: 'Telecom - Services', slug: 'telecom-services', rs: 39, mom: -14, quad: 'Falling back', count: 11, freshCount: 0, leaders: 3 },
  { name: 'Metals & Minerals Trading', slug: 'metals-minerals-trading', rs: 89, mom: 5, quad: 'Powering up', count: 17, freshCount: 2, leaders: 12 },
  { name: 'Retailing', slug: 'retailing', rs: 55, mom: 4, quad: 'Powering up', count: 33, freshCount: 3, leaders: 17 },
];

const RAW_STOCKS = [
  { isin: 'INE168P01015', slug: 'emcure-pharmaceuticals', name: 'Emcure Pharmaceuticals', symbol: 'EMCURE', industry: 'Pharmaceuticals & Biotechnology', subgroup: 'Pharmaceuticals', price: 2329.1, changePct: 0.67, mcapCr: 43900, turnoverCr: 14.4, rs: 91, stage: 'climbing', quad: 'Powering up', screens: ['vcp', 'bluesky', 'myb'], band: '10% band', baseLabel: 'Sky · B10 · 11w', pivot: 2009.6, boDate: '2026-11-04', boThroughPct: 7.5, boVol: 14.1, boCir: 0.88, dist52w: 1.38, vs50ma: 15.2, vs200ma: 30.1, earnings: 'Q2 earnings · 3 Nov' },
  { isin: 'INE0B2I01013', slug: 'shreeji-shipping-global', name: 'Shreeji Shipping Global', symbol: 'SHREEJISPG', industry: 'Transport Services', subgroup: 'Shipping', price: 910.65, changePct: 0.28, mcapCr: 14800, turnoverCr: 61.2, rs: 97, stage: 'climbing', quad: 'Powering up', screens: ['vcp', 'ipo', 'bluesky'], band: '20% band', baseLabel: '5-week base', pivot: 673.0, boDate: '2026-09-04', boThroughPct: 3.1, boVol: 3.4, boCir: 0.81, dist52w: 0.9, vs50ma: 18.4, vs200ma: 42.1, earnings: 'Q2 earnings · 12 Nov' },
  { isin: 'INE483B01026', slug: 'indo-count-industries', name: 'Indo Count Industries', symbol: 'ICIL', industry: 'Textiles & Apparels', subgroup: 'Home Textiles', price: 590.05, changePct: 1.61, mcapCr: 11700, turnoverCr: 22.1, rs: 95, stage: 'climbing', quad: 'Powering up', screens: ['vcp', 'bluesky'], band: '20% band', baseLabel: '5-week base', pivot: 476.55, boDate: '2026-11-04', boThroughPct: 4.2, boVol: 2.1, boCir: 0.79, dist52w: 1.8, vs50ma: 14.1, vs200ma: 35.8, earnings: 'Q2 earnings · 6 Nov' },
  { isin: 'INE947Q01028', slug: 'laurus-labs', name: 'Laurus Labs', symbol: 'LAURUSLABS', industry: 'Pharmaceuticals & Biotechnology', subgroup: 'Pharmaceuticals', price: 1094.4, changePct: 2.14, mcapCr: 58900, turnoverCr: 185.0, rs: 96, stage: 'forming', quad: 'Powering up', screens: ['vcp', 'bluesky', 'myb'], band: 'F&O', baseLabel: 'B9 · 8w', pivot: 1112.0, boDate: '2026-10-18', boThroughPct: 1.2, boVol: 1.9, boCir: 0.74, dist52w: 1.6, vs50ma: 9.8, vs200ma: 28.4, earnings: 'Q2 earnings · 24 Oct' },
  { isin: 'INE361B01024', slug: 'divis-laboratories', name: "Divi's Laboratories", symbol: 'DIVISLAB', industry: 'Pharmaceuticals & Biotechnology', subgroup: 'Pharmaceuticals', price: 6412.0, changePct: 0.94, mcapCr: 170200, turnoverCr: 294.0, rs: 90, stage: 'climbing', quad: 'Powering up', screens: ['vcp', 'bluesky'], band: 'F&O', baseLabel: 'Sky · B6 · 9w', pivot: 6120.0, boDate: '2026-11-11', boThroughPct: 1.9, boVol: 1.7, boCir: 0.76, dist52w: 2.4, vs50ma: 7.4, vs200ma: 22.9, earnings: 'Q2 earnings · 8 Nov' },
  { isin: 'INE048G01026', slug: 'navin-fluorine-international', name: 'Navin Fluorine International', symbol: 'NAVINFLUOR', industry: 'Chemicals & Petrochemicals', subgroup: 'Specialty Chemicals', price: 5498.5, changePct: 1.42, mcapCr: 27250, turnoverCr: 112.0, rs: 89, stage: 'forming', quad: 'Powering up', screens: ['vcp', 'myb'], band: 'F&O', baseLabel: 'VCP · B5 · 7w', pivot: 5540.0, boDate: '2026-09-21', boThroughPct: 1.1, boVol: 1.5, boCir: 0.66, dist52w: 2.9, vs50ma: 6.2, vs200ma: 19.7, earnings: 'Q2 earnings · 29 Oct' },
  { isin: 'INE683A01023', slug: 'the-south-indian-bank', name: 'The South Indian Bank', symbol: 'SOUTHBANK', industry: 'Banks', subgroup: 'Private Sector Bank', price: 42.15, changePct: 1.08, mcapCr: 11020, turnoverCr: 48.6, rs: 84, stage: 'forming', quad: 'Powering up', screens: ['vcp', 'myb'], band: '20% band', baseLabel: 'MYB · B4 · 14w', pivot: 43.4, boDate: '2026-08-19', boThroughPct: 0.8, boVol: 1.4, boCir: 0.62, dist52w: 3.1, vs50ma: 5.5, vs200ma: 18.2, earnings: 'Q2 earnings · 18 Oct' },
  { isin: 'INE237A01036', slug: 'kotak-mahindra-bank', name: 'Kotak Mahindra Bank', symbol: 'KOTAKBANK', industry: 'Banks', subgroup: 'Private Sector Bank', price: 2142.8, changePct: 0.52, mcapCr: 426000, turnoverCr: 615.0, rs: 78, stage: 'forming', quad: 'Powering up', screens: ['myb'], band: 'F&O', baseLabel: 'MYB · B3 · 18w', pivot: 2168.0, boDate: '2026-07-14', boThroughPct: 0.5, boVol: 1.3, boCir: 0.59, dist52w: 2.2, vs50ma: 4.1, vs200ma: 11.4, earnings: 'Q2 earnings · 19 Oct' },
  { isin: 'INE439A01020', slug: 'asahi-india-glass', name: 'Asahi India Glass', symbol: 'ASAHIINDIA', industry: 'Auto Components', subgroup: 'Auto Ancillaries', price: 892.4, changePct: 2.04, mcapCr: 21680, turnoverCr: 34.5, rs: 88, stage: 'fresh', quad: 'Powering up', screens: ['vcp', 'bluesky'], band: '20% band', baseLabel: 'B8 · 6w', pivot: 874.5, boDate: '2026-11-24', boThroughPct: 2.05, boVol: 2.4, boCir: 0.84, dist52w: 0.6, vs50ma: 11.3, vs200ma: 26.5, earnings: 'Q2 earnings · 7 Nov' },
  { isin: 'INE007N01010', slug: 'acutaas-chemicals', name: 'Acutaas Chemicals', symbol: 'ACUTAAS', industry: 'Pharmaceuticals & Biotechnology', subgroup: 'Pharmaceuticals', price: 4079.9, changePct: 2.18, mcapCr: 33200, turnoverCr: 230.0, rs: 94, stage: 'fresh', quad: 'Powering up', screens: ['vcp', 'bluesky'], band: 'No limit', baseLabel: 'B11 · 5w', pivot: 4039.1, boDate: '2026-11-26', boThroughPct: 1.01, boVol: 1.24, boCir: 0.69, dist52w: 0.4, vs50ma: 13.7, vs200ma: 39.2, earnings: 'Q2 earnings · 27 Oct' },
  { isin: 'INE0L0S01018', slug: 'nintec-systems', name: 'Nintec Systems', symbol: 'NINSYS', industry: 'IT - Software', subgroup: 'Computers - Software & Consulting', price: 984.8, changePct: 0.89, mcapCr: 1830, turnoverCr: 0.49, rs: 96, stage: 'fresh', quad: 'Powering up', screens: ['vcp', 'bluesky'], band: '5% band', baseLabel: 'B7 · 6w', pivot: 979.85, boDate: '2026-11-26', boThroughPct: 0.51, boVol: 0.48, boCir: 0.54, dist52w: 0.5, vs50ma: 10.4, vs200ma: 34.1, earnings: 'Q2 earnings · 29 Oct' },
  { isin: 'INE349Y01013', slug: 'ideaforge-technology', name: 'Ideaforge Technology', symbol: 'IDEAFORGE', industry: 'Aerospace & Defense', subgroup: 'Drones & Avionics', price: 731.15, changePct: 3.62, mcapCr: 3660, turnoverCr: 30.91, rs: 82, stage: 'fresh', quad: 'Turning up', screens: ['vcp', 'ipo'], band: '20% band', baseLabel: 'Inner base · 4w', pivot: 718.5, boDate: '2026-11-26', boThroughPct: 1.76, boVol: 1.61, boCir: 0.9, dist52w: 8.4, vs50ma: 12.1, vs200ma: 16.5, earnings: 'Q2 earnings · 2 Nov' },
  { isin: 'INE881D01027', slug: 'keltech-energies', name: 'Keltech Energies', symbol: 'KELENRG', industry: 'Chemicals & Petrochemicals', subgroup: 'Industrial Explosives', price: 16000.0, changePct: 1.21, mcapCr: 1600, turnoverCr: 1.8, rs: 98, stage: 'forming', quad: 'Powering up', screens: ['vcp', 'bluesky'], band: '5% band', baseLabel: 'B7 · 6w', pivot: 17755.05, boDate: '2026-10-08', boThroughPct: 0.9, boVol: 0.83, boCir: 0.61, dist52w: 9.8, vs50ma: 8.1, vs200ma: 44.2, earnings: 'Q2 earnings · 11 Nov' },
  { isin: 'INE0RQZ01017', slug: 'esconet-technologies', name: 'Esconet Technologies', symbol: 'ESCONET', industry: 'IT - Software', subgroup: 'Cloud & Infrastructure', price: 338.9, changePct: 4.52, mcapCr: 445, turnoverCr: 1.4, rs: 97, stage: 'forming', quad: 'Powering up', screens: ['vcp', 'ipo'], band: '5% · T2T', baseLabel: 'B8 · 108w', pivot: 395.45, boDate: '2026-09-14', boThroughPct: 1.2, boVol: 1.26, boCir: 0.77, dist52w: 14.3, vs50ma: 16.5, vs200ma: 90.4, earnings: 'H1 earnings · 14 Nov' },
  { isin: 'INE089C01029', slug: 'sterlite-technologies', name: 'Sterlite Technologies', symbol: 'STLTECH', industry: 'Telecom - Equipment & Accessories', subgroup: 'Optical Fiber & Cables', price: 589.4, changePct: 1.64, mcapCr: 28750, turnoverCr: 215.0, rs: 98, stage: 'forming', quad: 'Cooling off', screens: ['vcp'], band: '5% band', baseLabel: 'B9 · 7w', pivot: 1016.8, boDate: '2026-09-29', boThroughPct: 0.7, boVol: 1.53, boCir: 0.65, dist52w: 42.0, vs50ma: -4.2, vs200ma: 19.6, earnings: 'Q2 earnings · 23 Oct' },
  { isin: 'INE800A01015', slug: 'birla-cable', name: 'Birla Cable', symbol: 'BIRLACABLE', industry: 'Telecom - Equipment & Accessories', subgroup: 'Optical Fiber & Cables', price: 288.95, changePct: 2.83, mcapCr: 867, turnoverCr: 3.4, rs: 93, stage: 'forming', quad: 'Cooling off', screens: ['vcp'], band: '5% band', baseLabel: 'B5 · 6w', pivot: 325.0, boDate: '2026-09-18', boThroughPct: 0.6, boVol: 1.12, boCir: 0.63, dist52w: 11.1, vs50ma: 2.3, vs200ma: 14.8, earnings: 'Q2 earnings · 5 Nov' },
  { isin: 'INE350C01017', slug: 'optiemus-infracom', name: 'Optiemus Infracom', symbol: 'OPTIEMUS', industry: 'Telecom - Equipment & Accessories', subgroup: 'Telecom Hardware', price: 755.35, changePct: 2.47, mcapCr: 6480, turnoverCr: 11.4, rs: 92, stage: 'forming', quad: 'Powering up', screens: ['vcp', 'myb'], band: '20% band', baseLabel: 'Sky · B6 · 7w', pivot: 831.0, boDate: '2026-10-03', boThroughPct: 1.1, boVol: 0.49, boCir: 0.71, dist52w: 9.1, vs50ma: 6.8, vs200ma: 24.4, earnings: 'Q2 earnings · 9 Nov' },
  { isin: 'INE760B01019', slug: 'valiant-communications', name: 'Valiant Communications', symbol: 'VALIANT', industry: 'Telecom - Equipment & Accessories', subgroup: 'Telecom Hardware', price: 1450.15, changePct: -0.58, mcapCr: 1105, turnoverCr: 1.2, rs: 91, stage: 'forming', quad: 'Cooling off', screens: ['vcp'], band: '20% band', baseLabel: 'Sky · B6 · 8w', pivot: 1637.6, boDate: '2026-09-24', boThroughPct: 0.4, boVol: 0.62, boCir: 0.51, dist52w: 11.4, vs50ma: 1.9, vs200ma: 29.3, earnings: 'Q2 earnings · 13 Nov' },
  { isin: 'INE07QK01018', slug: 'zaggle-prepaid', name: 'Zaggle Prepaid Ocean Services', symbol: 'ZAGGLE', industry: 'IT - Software', subgroup: 'IT Enabled Services', price: 472.6, changePct: 1.85, mcapCr: 5820, turnoverCr: 42.5, rs: 87, stage: 'fresh', quad: 'Powering up', screens: ['vcp', 'ipo'], band: '20% band', baseLabel: 'B4 · 6w', pivot: 465.0, boDate: '2026-11-25', boThroughPct: 1.63, boVol: 2.18, boCir: 0.85, dist52w: 2.1, vs50ma: 11.9, vs200ma: 31.4, earnings: 'Q2 earnings · 11 Nov' },
  { isin: 'INE0R6Z01013', slug: 'srm-contractors', name: 'SRM Contractors', symbol: 'SRM', industry: 'Construction', subgroup: 'Civil Construction', price: 412.4, changePct: 1.03, mcapCr: 945, turnoverCr: 6.8, rs: 83, stage: 'forming', quad: 'Turning up', screens: ['ipo'], band: '20% band', baseLabel: 'IPO · B2 · 8w', pivot: 428.0, boDate: '2026-10-14', boThroughPct: 0.9, boVol: 1.35, boCir: 0.67, dist52w: 5.8, vs50ma: 7.2, vs200ma: 18.9, earnings: 'Q2 earnings · 12 Nov' },
  { isin: 'INE064W01017', slug: 'panorama-studios', name: 'Panorama Studios International', symbol: 'PANORAMA', industry: 'Retailing', subgroup: 'Film Production & Distribution', price: 248.1, changePct: -3.25, mcapCr: 1730, turnoverCr: 8.1, rs: 76, stage: 'played_out', quad: 'Cooling off', screens: ['myb'], band: '10% band', baseLabel: 'B5 · 7w', pivot: 274.0, boDate: '2026-08-29', boThroughPct: 0.3, boVol: 0.92, boCir: 0.38, dist52w: 14.2, vs50ma: -3.1, vs200ma: 12.1, earnings: 'Q2 earnings · 14 Nov' },
  { isin: 'INE197A01024', slug: 'jyoti-structures', name: 'Jyoti Structures', symbol: 'JYOTISTRUC', industry: 'Electrical Equipment', subgroup: 'Heavy Electrical Equipment', price: 34.85, changePct: 3.25, mcapCr: 3120, turnoverCr: 19.2, rs: 81, stage: 'fresh', quad: 'Powering up', screens: ['vcp', 'myb'], band: '5% band', baseLabel: 'B6 · 9w', pivot: 33.9, boDate: '2026-11-26', boThroughPct: 2.8, boVol: 2.75, boCir: 0.91, dist52w: 1.4, vs50ma: 14.5, vs200ma: 27.6, earnings: 'Q2 earnings · 10 Nov' },
  { isin: 'INE010B01027', slug: 'zydus-lifesciences', name: 'Zydus Lifesciences', symbol: 'ZYDUSLIFE', industry: 'Pharmaceuticals & Biotechnology', subgroup: 'Pharmaceuticals', price: 1245.5, changePct: 1.15, mcapCr: 125300, turnoverCr: 218.0, rs: 89, stage: 'climbing', quad: 'Powering up', screens: ['vcp', 'bluesky'], band: 'F&O', baseLabel: 'Inner base · 4w', pivot: 1215.0, boDate: '2026-10-30', boThroughPct: 2.51, boVol: 1.8, boCir: 0.78, dist52w: 1.2, vs50ma: 9.1, vs200ma: 25.0, earnings: 'Q2 earnings · 12 Nov' },
  { isin: 'INE110G01018', slug: 'bharat-parenterals', name: 'Bharat Parenterals', symbol: 'BPLPHARMA', industry: 'Pharmaceuticals & Biotechnology', subgroup: 'Pharmaceuticals', price: 2239.1, changePct: 2.68, mcapCr: 1380, turnoverCr: 4.9, rs: 91, stage: 'forming', quad: 'Powering up', screens: ['vcp'], band: '5% band', baseLabel: 'B5 · 7w', pivot: 2149.8, boDate: '2026-10-30', boThroughPct: 1.4, boVol: 1.6, boCir: 0.72, dist52w: 3.5, vs50ma: 11.4, vs200ma: 33.7, earnings: 'Q2 earnings · 11 Nov' },
  { isin: 'INE742F01042', slug: 'adani-ports', name: 'Adani Ports and Special Econ', symbol: 'ADANIPORTS', industry: 'Transport Services', subgroup: 'Port Services', price: 1850.0, changePct: 1.0, mcapCr: 399500, turnoverCr: 520.0, rs: 85, stage: 'climbing', quad: 'Powering up', screens: ['vcp', 'myb'], band: 'F&O', baseLabel: 'Inner base · 5w', pivot: 1822.0, boDate: '2026-10-29', boThroughPct: 1.54, boVol: 1.45, boCir: 0.71, dist52w: 2.1, vs50ma: 6.9, vs200ma: 21.4, earnings: 'Q2 earnings · 29 Oct' },
  { isin: 'INE082B01029', slug: 'kopran', name: 'Kopran', symbol: 'KOPRAN', industry: 'Pharmaceuticals & Biotechnology', subgroup: 'Pharmaceuticals', price: 342.5, changePct: 1.9, mcapCr: 1650, turnoverCr: 7.4, rs: 88, stage: 'forming', quad: 'Powering up', screens: ['vcp'], band: '20% band', baseLabel: 'B4 · 8w', pivot: 354.0, boDate: '2026-09-12', boThroughPct: 0.9, boVol: 1.3, boCir: 0.64, dist52w: 4.8, vs50ma: 8.2, vs200ma: 22.1, earnings: 'Q2 earnings · 8 Nov' },
  { isin: 'INE0P4F01018', slug: 'anlon-healthcare', name: 'Anlon Healthcare', symbol: 'ANLON', industry: 'Pharmaceuticals & Biotechnology', subgroup: 'Pharmaceuticals', price: 196.4, changePct: 2.2, mcapCr: 1040, turnoverCr: 3.1, rs: 89, stage: 'forming', quad: 'Powering up', screens: ['ipo', 'vcp'], band: '20% band', baseLabel: 'IPO · B2 · 6w', pivot: 204.5, boDate: '2026-10-05', boThroughPct: 1.1, boVol: 1.5, boCir: 0.68, dist52w: 4.1, vs50ma: 9.3, vs200ma: 24.8, earnings: 'Q2 earnings · 13 Nov' },
  { isin: 'INE04I401011', slug: 'kpit-technologies', name: 'KPIT Technologies', symbol: 'KPITTECH', industry: 'IT - Software', subgroup: 'Engineering R&D', price: 1684.0, changePct: 1.55, mcapCr: 46100, turnoverCr: 165.0, rs: 86, stage: 'fresh', quad: 'Powering up', screens: ['vcp', 'myb'], band: 'F&O', baseLabel: 'B7 · 10w', pivot: 1662.0, boDate: '2026-11-25', boThroughPct: 1.32, boVol: 2.05, boCir: 0.82, dist52w: 3.2, vs50ma: 8.7, vs200ma: 19.4, earnings: 'Q2 earnings · 23 Oct' },
  { isin: 'INE935N01020', slug: 'dixon-technologies', name: 'Dixon Technologies', symbol: 'DIXON', industry: 'Consumer Durables', subgroup: 'Electronics Manufacturing', price: 17420.0, changePct: 2.41, mcapCr: 104200, turnoverCr: 412.0, rs: 95, stage: 'climbing', quad: 'Powering up', screens: ['vcp', 'bluesky', 'myb'], band: 'F&O', baseLabel: 'Sky · B12 · 6w', pivot: 16580.0, boDate: '2026-11-12', boThroughPct: 5.06, boVol: 1.89, boCir: 0.86, dist52w: 0.7, vs50ma: 14.9, vs200ma: 46.8, earnings: 'Q2 earnings · 29 Oct' },
  { isin: 'INE918Z01012', slug: 'kaynes-technology', name: 'Kaynes Technology India', symbol: 'KAYNES', industry: 'Industrial Manufacturing', subgroup: 'Electronics Manufacturing', price: 6280.0, changePct: 1.78, mcapCr: 40100, turnoverCr: 148.0, rs: 93, stage: 'forming', quad: 'Powering up', screens: ['vcp', 'bluesky', 'ipo'], band: 'F&O', baseLabel: 'B8 · 9w', pivot: 6410.0, boDate: '2026-10-11', boThroughPct: 1.2, boVol: 1.44, boCir: 0.7, dist52w: 2.0, vs50ma: 10.2, vs200ma: 37.5, earnings: 'Q2 earnings · 28 Oct' },
  { isin: 'INE263A01024', slug: 'bharat-electronics', name: 'Bharat Electronics', symbol: 'BEL', industry: 'Aerospace & Defense', subgroup: 'Defense Electronics', price: 332.5, changePct: 0.91, mcapCr: 243000, turnoverCr: 590.0, rs: 84, stage: 'forming', quad: 'Cooling off', screens: ['myb'], band: 'F&O', baseLabel: 'B9 · 11w', pivot: 344.0, boDate: '2026-08-22', boThroughPct: 0.6, boVol: 1.21, boCir: 0.61, dist52w: 4.5, vs50ma: 5.1, vs200ma: 18.3, earnings: 'Q2 earnings · 25 Oct' },
  { isin: 'INE455K01017', slug: 'polycab-india', name: 'Polycab India', symbol: 'POLYCAB', industry: 'Industrial Products', subgroup: 'Cables & Wires', price: 7340.0, changePct: 1.12, mcapCr: 110400, turnoverCr: 240.0, rs: 87, stage: 'fresh', quad: 'Powering up', screens: ['vcp', 'bluesky'], band: 'F&O', baseLabel: 'B6 · 7w', pivot: 7215.0, boDate: '2026-11-26', boThroughPct: 1.73, boVol: 2.11, boCir: 0.87, dist52w: 0.9, vs50ma: 10.6, vs200ma: 28.9, earnings: 'Q2 earnings · 17 Oct' },
  { isin: 'INE849A01020', slug: 'trent', name: 'Trent', symbol: 'TRENT', industry: 'Retailing', subgroup: 'Apparel Retail', price: 7180.0, changePct: 0.74, mcapCr: 255200, turnoverCr: 485.0, rs: 82, stage: 'played_out', quad: 'Cooling off', screens: ['bluesky'], band: 'F&O', baseLabel: 'B14 · 8w', pivot: 7650.0, boDate: '2026-07-19', boThroughPct: 0.4, boVol: 1.05, boCir: 0.42, dist52w: 11.2, vs50ma: -2.4, vs200ma: 15.6, earnings: 'Q2 earnings · 7 Nov' },
  { isin: 'INE249Z01020', slug: 'mazagon-dock', name: 'Mazagon Dock Shipbuilders', symbol: 'MAZDOCK', industry: 'Aerospace & Defense', subgroup: 'Shipbuilding', price: 4890.0, changePct: 1.92, mcapCr: 98600, turnoverCr: 345.0, rs: 91, stage: 'forming', quad: 'Powering up', screens: ['vcp', 'myb'], band: 'F&O', baseLabel: 'B7 · 10w', pivot: 5040.0, boDate: '2026-09-30', boThroughPct: 1.1, boVol: 1.38, boCir: 0.69, dist52w: 3.1, vs50ma: 9.4, vs200ma: 32.0, earnings: 'Q2 earnings · 5 Nov' },
  { isin: 'INE002A01018', slug: 'reliance-industries', name: 'Reliance Industries', symbol: 'RELIANCE', industry: 'Oil', subgroup: 'Refineries & Marketing', price: 1412.6, changePct: 0.61, mcapCr: 1911000, turnoverCr: 1840.0, rs: 74, stage: 'forming', quad: 'Powering up', screens: ['myb'], band: 'F&O', baseLabel: 'B4 · 16w', pivot: 1445.0, boDate: '2026-08-05', boThroughPct: 0.4, boVol: 1.12, boCir: 0.56, dist52w: 2.8, vs50ma: 3.7, vs200ma: 9.8, earnings: 'Q2 earnings · 14 Oct' },
  { isin: 'INE467B01029', slug: 'tata-consultancy-services', name: 'Tata Consultancy Services', symbol: 'TCS', industry: 'IT - Software', subgroup: 'IT Consulting', price: 4285.0, changePct: 0.84, mcapCr: 1550000, turnoverCr: 980.0, rs: 72, stage: 'forming', quad: 'Turning up', screens: ['myb'], band: 'F&O', baseLabel: 'B3 · 12w', pivot: 4360.0, boDate: '2026-08-11', boThroughPct: 0.5, boVol: 1.09, boCir: 0.58, dist52w: 3.9, vs50ma: 4.5, vs200ma: 10.2, earnings: 'Q2 earnings · 10 Oct' },
];

export const STOCKS = RAW_STOCKS.map((s, idx) => ({
  ...s,
  exchanges: idx % 5 === 0 ? ['NSE'] : ['NSE', 'BSE'],
  fno: s.band === 'F&O',
  indices: buildIndicesForStock(s, idx),
}));

function buildIndicesForStock(s, idx) {
  const list = ['Nifty 500'];
  if (s.mcapCr > 100000) list.push('Nifty 50', 'Nifty 100');
  else if (s.mcapCr > 25000) list.push('Nifty Midcap 150', 'Nifty MidSmallcap 400');
  else list.push('Nifty Smallcap 250', 'Nifty Microcap 250');
  if (s.industry.includes('Pharma')) list.push('Nifty500 Healthcare Index');
  if (s.industry.includes('IT')) list.push('Nifty IT');
  if (s.industry.includes('Bank')) list.push('Nifty Bank');
  if (idx % 2 === 0) list.push('Nifty Total Market');
  return list;
}

export function generateOhlcForEntity(seedKey, endPrice, pivotPrice, barsCount = 220) {
  const rand = seededRand(seedKey);
  const bars = [];
  const baseDate = new Date('2026-11-26T00:00:00Z');
  const dates = [];
  let cursor = new Date(baseDate);
  while (dates.length < barsCount) {
    const day = cursor.getUTCDay();
    if (day !== 0 && day !== 6) {
      dates.unshift(cursor.toISOString().slice(0, 10));
    }
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  let price = endPrice * (0.62 + rand() * 0.16);
  const targetRatio = endPrice / price;
  const driftPerBar = Math.pow(targetRatio, 1 / barsCount) - 1;

  for (let i = 0; i < barsCount; i += 1) {
    const progress = i / barsCount;
    const isBaseZone = progress > 0.62 && progress < 0.86;
    const isBreakoutBar = i === Math.floor(barsCount * 0.87);
    const volScale = isBaseZone ? 0.012 : 0.022;
    let pctMove = (rand() - 0.47) * volScale + driftPerBar;
    if (isBreakoutBar) pctMove = 0.055 + rand() * 0.03;
    const open = Number(price.toFixed(2));
    const close = Number((open * (1 + pctMove)).toFixed(2));
    const wickUp = 1 + rand() * (isBaseZone ? 0.01 : 0.018);
    const wickDn = 1 - rand() * (isBaseZone ? 0.01 : 0.018);
    const high = Number((Math.max(open, close) * wickUp).toFixed(2));
    const low = Number((Math.min(open, close) * wickDn).toFixed(2));
    const baseVol = 45000 + Math.floor(rand() * 90000);
    const volume = isBreakoutBar
      ? baseVol * 4
      : isBaseZone
      ? Math.floor(baseVol * 0.65)
      : Math.floor(baseVol * (rand() > 0.94 ? 2.8 : 1));
    const marker = isBreakoutBar
      ? 'BO'
      : i === Math.floor(barsCount * 0.34)
      ? 'HVE'
      : i === Math.floor(barsCount * 0.72)
      ? 'HVQ'
      : i === Math.floor(barsCount * 0.83)
      ? 'squat'
      : null;

    bars.push({ date: dates[i], open, high, low, close, volume, marker });
    price = close;
  }

  // Anchor final close cleanly to endPrice
  const scale = endPrice / bars[bars.length - 1].close;
  for (const b of bars) {
    b.open = Number((b.open * scale).toFixed(2));
    b.high = Number((b.high * scale).toFixed(2));
    b.low = Number((b.low * scale).toFixed(2));
    b.close = Number((b.close * scale).toFixed(2));
  }

  // Compute 50 MA, 200 MA (rolling), 21 EMA
  let ema21 = bars[0].close;
  for (let i = 0; i < bars.length; i += 1) {
    const start50 = Math.max(0, i - 49);
    const slice50 = bars.slice(start50, i + 1);
    bars[i].ma50 = Number((slice50.reduce((a, b) => a + b.close, 0) / slice50.length).toFixed(2));

    const start200 = Math.max(0, i - 199);
    const slice200 = bars.slice(start200, i + 1);
    bars[i].ma200 = Number((slice200.reduce((a, b) => a + b.close, 0) / slice200.length).toFixed(2));

    const k = 2 / 22;
    ema21 = bars[i].close * k + ema21 * (1 - k);
    bars[i].ema21 = Number(ema21.toFixed(2));
  }

  const base1Start = Math.floor(barsCount * 0.14);
  const base1End = Math.floor(barsCount * 0.38);
  const base2Start = Math.floor(barsCount * 0.44);
  const base2End = Math.floor(barsCount * 0.60);
  const base3Start = Math.floor(barsCount * 0.64);
  const base3End = Math.floor(barsCount * 0.86);

  const mkBox = (fromIdx, toIdx, label, pivotOverride) => {
    const sub = bars.slice(fromIdx, toIdx + 1);
    const high = Math.max(...sub.map((b) => b.high));
    const low = Math.min(...sub.map((b) => b.low));
    return {
      id: label,
      label,
      fromDate: bars[fromIdx].date,
      toDate: bars[toIdx].date,
      fromIdx,
      toIdx,
      high: Number((pivotOverride || high).toFixed(2)),
      low: Number(low.toFixed(2)),
    };
  };

  const bases = [
    mkBox(base1Start, base1End, 'VCP · B1 · 12w'),
    mkBox(base2Start, base2End, 'Sky · B2 · 7w'),
    mkBox(base3Start, base3End, 'Sky · B3 · 11w', pivotPrice),
  ];

  return { bars, bases };
}

export function buildBaseCharacteristics(stock) {
  const rand = seededRand(`bases-${stock.isin}`);
  const rows = [];
  for (let b = 10; b >= 1; b -= 1) {
    const factor = 1 - (10 - b) * 0.045;
    const pivot = Number(((stock.pivot || stock.price) * factor).toFixed(1));
    const month = Math.max(1, 12 - (10 - b));
    const day = 4 + ((b * 3) % 24);
    rows.push({
      base: `Base ${b}`,
      pivot,
      breakoutDate: `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/2026`,
      marketCapCr: Math.round(stock.mcapCr * factor),
      baseAge: b === 4 ? '1.44 yr' : `${(3 + (rand() * 9)).toFixed(1)} wk`,
      maxDepthPct: `${(8 + rand() * 14).toFixed(2)}%`,
      tighteningRatio: `${(0.82 + rand() * 0.42).toFixed(2)}×`,
      volDryUp: `${(0.45 + rand() * 0.55).toFixed(2)}×`,
    });
  }
  return rows;
}

export function buildBreadthSeries(days = 250) {
  const rand = seededRand('breadth-2026');
  const points = [];
  const cursor = new Date('2026-11-26T00:00:00Z');
  const dates = [];
  while (dates.length < days) {
    const d = cursor.getUTCDay();
    if (d !== 0 && d !== 6) dates.unshift(cursor.toISOString().slice(0, 10));
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  let ut = 28;
  let ath = 5;
  let ma50 = 36;
  let ma200 = 52;
  for (let i = 0; i < dates.length; i += 1) {
    const wave = Math.sin(i / 28) * 1.1;
    ut = Math.max(8, Math.min(68, ut + wave + (rand() - 0.49) * 2.4));
    ath = Math.max(1, Math.min(20, ath + (rand() - 0.5) * 1.3));
    ma50 = Math.max(10, Math.min(92, ma50 + wave * 1.5 + (rand() - 0.49) * 3.8));
    ma200 = Math.max(12, Math.min(72, ma200 + wave * 0.8 + (rand() - 0.5) * 2.1));
    points.push({
      date: dates[i],
      ut: Number(ut.toFixed(1)),
      ath: Number(ath.toFixed(1)),
      ma50: Number(ma50.toFixed(1)),
      ma200: Number(ma200.toFixed(1)),
      wk52h: Number((ath + 1.2).toFixed(1)),
      wk52l: Number((18 - ath * 0.5).toFixed(1)),
      upDay: Number((45 + (rand() - 0.5) * 24).toFixed(1)),
      dnDay: Number((48 + (rand() - 0.5) * 24).toFixed(1)),
      upOpen: Number((42 + (rand() - 0.5) * 22).toFixed(1)),
      dnOpen: Number((51 + (rand() - 0.5) * 22).toFixed(1)),
      breakouts: Number((1.2 + rand() * 3.4).toFixed(1)),
      squats: Number((0.8 + rand() * 2.5).toFixed(1)),
    });
  }
  // Match observed current values
  const last = points[points.length - 1];
  last.ut = 33;
  last.ath = 4;
  last.ma50 = 41;
  last.ma200 = 48;
  last.wk52h = 5;
  last.wk52l = 13;
  return points;
}

export const BREADTH_SERIES = buildBreadthSeries(260);

export const ANNOUNCEMENTS = [
  {
    id: 'ann-1',
    isin: 'INE07QK01018',
    stockName: 'Zaggle Prepaid Ocean Services',
    symbol: 'ZAGGLE',
    subgroup: 'IT Enabled Services',
    filedLabel: 'Today',
    filedTime: '3:00 pm',
    window: 'session',
    category: 'Order Wins',
    badge: 'Order win',
    aiSummary:
      'Zaggle Prepaid Ocean Services entered a 5-year domestic agreement with Infosys Limited on November 25, 2026, to provide Zaggle Save employee expense management and benefits. Value depends on actual user spend and cannot be determined yet.',
    changePct: 1.85,
  },
  {
    id: 'ann-2',
    isin: 'INE0R6Z01013',
    stockName: 'SRM Contractors',
    symbol: 'SRM',
    subgroup: 'Civil Construction',
    filedLabel: 'Today',
    filedTime: '12:50 pm',
    window: 'session',
    category: 'Order Wins',
    badge: 'Order win',
    aiSummary:
      'SRM Contractors Limited bagged a contract worth ₹111.16 Crores from NHAI for construction of grade separators and a 2.20 km service road on NH-27 in Gujarat. Execution period is 18 months from the appointed date.',
    changePct: 1.03,
  },
  {
    id: 'ann-3',
    isin: 'INE064W01017',
    stockName: 'Panorama Studios International',
    symbol: 'PANORAMA',
    subgroup: 'Film Production, Distribution',
    filedLabel: 'Today',
    filedTime: '12:44 pm',
    window: 'session',
    category: 'Deals',
    badge: 'Order win',
    aiSummary:
      'Panorama Studios Inflight LLP, a subsidiary of Panorama Studios International Limited, signed an agreement with Indywood Distribution Network for exclusive airborne rights to the Malayalam film.',
    changePct: -3.25,
  },
  {
    id: 'ann-4',
    isin: 'INE197A01024',
    stockName: 'Jyoti Structures',
    symbol: 'JYOTISTRUC',
    subgroup: 'Heavy Electrical Equipment',
    filedLabel: 'Today',
    filedTime: '12:38 pm',
    window: 'session',
    category: 'Order Wins',
    badge: 'Order win',
    aiSummary:
      'Jyoti Structures received a fresh Letter of Intent from Sterlite Grid 5 Limited, dated November 25, 2026, for the 400 kV Xeldom-Narendra transmission line project. Total order value is Rs. 272 crore excluding GST.',
    changePct: 3.25,
  },
  {
    id: 'ann-5',
    isin: 'INE455K01017',
    stockName: 'Polycab India',
    symbol: 'POLYCAB',
    subgroup: 'Cables & Wires',
    filedLabel: 'Today',
    filedTime: '4:15 pm',
    window: 'after',
    category: 'New Capacity',
    badge: 'New capacity',
    aiSummary:
      'Polycab India commissioned a new high-voltage EHV cable extrusion line at its Halol facility, adding ₹1,200 Cr annual revenue potential across power transmission customers.',
    changePct: 1.12,
  },
  {
    id: 'ann-6',
    isin: 'INE007N01010',
    stockName: 'Acutaas Chemicals',
    symbol: 'ACUTAAS',
    subgroup: 'Pharmaceuticals',
    filedLabel: 'Yesterday',
    filedTime: '6:10 pm',
    window: 'prev_night',
    category: 'New Capacity',
    badge: 'New capacity',
    aiSummary:
      'Acutaas Chemicals completed validation batches for two advanced pharmaceutical intermediates at its Jhagadia Unit-2 expansion block.',
    changePct: 2.18,
  },
  {
    id: 'ann-7',
    isin: 'INE935N01020',
    stockName: 'Dixon Technologies',
    symbol: 'DIXON',
    subgroup: 'Electronics Manufacturing',
    filedLabel: 'Yesterday',
    filedTime: '5:40 pm',
    window: 'prev_night',
    category: 'Deals',
    badge: 'Strategic deal',
    aiSummary:
      'Dixon Technologies signed a manufacturing services term sheet for smartphone sub-assemblies with an estimated annual run-rate of 12 million units.',
    changePct: 2.41,
  },
  {
    id: 'ann-8',
    isin: 'INE168P01015',
    stockName: 'Emcure Pharmaceuticals',
    symbol: 'EMCURE',
    subgroup: 'Pharmaceuticals',
    filedLabel: '24 Nov',
    filedTime: '2:18 pm',
    window: '7d',
    category: 'Shareholding & Ratings',
    badge: 'Credit rating',
    aiSummary:
      'CRISIL reaffirmed long-term rating at AA-/Positive following steady European CDMO margin expansion and debt reduction.',
    changePct: 0.67,
  },
];

export const INDICES_LIST = (() => {
  const core = [
    { name: 'Nifty Microcap 250', code: 'IDX_NIFTY_MICRO250', category: 'Broad market', constituents: 250, price: 24810.5, rs: 88, quad: 'Powering up', ret1d: 0.92, ret1m: 4.1, ret3m: 7.4, ret1y: 5.21, vs50: 4.2, vs200: 9.8, dist52w: 2.1 },
    { name: 'Nifty Smallcap 250', code: 'IDX_NIFTY_SMALL250', category: 'Broad market', constituents: 250, price: 17920.2, rs: 83, quad: 'Powering up', ret1d: 0.74, ret1m: 3.4, ret3m: 6.1, ret1y: 4.59, vs50: 3.5, vs200: 8.1, dist52w: 2.6 },
    { name: 'Nifty Next 50', code: 'IDX_NIFTY_NEXT50', category: 'Broad market', constituents: 50, price: 71420.0, rs: 79, quad: 'Powering up', ret1d: 0.45, ret1m: 2.8, ret3m: 5.2, ret1y: 4.49, vs50: 2.9, vs200: 7.4, dist52w: 3.4 },
    { name: 'Nifty Midcap 150', code: 'IDX_NIFTY_MID150', category: 'Broad market', constituents: 150, price: 21840.8, rs: 74, quad: 'Powering up', ret1d: 0.31, ret1m: 1.9, ret3m: 3.8, ret1y: 1.04, vs50: 2.1, vs200: 5.3, dist52w: 4.1 },
    { name: 'Nifty 50', code: 'IDX_NIFTY_50', category: 'Broad market', constituents: 50, price: 25418.25, rs: 58, quad: 'Turning up', ret1d: 0.18, ret1m: 1.1, ret3m: 1.6, ret1y: -0.65, vs50: 1.4, vs200: 3.1, dist52w: 4.8 },
    { name: 'Nifty500 Healthcare Index', code: 'IDX_NIFTY_HEALTH', category: 'Sector', constituents: 42, price: 16420.4, rs: 91, quad: 'Powering up', ret1d: 1.15, ret1m: 5.9, ret3m: 11.2, ret1y: 18.4, vs50: 6.8, vs200: 16.4, dist52w: 0.8 },
    { name: 'Nifty Pharma', code: 'IDX_NIFTY_PHARMA', category: 'Sector', constituents: 20, price: 23890.1, rs: 89, quad: 'Powering up', ret1d: 1.02, ret1m: 5.1, ret3m: 9.8, ret1y: 16.2, vs50: 6.1, vs200: 14.9, dist52w: 1.1 },
    { name: 'Nifty Auto', code: 'IDX_NIFTY_AUTO', category: 'Sector', constituents: 15, price: 26410.0, rs: 81, quad: 'Powering up', ret1d: 0.68, ret1m: 3.9, ret3m: 6.4, ret1y: 9.8, vs50: 4.4, vs200: 11.2, dist52w: 1.9 },
    { name: 'Nifty Bank', code: 'IDX_NIFTY_BANK', category: 'Sector', constituents: 12, price: 54210.7, rs: 77, quad: 'Powering up', ret1d: 0.42, ret1m: 3.1, ret3m: 4.9, ret1y: 7.4, vs50: 3.8, vs200: 8.6, dist52w: 1.5 },
    { name: 'Nifty IT', code: 'IDX_NIFTY_IT', category: 'Sector', constituents: 10, price: 42880.3, rs: 73, quad: 'Turning up', ret1d: 0.89, ret1m: 4.2, ret3m: 5.6, ret1y: 6.1, vs50: 4.9, vs200: 7.9, dist52w: 3.2 },
    { name: 'Nifty India Defence', code: 'IDX_NIFTY_DEFENCE', category: 'Thematic & strategy', constituents: 16, price: 7840.2, rs: 84, quad: 'Cooling off', ret1d: 0.54, ret1m: -1.4, ret3m: 2.3, ret1y: 14.1, vs50: 1.2, vs200: 12.6, dist52w: 7.4 },
    { name: 'Nifty Capital Markets', code: 'IDX_NIFTY_CAPMKT', category: 'Thematic & strategy', constituents: 15, price: 4520.9, rs: 86, quad: 'Powering up', ret1d: 1.24, ret1m: 4.8, ret3m: 8.9, ret1y: 15.6, vs50: 5.7, vs200: 15.2, dist52w: 1.3 },
  ];
  const themes = ['Momentum', 'Alpha', 'Quality', 'Value', 'Growth', 'MidSmall', 'Manufacturing', 'Infrastructure', 'Consumption', 'Energy', 'PSU Bank', 'Realty', 'FMCG', 'Metal', 'Media'];
  const full = [...core];
  let idxNum = 1;
  while (full.length < 121) {
    const theme = themes[idxNum % themes.length];
    const exch = full.length % 3 === 0 ? 'BSE' : 'NSE';
    const rs = 35 + ((idxNum * 13) % 62);
    const quad = rs >= 75 ? 'Powering up' : rs >= 58 ? 'Turning up' : rs >= 45 ? 'Cooling off' : 'Falling back';
    full.push({
      name: `${exch} ${theme} ${Math.floor(idxNum / themes.length) + 1} Index`,
      code: `IDX_${exch}_${idxNum}`,
      exchange: exch,
      category: idxNum % 3 === 0 ? 'Sector' : idxNum % 2 === 0 ? 'Thematic & strategy' : 'Broad market',
      constituents: 15 + ((idxNum * 7) % 85),
      price: Number((4200 + idxNum * 185.4).toFixed(2)),
      rs,
      quad,
      ret1d: Number((((idxNum % 7) - 2) * 0.34).toFixed(2)),
      ret1m: Number((((idxNum % 11) - 3) * 0.9).toFixed(2)),
      ret3m: Number((((idxNum % 13) - 3) * 1.4).toFixed(2)),
      ret1y: Number((((idxNum % 19) - 4) * 1.8).toFixed(2)),
      vs50: Number((((idxNum % 9) - 2) * 1.1).toFixed(1)),
      vs200: Number((((idxNum % 12) - 2) * 1.9).toFixed(1)),
      dist52w: Number((1 + (idxNum % 14) * 0.9).toFixed(1)),
    });
    idxNum += 1;
  }
  return full.map((item, i) => ({ ...item, exchange: item.exchange || 'NSE', rank: i + 1 }));
})();

export function buildBacktestResult(params = {}) {
  const screen = params.screen || 'vcp';
  const capital = Number(params.capital) || 1000000;
  const stopPct = Number(params.stopPct) || 8;
  const riskPct = Number(params.riskPct) || 1;
  const isHouseVcp =
    screen === 'vcp' &&
    capital === 1000000 &&
    stopPct === 8 &&
    riskPct === 1 &&
    (!params.period || params.period === 'all');

  const mult = isHouseVcp ? 15.625376 : Number((9.5 + (stopPct * 0.42) + (riskPct * 1.9) + (screen === 'bluesky' ? 2.1 : screen === 'myb' ? 1.4 : 0.7)).toFixed(4));
  const finalValue = Math.round(capital * mult);
  const cagr = isHouseVcp ? 28.4 : Number((21.5 + riskPct * 2.4 + (screen === 'bluesky' ? 1.8 : 0)).toFixed(1));
  const totalTrades = isHouseVcp ? 866 : Math.round(640 + (stopPct * 14));

  const equityCurve = [];
  const years = ['2016', '2017', '2018', '2019', '2020', '2021', '2022', '2023', '2024', '2025', '2026'];
  let eq = 100;
  let bm = 100;
  const rand = seededRand(`bt-${screen}-${stopPct}-${riskPct}-${capital}`);
  for (let y = 0; y < years.length; y += 1) {
    for (let m = 0; m < 12; m += 1) {
      if (y === 0 && m < 3) continue;
      if (y === years.length - 1 && m > 9) continue;
      const date = `${years[y]}-${String(m + 1).padStart(2, '0')}-15`;
      const eqStep = (y === 1 || y === 4 || y === 7 ? 0.045 : 0.012) + (rand() - 0.35) * 0.06;
      const bmStep = (y === 4 && m === 2 ? -0.18 : 0.01) + (rand() - 0.45) * 0.045;
      eq = eq * (1 + eqStep);
      bm = bm * (1 + bmStep);
      equityCurve.push({
        date,
        year: years[y],
        account: Number(eq.toFixed(2)),
        benchmark: Number(bm.toFixed(2)),
      });
    }
  }
  const endMult = Number((mult * 100).toFixed(2));
  const last = equityCurve[equityCurve.length - 1];
  const fixScale = endMult / last.account;
  const bmScale = 338 / last.benchmark;
  for (const pt of equityCurve) {
    pt.account = Number((pt.account * fixScale).toFixed(2));
    pt.benchmark = Number((pt.benchmark * bmScale).toFixed(2));
  }

  const trades = [
    { isin: 'INE010B01027', symbol: 'ZYDUSLIFE', name: 'Zydus Lifesciences', base: 'from 29 Sep 26 · pivot ₹1,215 · inner base', entryDate: '30 Oct 26', entryPrice: 1215, exitDate: 'Open', exitPrice: 1245.5, held: 0, returnPct: 2.0, endedBy: 'Still open' },
    { isin: 'INE110G01018', symbol: 'BPLPHARMA', name: 'Bharat Parenterals', base: 'from 29 Sep 26 · pivot ₹2,149.8', entryDate: '30 Oct 26', entryPrice: 2277.9, exitDate: '30 Oct 26', exitPrice: 2095.67, held: 0, returnPct: -8.5, endedBy: 'Stopped -8%' },
    { isin: 'INE742F01042', symbol: 'ADANIPORTS', name: 'Adani Ports and Special Econ', base: 'from 30 Sep 26 · pivot ₹1,822 · inner base', entryDate: '29 Oct 26', entryPrice: 1822, exitDate: 'Open', exitPrice: 1850, held: 1, returnPct: 1.0, endedBy: 'Still open' },
    { isin: 'INE007N01010', symbol: 'ACUTAAS', name: 'Acutaas Chemicals', base: 'from 18 Sep 26 · pivot ₹3,680', entryDate: '21 Oct 26', entryPrice: 3710, exitDate: 'Open', exitPrice: 4079.9, held: 22, returnPct: 9.97, endedBy: 'Still open' },
    { isin: 'INE168P01015', symbol: 'EMCURE', name: 'Emcure Pharmaceuticals', base: 'from 14 Aug 26 · pivot ₹2,009.6', entryDate: '04 Nov 26', entryPrice: 2021, exitDate: 'Open', exitPrice: 2329.1, held: 16, returnPct: 15.2, endedBy: 'Still open' },
    { isin: 'INE483B01026', symbol: 'ICIL', name: 'Indo Count Industries', base: 'from 19 Sep 26 · pivot ₹476.55', entryDate: '04 Nov 26', entryPrice: 482, exitDate: 'Open', exitPrice: 590.05, held: 16, returnPct: 22.4, endedBy: 'Still open' },
    { isin: 'INE935N01020', symbol: 'DIXON', name: 'Dixon Technologies', base: 'from 02 Sep 26 · pivot ₹16,580', entryDate: '12 Nov 26', entryPrice: 16640, exitDate: 'Open', exitPrice: 17420, held: 10, returnPct: 4.69, endedBy: 'Still open' },
    { isin: 'INE089C01029', symbol: 'STLTECH', name: 'Sterlite Technologies', base: 'from 10 Aug 26 · pivot ₹612', entryDate: '18 Aug 26', entryPrice: 615, exitDate: '02 Sep 26', exitPrice: 572, held: 11, returnPct: -7.0, endedBy: 'Lost the 50 DMA' },
  ];

  return {
    isHouseVcp,
    summary: {
      screen,
      capital,
      finalValue,
      multiple: Number(mult.toFixed(2)),
      cagr,
      bestYear: '+172.7%',
      worstYear: '-23.9%',
      worstFall: '-36.1%',
      trades: totalTrades,
      winRate: 29.9,
      avgGain: '+35.3%',
      avgLoss: '-7.2%',
      avgTrade: '+5.5%',
      profitFactor: 2.1,
      cutoff: '31/10/2026',
    },
    equityCurve,
    trades,
  };
}

export const SCREEN_LIBRARY = [
  { id: 'vcp', name: 'Volatility Contraction Pattern (VCP)', subtitle: 'a tight, quiet coil under a ceiling', kind: 'preset', rules: 'RS >= 70 · Mcap >= ₹300cr · Volatility contraction < 1.25× · Above 50 & 200 DMA' },
  { id: 'bluesky', name: 'Blue sky', subtitle: 'basing at its high — no sellers above', kind: 'preset', rules: 'Within 12% of ATH · RS >= 75 · Mcap >= ₹300cr' },
  { id: 'myb', name: 'Multi-year breakouts', subtitle: 'clearing a year-plus base', kind: 'preset', rules: 'Base age >= 52 weeks · RS >= 65 · Volume surge >= 1.3×' },
  { id: 'ipo', name: 'IPO base', subtitle: "a young listing's first base", kind: 'preset', rules: 'Listed <= 2.5 years · First primary base >= 3 weeks · RS >= 70' },
  { id: 'all', name: 'Create your own screen', subtitle: 'no screen applied — at the ₹300cr / ₹1cr floor', kind: 'custom', rules: 'Mcap >= ₹300cr · Median turnover >= ₹1cr/day' },
  { id: 'early-stage2', name: 'Early Stage 2 Turnaround', subtitle: '150-day average turning up after a long base', kind: 'library', rules: '150-MA slope > 0 · Price > 150-MA · RS >= 70' },
  { id: 'pead', name: 'Post-Earnings Drift (PEAD)', subtitle: 'strong quarter followed by tight consolidation', kind: 'library', rules: 'Recent earnings gap up >= 4% · Tight 3w+ shelf · Volume dry-up' },
  { id: 'power-play', name: 'High Tight Flag / Power Play', subtitle: 'fast prior advance coiling within 15%', kind: 'library', rules: '3m gain >= 60% · Base max depth <= 15% · RS >= 90' },
  { id: 'hvq-leaders', name: 'HVQ Institutional Accumulation', subtitle: 'highest quarterly volume inside an intact base', kind: 'library', rules: 'HVQ marker within 60d · Above 50 DMA · RS >= 80' },
];
