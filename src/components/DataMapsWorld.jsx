import { useState, useMemo, memo, useEffect, useRef } from 'react';
import {
  ComposableMap,
  Geographies,
  Geography,
  ZoomableGroup,
} from 'react-simple-maps';
import { generateCountryColorMap } from '../utils/colorGenerator';

// World map topology JSON URL (Natural Earth 110m)
const geoUrl = 'https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json';

// Mapping from country names to ISO alpha-2 codes
const countryNameToCode = {
  'Afghanistan': 'AF', 'Albania': 'AL', 'Algeria': 'DZ', 'Andorra': 'AD', 'Angola': 'AO',
  'Argentina': 'AR', 'Armenia': 'AM', 'Australia': 'AU', 'Austria': 'AT', 'Azerbaijan': 'AZ',
  'Bahamas': 'BS', 'Bahrain': 'BH', 'Bangladesh': 'BD', 'Belarus': 'BY', 'Belgium': 'BE',
  'Belize': 'BZ', 'Benin': 'BJ', 'Bhutan': 'BT', 'Bolivia': 'BO', 'Bosnia and Herz.': 'BA',
  'Botswana': 'BW', 'Brazil': 'BR', 'Brunei': 'BN', 'Bulgaria': 'BG', 'Burkina Faso': 'BF',
  'Burundi': 'BI', 'Cambodia': 'KH', 'Cameroon': 'CM', 'Canada': 'CA', 'Central African Rep.': 'CF',
  'Chad': 'TD', 'Chile': 'CL', 'China': 'CN', 'Colombia': 'CO', 'Congo': 'CG', 'Costa Rica': 'CR',
  'Croatia': 'HR', 'Cuba': 'CU', 'Cyprus': 'CY', 'Czechia': 'CZ', 'Côte d\'Ivoire': 'CI',
  'Dem. Rep. Congo': 'CD', 'Denmark': 'DK', 'Djibouti': 'DJ', 'Dominican Rep.': 'DO', 'Ecuador': 'EC',
  'Egypt': 'EG', 'El Salvador': 'SV', 'Eq. Guinea': 'GQ', 'Eritrea': 'ER', 'Estonia': 'EE',
  'eSwatini': 'SZ', 'Ethiopia': 'ET', 'Fiji': 'FJ', 'Finland': 'FI', 'France': 'FR', 'Gabon': 'GA',
  'Gambia': 'GM', 'Georgia': 'GE', 'Germany': 'DE', 'Ghana': 'GH', 'Greece': 'GR', 'Greenland': 'GL',
  'Guatemala': 'GT', 'Guinea': 'GN', 'Guinea-Bissau': 'GW', 'Guyana': 'GY', 'Haiti': 'HT',
  'Honduras': 'HN', 'Hungary': 'HU', 'Iceland': 'IS', 'India': 'IN', 'Indonesia': 'ID', 'Iran': 'IR',
  'Iraq': 'IQ', 'Ireland': 'IE', 'Israel': 'IL', 'Italy': 'IT', 'Jamaica': 'JM', 'Japan': 'JP',
  'Jordan': 'JO', 'Kazakhstan': 'KZ', 'Kenya': 'KE', 'Kosovo': 'XK', 'Kuwait': 'KW', 'Kyrgyzstan': 'KG',
  'Laos': 'LA', 'Latvia': 'LV', 'Lebanon': 'LB', 'Lesotho': 'LS', 'Liberia': 'LR', 'Libya': 'LY',
  'Lithuania': 'LT', 'Luxembourg': 'LU', 'Madagascar': 'MG', 'Malawi': 'MW', 'Malaysia': 'MY',
  'Mali': 'ML', 'Mauritania': 'MR', 'Mexico': 'MX', 'Moldova': 'MD', 'Mongolia': 'MN',
  'Montenegro': 'ME', 'Morocco': 'MA', 'Mozambique': 'MZ', 'Myanmar': 'MM', 'Namibia': 'NA',
  'Nepal': 'NP', 'Netherlands': 'NL', 'New Caledonia': 'NC', 'New Zealand': 'NZ', 'Nicaragua': 'NI',
  'Niger': 'NE', 'Nigeria': 'NG', 'North Korea': 'KP', 'North Macedonia': 'MK', 'Norway': 'NO',
  'Oman': 'OM', 'Pakistan': 'PK', 'Palestine': 'PS', 'Panama': 'PA', 'Papua New Guinea': 'PG',
  'Paraguay': 'PY', 'Peru': 'PE', 'Philippines': 'PH', 'Poland': 'PL', 'Portugal': 'PT', 'Qatar': 'QA',
  'Romania': 'RO', 'Russia': 'RU', 'Rwanda': 'RW', 'S. Sudan': 'SS', 'Saudi Arabia': 'SA',
  'Senegal': 'SN', 'Serbia': 'RS', 'Sierra Leone': 'SL', 'Slovakia': 'SK', 'Slovenia': 'SI',
  'Solomon Is.': 'SB', 'Somalia': 'SO', 'South Africa': 'ZA', 'South Korea': 'KR', 'Spain': 'ES',
  'Sri Lanka': 'LK', 'Sudan': 'SD', 'Suriname': 'SR', 'Sweden': 'SE', 'Switzerland': 'CH',
  'Syria': 'SY', 'Taiwan': 'TW', 'Tajikistan': 'TJ', 'Tanzania': 'TZ', 'Thailand': 'TH', 'Togo': 'TG',
  'Trinidad and Tobago': 'TT', 'Tunisia': 'TN', 'Turkey': 'TR', 'Turkmenistan': 'TM', 'Uganda': 'UG',
  'Ukraine': 'UA', 'United Arab Emirates': 'AE', 'United Kingdom': 'GB', 'United States of America': 'US',
  'Uruguay': 'UY', 'Uzbekistan': 'UZ', 'Vanuatu': 'VU', 'Venezuela': 'VE', 'Vietnam': 'VN',
  'W. Sahara': 'EH', 'Yemen': 'YE', 'Zambia': 'ZM', 'Zimbabwe': 'ZW', 'Falkland Is.': 'FK',
  'Fr. S. Antarctic Lands': 'TF', 'Puerto Rico': 'PR', 'Antarctica': 'AQ',
};

// Reverse mapping from code to name
const codeToCountryName = Object.fromEntries(
  Object.entries(countryNameToCode).map(([name, code]) => [code, name])
);

/**
 * DataMapsWorld Component
 * Uses react-simple-maps library (D3.js-based)
 * Features: SVG maps, customizable projections, hover interactions
 */
function DataMapsWorld({ selectedCountry, onCountrySelect }) {
  const [tooltipContent, setTooltipContent] = useState('');
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 });
  const [position, setPosition] = useState({ coordinates: [0, 30], zoom: 1 });

  // Generate unique colors for each country
  const countryColors = useMemo(() => {
    return generateCountryColorMap();
  }, []);

  // Get ISO code from geo properties
  const getCountryCode = (geo) => {
    const name = geo.properties?.name || '';
    return countryNameToCode[name] || null;
  };

  // Get color for a country
  const getCountryColor = (geo) => {
    const code = getCountryCode(geo);
    
    // Highlight selected country
    if (selectedCountry && code === selectedCountry.code) {
      return '#ffd700';
    }
    
    if (code && countryColors[code]) {
      return countryColors[code];
    }
    
    // Fallback: generate color from name hash
    const name = geo.properties?.name || '';
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = Math.abs(hash) % 360;
    return `hsl(${hue}, 60%, 55%)`;
  };

  const handleMouseEnter = (geo, evt) => {
    const name = geo.properties?.name || 'Unknown';
    const code = getCountryCode(geo);
    const isSelected = selectedCountry && code === selectedCountry.code;
    setTooltipContent(isSelected ? `${name} ✓` : name);
    setTooltipPosition({ x: evt.clientX, y: evt.clientY });
  };

  const handleMouseLeave = () => {
    setTooltipContent('');
  };

  const handleMouseMove = (evt) => {
    if (tooltipContent) {
      setTooltipPosition({ x: evt.clientX, y: evt.clientY });
    }
  };

  const handleCountryClick = (geo) => {
    const name = geo.properties?.name || '';
    const code = getCountryCode(geo);
    if (code && onCountrySelect) {
      onCountrySelect({ code, name });
    }
  };

  // Zoom to selected country
  useEffect(() => {
    if (selectedCountry) {
      // Simple zoom effect - center on general region based on country
      // In a production app, you'd use centroid calculations
      const countryPositions = {
        'US': [-100, 40], 'CA': [-100, 60], 'MX': [-100, 23],
        'BR': [-55, -10], 'AR': [-65, -35],
        'GB': [-2, 54], 'FR': [2, 47], 'DE': [10, 51], 'IT': [12, 42],
        'RU': [100, 60], 'CN': [105, 35], 'IN': [78, 22], 'JP': [138, 36],
        'AU': [135, -25], 'ZA': [25, -29], 'EG': [30, 27], 'NG': [8, 10],
      };
      
      const pos = countryPositions[selectedCountry.code];
      if (pos) {
        setPosition({ coordinates: pos, zoom: 2 });
      }
    }
  }, [selectedCountry]);

  return (
    <div className="map-container datamaps-container">
      <div className="map-header">
        <h2>react-simple-maps (D3-based)</h2>
        <p className="map-description">
          A modern D3.js-based library for React with SVG map visualizations. 
          Supports customizable projections, zoom/pan, and interactive hover effects.
          {selectedCountry && (
            <span className="selected-indicator"> • Selected: <strong>{selectedCountry.name}</strong></span>
          )}
        </p>
      </div>
      <div 
        className="map-wrapper" 
        style={{ position: 'relative', minHeight: '500px' }}
        onMouseMove={handleMouseMove}
      >
        <ComposableMap
          projection="geoMercator"
          projectionConfig={{
            scale: 140,
            center: [0, 30],
          }}
          style={{ width: '100%', height: '100%' }}
        >
          <ZoomableGroup
            center={position.coordinates}
            zoom={position.zoom}
            onMoveEnd={setPosition}
          >
            <Geographies geography={geoUrl}>
              {({ geographies }) =>
                geographies.map((geo) => {
                  const code = getCountryCode(geo);
                  const isSelected = selectedCountry && code === selectedCountry.code;
                  return (
                    <Geography
                      key={geo.rsmKey}
                      geography={geo}
                      fill={getCountryColor(geo)}
                      stroke={isSelected ? '#ffffff' : '#1a1a2e'}
                      strokeWidth={isSelected ? 2 : 0.5}
                      style={{
                        default: {
                          outline: 'none',
                        },
                        hover: {
                          fill: '#ffd700',
                          stroke: '#ffffff',
                          strokeWidth: 1.5,
                          outline: 'none',
                          cursor: 'pointer',
                        },
                        pressed: {
                          fill: '#ffb700',
                          outline: 'none',
                        },
                      }}
                      onMouseEnter={(evt) => handleMouseEnter(geo, evt)}
                      onMouseLeave={handleMouseLeave}
                      onClick={() => handleCountryClick(geo)}
                    />
                  );
                })
              }
            </Geographies>
          </ZoomableGroup>
        </ComposableMap>

        {/* Custom Tooltip */}
        {tooltipContent && (
          <div
            style={{
              position: 'fixed',
              top: tooltipPosition.y - 40,
              left: tooltipPosition.x + 10,
              background: tooltipContent.includes('✓') ? '#ffd700' : '#1a1a2e',
              color: tooltipContent.includes('✓') ? '#1a1a2e' : '#f0f0f5',
              padding: '8px 12px',
              borderRadius: '6px',
              border: `1px solid ${tooltipContent.includes('✓') ? '#1a1a2e' : '#ffd700'}`,
              fontSize: '14px',
              fontWeight: '500',
              boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
              pointerEvents: 'none',
              zIndex: 1000,
              whiteSpace: 'nowrap',
            }}
          >
            {tooltipContent}
          </div>
        )}
      </div>
      <div className="map-footer">
        <span className="library-badge">
          <a href="https://www.react-simple-maps.io/" 
             target="_blank" 
             rel="noopener noreferrer">
            react-simple-maps.io
          </a>
        </span>
      </div>
    </div>
  );
}

export default memo(DataMapsWorld);
