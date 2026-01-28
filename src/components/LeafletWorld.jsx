import { useEffect, useMemo, useRef, useState } from 'react';
import { MapContainer, TileLayer, GeoJSON, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { generateCountryColors } from '../utils/colorGenerator';

// Use a simplified GeoJSON that's optimized for web mapping
// This version has antimeridian-crossing countries properly handled
const GEO_JSON_URL = 'https://d2ad6b4ur7yvpq.cloudfront.net/naturalearth-3.3.0/ne_50m_admin_0_countries.geojson';

// Max bounds to constrain the map view and prevent wrapping issues
const MAX_BOUNDS = L.latLngBounds(
  L.latLng(-90, -90),
  L.latLng(90, 90)
);

/**
 * Get ISO A2 code from Natural Earth feature properties
 * Handle both uppercase (ISO_A2) and lowercase (iso_a2) property names
 */
function getCountryCode(properties) {
  if (!properties) return null;
  
  // Try uppercase properties first (some Natural Earth files use this)
  let code = properties.ISO_A2 || properties.iso_a2;
  
  // Handle special cases where ISO_A2 is -99 or missing
  if (!code || code === '-99' || code === -99) {
    // Try alternative properties (both cases)
    code = properties.ISO_A2_EH || properties.iso_a2_eh ||
           properties.WB_A2 || properties.wb_a2 ||
           (properties.ADM0_A3 || properties.adm0_a3)?.substring(0, 2);
  }
  
  // Handle Kosovo special case
  const name = properties.NAME || properties.name || properties.ADMIN || properties.admin;
  if (name === 'Kosovo') {
    code = 'XK';
  }
  
  return code;
}

/**
 * Component to handle map view changes when a country is selected
 */
function MapController({ selectedCountry, geoJsonData }) {
  const map = useMap();

  useEffect(() => {
    if (selectedCountry && geoJsonData) {
      // Find the country feature by ISO code
      const feat = geoJsonData.features.find((f) => {
        const code = getCountryCode(f.properties);
        return code === selectedCountry.code;
      });
      
      if (feat && feat.geometry) {
        try {
          const geoJsonLayer = L.geoJSON(feat);
          const bounds = geoJsonLayer.getBounds();
          if (bounds.isValid()) {
            map.fitBounds(bounds, { padding: [50, 50], maxZoom: 5 });
          }
        } catch (error) {
          console.log('Could not zoom to country:', error);
        }
      }
    }
  }, [selectedCountry, geoJsonData, map]);

  return null;
}

/**
 * LeafletWorld Component
 * World map using react-leaflet with country coloring and selection
 */
function LeafletWorld({ selectedCountry, onCountrySelect }) {
  const [geoJsonData, setGeoJsonData] = useState(null);
  const [tooltipContent, setTooltipContent] = useState('');
  const [loading, setLoading] = useState(true);
  const geoJsonRef = useRef(null);

  // Generate country colors
  const countryColors = useMemo(() => {
    if (!geoJsonData) return {};
    const codes = geoJsonData.features
      .map((f) => getCountryCode(f.properties))
      .filter(Boolean);
    return generateCountryColors(codes);
  }, [geoJsonData]);

  // Fetch GeoJSON data directly (Natural Earth format handles antimeridian properly)
  useEffect(() => {
    fetch(GEO_JSON_URL)
      .then((response) => response.json())
      .then((geoJson) => {
        setGeoJsonData(geoJson);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error loading map data:', error);
        setLoading(false);
      });
  }, []);

  // Get ISO code from feature using the helper function
  const getIsoCode = (feature) => {
    return getCountryCode(feature.properties);
  };

  // Style function for each country
  const getCountryStyle = (feature) => {
    const countryCode = getIsoCode(feature);
    // Only consider selected if both codes exist and match
    const isSelected = countryCode && selectedCountry?.code && selectedCountry.code === countryCode;

    return {
      fillColor: isSelected ? '#FFD700' : countryColors[countryCode] || '#888888',
      weight: isSelected ? 2 : 0.5,
      opacity: 1,
      color: isSelected ? '#FFD700' : '#ffffff',
      fillOpacity: isSelected ? 0.9 : 0.7,
    };
  };

  // Event handlers for each country feature
  const onEachCountry = (feature, layer) => {
    const countryCode = getIsoCode(feature);
    // Natural Earth uses various property names (uppercase or lowercase)
    const props = feature.properties || {};
    const countryName = props.NAME || props.name || props.ADMIN || props.admin || props.SOVEREIGNT || props.sovereignt || countryCode;

    layer.on({
      mouseover: (e) => {
        const layer = e.target;
        layer.setStyle({
          weight: 2,
          color: '#fff',
          fillOpacity: 0.9,
        });
        setTooltipContent(countryName);
      },
      mouseout: (e) => {
        if (geoJsonRef.current) {
          geoJsonRef.current.resetStyle(e.target);
        }
        setTooltipContent('');
      },
      click: () => {
        if (countryCode) {
          onCountrySelect({ code: countryCode, name: countryName });
        }
      },
    });
  };

  if (loading) {
    return (
      <div className="map-container">
        <div className="map-header">
          <h2>react-leaflet</h2>
          <p className="map-description">Loading map data...</p>
        </div>
        <div className="map-wrapper" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div className="loading-spinner">
            <div className="spinner-ring"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="map-container">
      <div className="map-header">
        <h2>react-leaflet</h2>
        <p className="map-description">
          The most popular React wrapper for Leaflet. Lightweight, extensible, with a huge plugin ecosystem.
          Perfect for interactive maps with markers and custom overlays.
        </p>
        <span className="map-link">
          <a href="https://react-leaflet.js.org/" target="_blank" rel="noopener noreferrer">
            📚 react-leaflet.js.org
          </a>
        </span>
      </div>
      <div className="map-wrapper leaflet-wrapper" style={{ minHeight: '500px' }}>
        <MapContainer
          center={[20, 0]}
          zoom={2}
          minZoom={2}
          maxZoom={4}
          style={{ width: '100%', height: '500px', background: '#1a1a2e' }}
          worldCopyJump={false}
          maxBounds={MAX_BOUNDS}
          maxBoundsViscosity={1.0}
        >
          {/* Dark tile layer for aesthetic */}
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/dark_nolabels/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />
          
          {geoJsonData && (
            <GeoJSON
              ref={geoJsonRef}
              key={selectedCountry?.code || 'default'}
              data={geoJsonData}
              style={getCountryStyle}
              onEachFeature={onEachCountry}
            />
          )}
          
          <MapController selectedCountry={selectedCountry} geoJsonData={geoJsonData} />
        </MapContainer>
        
        {/* Custom tooltip */}
        {tooltipContent && (
          <div className="leaflet-custom-tooltip">
            {tooltipContent}
          </div>
        )}
      </div>
    </div>
  );
}

export default LeafletWorld;

