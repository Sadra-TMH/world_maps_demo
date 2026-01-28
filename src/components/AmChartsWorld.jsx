import { useLayoutEffect, useRef, useEffect, useCallback } from 'react';
import * as am5 from '@amcharts/amcharts5';
import * as am5map from '@amcharts/amcharts5/map';
import am5geodata_worldLow from '@amcharts/amcharts5-geodata/worldLow';
import am5themes_Animated from '@amcharts/amcharts5/themes/Animated';

// ISO Alpha-2 to country ID mapping for amCharts
const countryIdMap = {
  'AF': 'AF', 'AL': 'AL', 'DZ': 'DZ', 'AD': 'AD', 'AO': 'AO', 'AR': 'AR', 'AM': 'AM',
  'AU': 'AU', 'AT': 'AT', 'AZ': 'AZ', 'BS': 'BS', 'BH': 'BH', 'BD': 'BD', 'BY': 'BY',
  'BE': 'BE', 'BZ': 'BZ', 'BJ': 'BJ', 'BT': 'BT', 'BO': 'BO', 'BA': 'BA', 'BW': 'BW',
  'BR': 'BR', 'BN': 'BN', 'BG': 'BG', 'BF': 'BF', 'BI': 'BI', 'KH': 'KH', 'CM': 'CM',
  'CA': 'CA', 'CV': 'CV', 'CF': 'CF', 'TD': 'TD', 'CL': 'CL', 'CN': 'CN', 'CO': 'CO',
  'KM': 'KM', 'CG': 'CG', 'CD': 'CD', 'CR': 'CR', 'CI': 'CI', 'HR': 'HR', 'CU': 'CU',
  'CY': 'CY', 'CZ': 'CZ', 'DK': 'DK', 'DJ': 'DJ', 'DM': 'DM', 'DO': 'DO', 'EC': 'EC',
  'EG': 'EG', 'SV': 'SV', 'GQ': 'GQ', 'ER': 'ER', 'EE': 'EE', 'SZ': 'SZ', 'ET': 'ET',
  'FJ': 'FJ', 'FI': 'FI', 'FR': 'FR', 'GA': 'GA', 'GM': 'GM', 'GE': 'GE', 'DE': 'DE',
  'GH': 'GH', 'GR': 'GR', 'GD': 'GD', 'GT': 'GT', 'GN': 'GN', 'GW': 'GW', 'GY': 'GY',
  'HT': 'HT', 'HN': 'HN', 'HU': 'HU', 'IS': 'IS', 'IN': 'IN', 'ID': 'ID', 'IR': 'IR',
  'IQ': 'IQ', 'IE': 'IE', 'IL': 'IL', 'IT': 'IT', 'JM': 'JM', 'JP': 'JP', 'JO': 'JO',
  'KZ': 'KZ', 'KE': 'KE', 'KI': 'KI', 'KP': 'KP', 'KR': 'KR', 'KW': 'KW', 'KG': 'KG',
  'LA': 'LA', 'LV': 'LV', 'LB': 'LB', 'LS': 'LS', 'LR': 'LR', 'LY': 'LY', 'LI': 'LI',
  'LT': 'LT', 'LU': 'LU', 'MG': 'MG', 'MW': 'MW', 'MY': 'MY', 'MV': 'MV', 'ML': 'ML',
  'MT': 'MT', 'MH': 'MH', 'MR': 'MR', 'MU': 'MU', 'MX': 'MX', 'FM': 'FM', 'MD': 'MD',
  'MC': 'MC', 'MN': 'MN', 'ME': 'ME', 'MA': 'MA', 'MZ': 'MZ', 'MM': 'MM', 'NA': 'NA',
  'NR': 'NR', 'NP': 'NP', 'NL': 'NL', 'NZ': 'NZ', 'NI': 'NI', 'NE': 'NE', 'NG': 'NG',
  'MK': 'MK', 'NO': 'NO', 'OM': 'OM', 'PK': 'PK', 'PW': 'PW', 'PS': 'PS', 'PA': 'PA',
  'PG': 'PG', 'PY': 'PY', 'PE': 'PE', 'PH': 'PH', 'PL': 'PL', 'PT': 'PT', 'QA': 'QA',
  'RO': 'RO', 'RU': 'RU', 'RW': 'RW', 'KN': 'KN', 'LC': 'LC', 'VC': 'VC', 'WS': 'WS',
  'SM': 'SM', 'ST': 'ST', 'SA': 'SA', 'SN': 'SN', 'RS': 'RS', 'SC': 'SC', 'SL': 'SL',
  'SG': 'SG', 'SK': 'SK', 'SI': 'SI', 'SB': 'SB', 'SO': 'SO', 'ZA': 'ZA', 'SS': 'SS',
  'ES': 'ES', 'LK': 'LK', 'SD': 'SD', 'SR': 'SR', 'SE': 'SE', 'CH': 'CH', 'SY': 'SY',
  'TW': 'TW', 'TJ': 'TJ', 'TZ': 'TZ', 'TH': 'TH', 'TL': 'TL', 'TG': 'TG', 'TO': 'TO',
  'TT': 'TT', 'TN': 'TN', 'TR': 'TR', 'TM': 'TM', 'TV': 'TV', 'UG': 'UG', 'UA': 'UA',
  'AE': 'AE', 'GB': 'GB', 'US': 'US', 'UY': 'UY', 'UZ': 'UZ', 'VU': 'VU', 'VA': 'VA',
  'VE': 'VE', 'VN': 'VN', 'YE': 'YE', 'ZM': 'ZM', 'ZW': 'ZW', 'GL': 'GL', 'XK': 'XK',
};

/**
 * AmChartsWorld Component
 * Uses amCharts 5 library
 * Features: Professional map charts, animations, tooltips, zoom/pan
 */
function AmChartsWorld({ selectedCountry, onCountrySelect }) {
  const chartRef = useRef(null);
  const rootRef = useRef(null);
  const polygonSeriesRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const selectedPolygonRef = useRef(null);

  // Generate unique color based on index using golden ratio
  const generateColor = useCallback((index, root) => {
    const goldenRatio = 0.618033988749895;
    const hue = ((index * goldenRatio) % 1);
    const saturation = 0.55 + (index % 3) * 0.15;
    const lightness = 0.45 + (index % 4) * 0.1;
    
    const rgb = hslToRgb(hue, saturation, lightness);
    return am5.color(rgb);
  }, []);

  // HSL to RGB conversion
  const hslToRgb = (h, s, l) => {
    let r, g, b;

    if (s === 0) {
      r = g = b = l;
    } else {
      const hue2rgb = (p, q, t) => {
        if (t < 0) t += 1;
        if (t > 1) t -= 1;
        if (t < 1/6) return p + (q - p) * 6 * t;
        if (t < 1/2) return q;
        if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
        return p;
      };

      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }

    return (Math.round(r * 255) << 16) | (Math.round(g * 255) << 8) | Math.round(b * 255);
  };

  useLayoutEffect(() => {
    if (!chartRef.current) return;

    // Create root element
    const root = am5.Root.new(chartRef.current);
    rootRef.current = root;

    // Set themes
    root.setThemes([am5themes_Animated.new(root)]);

    // Create the map chart
    const chart = root.container.children.push(
      am5map.MapChart.new(root, {
        panX: 'translateX',
        panY: 'translateY',
        projection: am5map.geoMercator(),
        homeZoomLevel: 1,
        homeGeoPoint: { longitude: 0, latitude: 20 },
      })
    );
    chartInstanceRef.current = chart;

    // Create polygon series for countries
    const polygonSeries = chart.series.push(
      am5map.MapPolygonSeries.new(root, {
        geoJSON: am5geodata_worldLow,
        exclude: ['AQ'],
      })
    );
    polygonSeriesRef.current = polygonSeries;

    // Configure polygon appearance
    polygonSeries.mapPolygons.template.setAll({
      tooltipText: '{name}',
      interactive: true,
      strokeWidth: 0.5,
      stroke: am5.color(0x1a1a2e),
    });

    // Add color adapter to give each country a unique color
    polygonSeries.mapPolygons.template.adapters.add('fill', (fill, target) => {
      const dataItem = target.dataItem;
      if (dataItem) {
        const index = polygonSeries.mapPolygons.indexOf(target);
        return generateColor(index, root);
      }
      return fill;
    });

    // Configure hover state
    polygonSeries.mapPolygons.template.states.create('hover', {
      fill: am5.color(0xffd700),
      stroke: am5.color(0xffffff),
      strokeWidth: 2,
    });

    // Configure active/selected state
    polygonSeries.mapPolygons.template.states.create('active', {
      fill: am5.color(0xffd700),
      stroke: am5.color(0xffffff),
      strokeWidth: 3,
    });

    // Handle click events
    polygonSeries.mapPolygons.template.events.on('click', (ev) => {
      const dataItem = ev.target.dataItem;
      if (dataItem && onCountrySelect) {
        const id = dataItem.get('id');
        const name = dataItem.dataContext?.name || id;
        onCountrySelect({ code: id, name });
      }
    });

    // Add zoom control
    chart.set('zoomControl', am5map.ZoomControl.new(root, {}));

    // Configure tooltip
    const tooltip = am5.Tooltip.new(root, {
      getFillFromSprite: false,
      labelText: '{name}',
    });
    tooltip.get('background').setAll({
      fill: am5.color(0x1a1a2e),
      fillOpacity: 0.95,
      stroke: am5.color(0xffd700),
      strokeWidth: 1,
    });
    tooltip.label.setAll({
      fill: am5.color(0xffffff),
      fontSize: 14,
      fontWeight: '500',
    });
    polygonSeries.mapPolygons.template.set('tooltip', tooltip);

    // Cleanup on unmount
    return () => {
      if (rootRef.current) {
        rootRef.current.dispose();
      }
    };
  }, [generateColor, onCountrySelect]);

  // Handle external selection changes
  useEffect(() => {
    if (!polygonSeriesRef.current || !chartInstanceRef.current) return;

    const polygonSeries = polygonSeriesRef.current;
    const chart = chartInstanceRef.current;

    // Reset previous selection
    if (selectedPolygonRef.current) {
      selectedPolygonRef.current.states.applyAnimate('default');
    }

    if (selectedCountry) {
      // Find and select the country
      polygonSeries.mapPolygons.each((polygon) => {
        const dataItem = polygon.dataItem;
        if (dataItem) {
          const id = dataItem.get('id');
          if (id === selectedCountry.code) {
            polygon.states.applyAnimate('active');
            selectedPolygonRef.current = polygon;

            // Zoom to the selected country
            const centroid = polygon.geoCentroid();
            if (centroid) {
              chart.zoomToGeoPoint(
                { longitude: centroid.longitude, latitude: centroid.latitude },
                2.5,
                true
              );
            }
          }
        }
      });
    } else {
      selectedPolygonRef.current = null;
      // Reset zoom
      chartInstanceRef.current?.goHome();
    }
  }, [selectedCountry]);

  return (
    <div className="map-container amcharts-container">
      <div className="map-header">
        <h2>amCharts 5</h2>
        <p className="map-description">
          A professional-grade charting library with beautiful animations, 
          extensive customization options, and excellent performance. 
          Supports various projections and interactive features.
          {selectedCountry && (
            <span className="selected-indicator"> • Selected: <strong>{selectedCountry.name}</strong></span>
          )}
        </p>
      </div>
      <div className="map-wrapper">
        <div ref={chartRef} className="amcharts-element" />
      </div>
      <div className="map-footer">
        <span className="library-badge">
          <a href="https://www.amcharts.com/docs/v5/charts/map-chart/" 
             target="_blank" 
             rel="noopener noreferrer">
            amcharts.com/docs/v5
          </a>
        </span>
      </div>
    </div>
  );
}

export default AmChartsWorld;
