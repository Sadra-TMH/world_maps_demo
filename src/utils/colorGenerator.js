/**
 * Color Generator Utility
 * Generates unique, visually distinct colors for countries on a world map
 */

// List of ISO 3166-1 alpha-2 country codes for consistent color mapping
const countryCodes = [
  'AF', 'AL', 'DZ', 'AD', 'AO', 'AG', 'AR', 'AM', 'AU', 'AT', 'AZ', 'BS', 'BH', 'BD', 'BB',
  'BY', 'BE', 'BZ', 'BJ', 'BT', 'BO', 'BA', 'BW', 'BR', 'BN', 'BG', 'BF', 'BI', 'KH', 'CM',
  'CA', 'CV', 'CF', 'TD', 'CL', 'CN', 'CO', 'KM', 'CG', 'CD', 'CR', 'CI', 'HR', 'CU', 'CY',
  'CZ', 'DK', 'DJ', 'DM', 'DO', 'EC', 'EG', 'SV', 'GQ', 'ER', 'EE', 'SZ', 'ET', 'FJ', 'FI',
  'FR', 'GA', 'GM', 'GE', 'DE', 'GH', 'GR', 'GD', 'GT', 'GN', 'GW', 'GY', 'HT', 'HN', 'HU',
  'IS', 'IN', 'ID', 'IR', 'IQ', 'IE', 'IL', 'IT', 'JM', 'JP', 'JO', 'KZ', 'KE', 'KI', 'KP',
  'KR', 'KW', 'KG', 'LA', 'LV', 'LB', 'LS', 'LR', 'LY', 'LI', 'LT', 'LU', 'MG', 'MW', 'MY',
  'MV', 'ML', 'MT', 'MH', 'MR', 'MU', 'MX', 'FM', 'MD', 'MC', 'MN', 'ME', 'MA', 'MZ', 'MM',
  'NA', 'NR', 'NP', 'NL', 'NZ', 'NI', 'NE', 'NG', 'MK', 'NO', 'OM', 'PK', 'PW', 'PA', 'PG',
  'PY', 'PE', 'PH', 'PL', 'PT', 'QA', 'RO', 'RU', 'RW', 'KN', 'LC', 'VC', 'WS', 'SM', 'ST',
  'SA', 'SN', 'RS', 'SC', 'SL', 'SG', 'SK', 'SI', 'SB', 'SO', 'ZA', 'SS', 'ES', 'LK', 'SD',
  'SR', 'SE', 'CH', 'SY', 'TW', 'TJ', 'TZ', 'TH', 'TL', 'TG', 'TO', 'TT', 'TN', 'TR', 'TM',
  'TV', 'UG', 'UA', 'AE', 'GB', 'US', 'UY', 'UZ', 'VU', 'VA', 'VE', 'VN', 'YE', 'ZM', 'ZW',
  'PS', 'XK', 'EH', 'GL', 'PR', 'NC', 'FK', 'GF', 'PF', 'TF', 'AQ', 'SJ'
];

// ISO 3166-1 alpha-3 codes mapping (for DataMaps compatibility)
const alpha2ToAlpha3 = {
  'AF': 'AFG', 'AL': 'ALB', 'DZ': 'DZA', 'AD': 'AND', 'AO': 'AGO', 'AG': 'ATG', 'AR': 'ARG',
  'AM': 'ARM', 'AU': 'AUS', 'AT': 'AUT', 'AZ': 'AZE', 'BS': 'BHS', 'BH': 'BHR', 'BD': 'BGD',
  'BB': 'BRB', 'BY': 'BLR', 'BE': 'BEL', 'BZ': 'BLZ', 'BJ': 'BEN', 'BT': 'BTN', 'BO': 'BOL',
  'BA': 'BIH', 'BW': 'BWA', 'BR': 'BRA', 'BN': 'BRN', 'BG': 'BGR', 'BF': 'BFA', 'BI': 'BDI',
  'KH': 'KHM', 'CM': 'CMR', 'CA': 'CAN', 'CV': 'CPV', 'CF': 'CAF', 'TD': 'TCD', 'CL': 'CHL',
  'CN': 'CHN', 'CO': 'COL', 'KM': 'COM', 'CG': 'COG', 'CD': 'COD', 'CR': 'CRI', 'CI': 'CIV',
  'HR': 'HRV', 'CU': 'CUB', 'CY': 'CYP', 'CZ': 'CZE', 'DK': 'DNK', 'DJ': 'DJI', 'DM': 'DMA',
  'DO': 'DOM', 'EC': 'ECU', 'EG': 'EGY', 'SV': 'SLV', 'GQ': 'GNQ', 'ER': 'ERI', 'EE': 'EST',
  'SZ': 'SWZ', 'ET': 'ETH', 'FJ': 'FJI', 'FI': 'FIN', 'FR': 'FRA', 'GA': 'GAB', 'GM': 'GMB',
  'GE': 'GEO', 'DE': 'DEU', 'GH': 'GHA', 'GR': 'GRC', 'GD': 'GRD', 'GT': 'GTM', 'GN': 'GIN',
  'GW': 'GNB', 'GY': 'GUY', 'HT': 'HTI', 'HN': 'HND', 'HU': 'HUN', 'IS': 'ISL', 'IN': 'IND',
  'ID': 'IDN', 'IR': 'IRN', 'IQ': 'IRQ', 'IE': 'IRL', 'IL': 'ISR', 'IT': 'ITA', 'JM': 'JAM',
  'JP': 'JPN', 'JO': 'JOR', 'KZ': 'KAZ', 'KE': 'KEN', 'KI': 'KIR', 'KP': 'PRK', 'KR': 'KOR',
  'KW': 'KWT', 'KG': 'KGZ', 'LA': 'LAO', 'LV': 'LVA', 'LB': 'LBN', 'LS': 'LSO', 'LR': 'LBR',
  'LY': 'LBY', 'LI': 'LIE', 'LT': 'LTU', 'LU': 'LUX', 'MG': 'MDG', 'MW': 'MWI', 'MY': 'MYS',
  'MV': 'MDV', 'ML': 'MLI', 'MT': 'MLT', 'MH': 'MHL', 'MR': 'MRT', 'MU': 'MUS', 'MX': 'MEX',
  'FM': 'FSM', 'MD': 'MDA', 'MC': 'MCO', 'MN': 'MNG', 'ME': 'MNE', 'MA': 'MAR', 'MZ': 'MOZ',
  'MM': 'MMR', 'NA': 'NAM', 'NR': 'NRU', 'NP': 'NPL', 'NL': 'NLD', 'NZ': 'NZL', 'NI': 'NIC',
  'NE': 'NER', 'NG': 'NGA', 'MK': 'MKD', 'NO': 'NOR', 'OM': 'OMN', 'PK': 'PAK', 'PW': 'PLW',
  'PA': 'PAN', 'PG': 'PNG', 'PY': 'PRY', 'PE': 'PER', 'PH': 'PHL', 'PL': 'POL', 'PT': 'PRT',
  'QA': 'QAT', 'RO': 'ROU', 'RU': 'RUS', 'RW': 'RWA', 'KN': 'KNA', 'LC': 'LCA', 'VC': 'VCT',
  'WS': 'WSM', 'SM': 'SMR', 'ST': 'STP', 'SA': 'SAU', 'SN': 'SEN', 'RS': 'SRB', 'SC': 'SYC',
  'SL': 'SLE', 'SG': 'SGP', 'SK': 'SVK', 'SI': 'SVN', 'SB': 'SLB', 'SO': 'SOM', 'ZA': 'ZAF',
  'SS': 'SSD', 'ES': 'ESP', 'LK': 'LKA', 'SD': 'SDN', 'SR': 'SUR', 'SE': 'SWE', 'CH': 'CHE',
  'SY': 'SYR', 'TW': 'TWN', 'TJ': 'TJK', 'TZ': 'TZA', 'TH': 'THA', 'TL': 'TLS', 'TG': 'TGO',
  'TO': 'TON', 'TT': 'TTO', 'TN': 'TUN', 'TR': 'TUR', 'TM': 'TKM', 'TV': 'TUV', 'UG': 'UGA',
  'UA': 'UKR', 'AE': 'ARE', 'GB': 'GBR', 'US': 'USA', 'UY': 'URY', 'UZ': 'UZB', 'VU': 'VUT',
  'VA': 'VAT', 'VE': 'VEN', 'VN': 'VNM', 'YE': 'YEM', 'ZM': 'ZMB', 'ZW': 'ZWE', 'PS': 'PSE',
  'XK': 'XKX', 'EH': 'ESH', 'GL': 'GRL', 'PR': 'PRI', 'NC': 'NCL', 'FK': 'FLK', 'GF': 'GUF',
  'PF': 'PYF', 'TF': 'ATF', 'AQ': 'ATA', 'SJ': 'SJM'
};

/**
 * Generate a color using HSL for better distribution
 * @param {number} index - Index in the color sequence
 * @param {number} total - Total number of colors needed
 * @returns {string} HSL color string
 */
function generateHSLColor(index, total) {
  // Use golden ratio for better hue distribution
  const goldenRatio = 0.618033988749895;
  const hue = ((index * goldenRatio) % 1) * 360;
  
  // Vary saturation and lightness for more distinction
  const saturation = 55 + (index % 3) * 15; // 55-85%
  const lightness = 45 + (index % 4) * 10; // 45-75%
  
  return `hsl(${Math.round(hue)}, ${saturation}%, ${lightness}%)`;
}

/**
 * Convert HSL to Hex color
 * @param {number} h - Hue (0-360)
 * @param {number} s - Saturation (0-100)
 * @param {number} l - Lightness (0-100)
 * @returns {string} Hex color string
 */
function hslToHex(h, s, l) {
  s /= 100;
  l /= 100;
  
  const c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = l - c / 2;
  
  let r = 0, g = 0, b = 0;
  
  if (0 <= h && h < 60) { r = c; g = x; b = 0; }
  else if (60 <= h && h < 120) { r = x; g = c; b = 0; }
  else if (120 <= h && h < 180) { r = 0; g = c; b = x; }
  else if (180 <= h && h < 240) { r = 0; g = x; b = c; }
  else if (240 <= h && h < 300) { r = x; g = 0; b = c; }
  else if (300 <= h && h < 360) { r = c; g = 0; b = x; }
  
  r = Math.round((r + m) * 255);
  g = Math.round((g + m) * 255);
  b = Math.round((b + m) * 255);
  
  return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`;
}

/**
 * Generate hex color for a given index
 * @param {number} index - Index in the color sequence
 * @param {number} total - Total number of colors needed
 * @returns {string} Hex color string
 */
function generateHexColor(index, total) {
  const goldenRatio = 0.618033988749895;
  const hue = ((index * goldenRatio) % 1) * 360;
  const saturation = 55 + (index % 3) * 15;
  const lightness = 45 + (index % 4) * 10;
  
  return hslToHex(hue, saturation, lightness);
}

/**
 * Generate a color map for all countries (alpha-2 codes)
 * @returns {Object} Map of country code to hex color
 */
export function generateCountryColorMap() {
  const colorMap = {};
  const total = countryCodes.length;
  
  countryCodes.forEach((code, index) => {
    colorMap[code] = generateHexColor(index, total);
  });
  
  return colorMap;
}

/**
 * Generate a color map for all countries (alpha-3 codes for DataMaps)
 * @returns {Object} Map of alpha-3 country code to hex color
 */
export function generateCountryColorMapAlpha3() {
  const colorMap = {};
  const total = countryCodes.length;
  
  countryCodes.forEach((code, index) => {
    const alpha3 = alpha2ToAlpha3[code];
    if (alpha3) {
      colorMap[alpha3] = generateHexColor(index, total);
    }
  });
  
  return colorMap;
}

/**
 * Get color for a specific country
 * @param {string} countryCode - ISO alpha-2 or alpha-3 country code
 * @returns {string} Hex color string
 */
export function getCountryColor(countryCode) {
  const code = countryCode.toUpperCase();
  const index = countryCodes.indexOf(code);
  
  if (index !== -1) {
    return generateHexColor(index, countryCodes.length);
  }
  
  // Check if it's an alpha-3 code
  const alpha2 = Object.keys(alpha2ToAlpha3).find(k => alpha2ToAlpha3[k] === code);
  if (alpha2) {
    const idx = countryCodes.indexOf(alpha2);
    if (idx !== -1) {
      return generateHexColor(idx, countryCodes.length);
    }
  }
  
  // Default color for unknown countries
  return '#cccccc';
}

/**
 * Get all country codes (alpha-2)
 * @returns {string[]} Array of ISO alpha-2 country codes
 */
export function getCountryCodes() {
  return [...countryCodes];
}

/**
 * Convert alpha-2 to alpha-3 code
 * @param {string} alpha2 - ISO alpha-2 country code
 * @returns {string|null} ISO alpha-3 country code or null
 */
export function toAlpha3(alpha2) {
  return alpha2ToAlpha3[alpha2.toUpperCase()] || null;
}

/**
 * Get the alpha-2 to alpha-3 mapping
 * @returns {Object} Mapping object
 */
export function getAlpha2ToAlpha3Map() {
  return { ...alpha2ToAlpha3 };
}

/**
 * Generate colors for a given array of country codes
 * @param {string[]} codes - Array of country codes (alpha-2 or alpha-3)
 * @returns {Object} Map of country code to hex color
 */
export function generateCountryColors(codes) {
  const colorMap = {};
  const total = codes.length;
  
  codes.forEach((code, index) => {
    if (code) {
      colorMap[code] = generateHexColor(index, total);
    }
  });
  
  return colorMap;
}

export default {
  generateCountryColorMap,
  generateCountryColorMapAlpha3,
  generateCountryColors,
  getCountryColor,
  getCountryCodes,
  toAlpha3,
  getAlpha2ToAlpha3Map
};

