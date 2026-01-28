import { useMemo, useEffect, useRef, useCallback } from 'react';
import { MapProvider, World, useMap } from '@yanikemmenegger/react-world-map';
import { generateCountryColorMap } from '../utils/colorGenerator';

/**
 * Inner map component that uses the map context
 */
function MapContent({ selectedCountry, onCountryClick }) {
  const { setFillColors, countries } = useMap();
  const countryColors = useMemo(() => generateCountryColorMap(), []);
  const prevSelectedRef = useRef(null);

  // Handle selection changes from sidebar
  useEffect(() => {
    if (selectedCountry) {
      // Highlight selected country
      setFillColors(selectedCountry.code, '#ffd700');
      
      // Reset previous selection
      if (prevSelectedRef.current && prevSelectedRef.current !== selectedCountry.code) {
        const prevColor = countryColors[prevSelectedRef.current] || '#3d3d5c';
        setFillColors(prevSelectedRef.current, prevColor);
      }
      
      prevSelectedRef.current = selectedCountry.code;
    } else if (prevSelectedRef.current) {
      // Reset to original color when deselected
      const prevColor = countryColors[prevSelectedRef.current] || '#3d3d5c';
      setFillColors(prevSelectedRef.current, prevColor);
      prevSelectedRef.current = null;
    }
  }, [selectedCountry, setFillColors, countryColors]);

  return <World />;
}

/**
 * YanikWorldMap Component
 * Uses @yanikemmenegger/react-world-map library
 * Features: Built-in tooltips, zoom/pan, per-country styling
 */
function YanikWorldMap({ selectedCountry, onCountrySelect }) {
  // Generate unique colors for each country
  const initialFillColors = useMemo(() => {
    const colors = generateCountryColorMap();
    // If there's a selected country, highlight it
    if (selectedCountry) {
      colors[selectedCountry.code] = '#ffd700';
    }
    return colors;
  }, [selectedCountry]);

  // Custom tooltip render function
  const renderTooltipContent = useCallback((country) => {
    if (!country) return null;
    const isSelected = selectedCountry?.code === country.alpha2Code;
    return (
      <div style={{
        background: isSelected ? '#ffd700' : '#1a1a2e',
        color: isSelected ? '#1a1a2e' : '#f0f0f5',
        padding: '10px 14px',
        borderRadius: '8px',
        border: `1px solid ${isSelected ? '#1a1a2e' : '#ffd700'}`,
        fontSize: '14px',
        fontWeight: '500',
        boxShadow: '0 4px 12px rgba(0,0,0,0.4)',
        minWidth: '120px',
        textAlign: 'center',
      }}>
        <div style={{ fontWeight: '600', marginBottom: '4px' }}>
          {country.commonName || country.officialName}
        </div>
        {country.capital && (
          <div style={{ fontSize: '12px', color: isSelected ? '#333' : '#a0a0b0' }}>
            Capital: {country.capital}
          </div>
        )}
        {isSelected && (
          <div style={{ fontSize: '11px', marginTop: '4px', fontStyle: 'italic' }}>
            ✓ Selected
          </div>
        )}
      </div>
    );
  }, [selectedCountry]);

  // Handle click on country
  const handleCountryClick = useCallback((country) => {
    if (onCountrySelect) {
      onCountrySelect({
        code: country.alpha2Code,
        name: country.commonName || country.officialName,
      });
    }
  }, [onCountrySelect]);

  return (
    <div className="map-container yanik-map">
      <div className="map-header">
        <h2>@yanikemmenegger/react-world-map</h2>
        <p className="map-description">
          A feature-rich React component with built-in tooltips, zoom/pan functionality, 
          and comprehensive country data. This is a 3D globe visualization using Three.js.
          {selectedCountry && (
            <span className="selected-indicator"> • Selected: <strong>{selectedCountry.name}</strong></span>
          )}
        </p>
      </div>
      <div className="map-wrapper" style={{ minHeight: '500px' }}>
        <MapProvider
          tooltipConfig={{
            enabled: true,
            renderContent: renderTooltipContent,
          }}
          defaultFillColor="#3d3d5c"
          initialFillColors={initialFillColors}
          defaultOnClickHandler={handleCountryClick}
        >
          <MapContent selectedCountry={selectedCountry} onCountryClick={handleCountryClick} />
        </MapProvider>
      </div>
      <div className="map-footer">
        <span className="library-badge">
          <a href="https://www.npmjs.com/package/@yanikemmenegger/react-world-map" 
             target="_blank" 
             rel="noopener noreferrer">
            npm: @yanikemmenegger/react-world-map
          </a>
        </span>
      </div>
    </div>
  );
}

export default YanikWorldMap;
