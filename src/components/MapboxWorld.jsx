import { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import Map, { Source, Layer, NavigationControl, Popup } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import { generateCountryColors } from '../utils/colorGenerator';

// Free MapTiler style (no API key required for development)
// For production, you can use MapTiler, Mapbox, or self-hosted tiles
const MAP_STYLE = 'https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json';

// GeoJSON URL for world countries
const GEO_JSON_URL = 'https://raw.githubusercontent.com/datasets/geo-countries/master/data/countries.geojson';

/**
 * MapboxWorld Component
 * World map using react-map-gl (Mapbox GL JS) with country coloring and selection
 * Uses free CARTO basemap - no API key required
 */
function MapboxWorld({ selectedCountry, onCountrySelect }) {
  const mapRef = useRef(null);
  const [geoJsonData, setGeoJsonData] = useState(null);
  const [hoverInfo, setHoverInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [viewState, setViewState] = useState({
    longitude: 0,
    latitude: 20,
    zoom: 1.5,
  });

  // Generate country colors
  const countryColors = useMemo(() => {
    if (!geoJsonData) return {};
    const codes = geoJsonData.features.map((f) => f.properties.ISO_A2).filter(Boolean);
    return generateCountryColors(codes);
  }, [geoJsonData]);

  // Create fill color expression for Mapbox
  const fillColorExpression = useMemo(() => {
    if (!geoJsonData || Object.keys(countryColors).length === 0) {
      return '#888888';
    }

    // Build a match expression for country colors
    const matchExpression = ['match', ['get', 'ISO_A2']];
    
    Object.entries(countryColors).forEach(([code, color]) => {
      if (code && color) {
        matchExpression.push(code, color);
      }
    });
    
    // Default color for unmatched countries
    matchExpression.push('#888888');
    
    return matchExpression;
  }, [countryColors, geoJsonData]);

  // Fetch GeoJSON data
  useEffect(() => {
    fetch(GEO_JSON_URL)
      .then((response) => response.json())
      .then((data) => {
        setGeoJsonData(data);
        setLoading(false);
      })
      .catch((error) => {
        console.error('Error loading GeoJSON:', error);
        setLoading(false);
      });
  }, []);

  // Zoom to selected country
  useEffect(() => {
    if (selectedCountry && geoJsonData && mapRef.current) {
      const feature = geoJsonData.features.find(
        (f) => f.properties.ISO_A2 === selectedCountry.code
      );

      if (feature && feature.geometry) {
        try {
          // Calculate bounding box
          const coordinates = feature.geometry.type === 'Polygon' 
            ? feature.geometry.coordinates[0]
            : feature.geometry.coordinates.flat(2);
          
          if (coordinates.length > 0) {
            let minLng = Infinity, maxLng = -Infinity;
            let minLat = Infinity, maxLat = -Infinity;
            
            const flatCoords = feature.geometry.type === 'Polygon'
              ? feature.geometry.coordinates[0]
              : feature.geometry.coordinates.flat(1).flat(1);
            
            flatCoords.forEach((coord) => {
              if (Array.isArray(coord) && coord.length >= 2) {
                minLng = Math.min(minLng, coord[0]);
                maxLng = Math.max(maxLng, coord[0]);
                minLat = Math.min(minLat, coord[1]);
                maxLat = Math.max(maxLat, coord[1]);
              }
            });

            if (isFinite(minLng) && isFinite(maxLng) && isFinite(minLat) && isFinite(maxLat)) {
              mapRef.current.fitBounds(
                [[minLng, minLat], [maxLng, maxLat]],
                { padding: 50, maxZoom: 5, duration: 1000 }
              );
            }
          }
        } catch (error) {
          console.log('Could not zoom to country:', error);
        }
      }
    }
  }, [selectedCountry, geoJsonData]);

  // Handle map hover
  const onHover = useCallback((event) => {
    const { features, lngLat } = event;
    const hoveredFeature = features && features[0];

    if (hoveredFeature) {
      setHoverInfo({
        longitude: lngLat.lng,
        latitude: lngLat.lat,
        name: hoveredFeature.properties.ADMIN || hoveredFeature.properties.name,
        code: hoveredFeature.properties.ISO_A2,
      });
    } else {
      setHoverInfo(null);
    }
  }, []);

  // Handle map click
  const onClick = useCallback((event) => {
    const { features } = event;
    const clickedFeature = features && features[0];

    if (clickedFeature) {
      const countryCode = clickedFeature.properties.ISO_A2;
      const countryName = clickedFeature.properties.ADMIN || clickedFeature.properties.name;
      
      if (countryCode) {
        onCountrySelect({ code: countryCode, name: countryName });
      }
    }
  }, [onCountrySelect]);

  // Layer styles
  const countryFillLayer = {
    id: 'country-fill',
    type: 'fill',
    paint: {
      'fill-color': fillColorExpression,
      'fill-opacity': [
        'case',
        ['==', ['get', 'ISO_A2'], selectedCountry?.code || ''],
        0.9,
        0.7
      ],
    },
  };

  const countryLineLayer = {
    id: 'country-line',
    type: 'line',
    paint: {
      'line-color': [
        'case',
        ['==', ['get', 'ISO_A2'], selectedCountry?.code || ''],
        '#FFD700',
        '#ffffff'
      ],
      'line-width': [
        'case',
        ['==', ['get', 'ISO_A2'], selectedCountry?.code || ''],
        2,
        0.5
      ],
    },
  };

  const selectedCountryFillLayer = {
    id: 'selected-country-fill',
    type: 'fill',
    filter: ['==', ['get', 'ISO_A2'], selectedCountry?.code || ''],
    paint: {
      'fill-color': '#FFD700',
      'fill-opacity': 0.9,
    },
  };

  if (loading) {
    return (
      <div className="map-container">
        <div className="map-header">
          <h2>react-map-gl</h2>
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
        <h2>react-map-gl</h2>
        <p className="map-description">
          Uber's React wrapper for Mapbox GL JS. WebGL-powered vector maps with smooth 60fps performance.
          Great for large datasets and 3D visualizations. Using free CARTO basemap.
        </p>
        <span className="map-link">
          <a href="https://visgl.github.io/react-map-gl/" target="_blank" rel="noopener noreferrer">
            📚 visgl.github.io/react-map-gl
          </a>
        </span>
      </div>
      <div className="map-wrapper mapbox-wrapper" style={{ minHeight: '500px' }}>
        <Map
          ref={mapRef}
          {...viewState}
          onMove={(evt) => setViewState(evt.viewState)}
          mapStyle={MAP_STYLE}
          style={{ width: '100%', height: '500px' }}
          interactiveLayerIds={['country-fill']}
          onMouseMove={onHover}
          onMouseLeave={() => setHoverInfo(null)}
          onClick={onClick}
          cursor={hoverInfo ? 'pointer' : 'grab'}
        >
          <NavigationControl position="top-right" />
          
          {geoJsonData && (
            <Source id="countries" type="geojson" data={geoJsonData}>
              <Layer {...countryFillLayer} />
              <Layer {...countryLineLayer} />
              {selectedCountry && <Layer {...selectedCountryFillLayer} />}
            </Source>
          )}

          {hoverInfo && (
            <Popup
              longitude={hoverInfo.longitude}
              latitude={hoverInfo.latitude}
              closeButton={false}
              closeOnClick={false}
              anchor="bottom"
              offset={10}
            >
              <div style={{ 
                padding: '4px 8px', 
                fontWeight: '500',
                color: '#1a1a2e'
              }}>
                {hoverInfo.name}
              </div>
            </Popup>
          )}
        </Map>
      </div>
    </div>
  );
}

export default MapboxWorld;

