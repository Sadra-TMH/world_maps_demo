import { useState, Suspense, lazy, useCallback } from 'react';
import TabNavigation from './components/TabNavigation';
import CountrySidebar from './components/CountrySidebar';
import './App.css';

// Lazy load map components for better performance
const YanikWorldMap = lazy(() => import('./components/YanikWorldMap'));
const DataMapsWorld = lazy(() => import('./components/DataMapsWorld'));
const AmChartsWorld = lazy(() => import('./components/AmChartsWorld'));
const LeafletWorld = lazy(() => import('./components/LeafletWorld'));
const MapboxWorld = lazy(() => import('./components/MapboxWorld'));

// Tab configuration
const tabs = [
  {
    id: 'yanik',
    label: 'React World Map',
    icon: '🗺️',
    component: YanikWorldMap,
  },
  {
    id: 'simplemaps',
    label: 'Simple Maps',
    icon: '🌍',
    component: DataMapsWorld,
  },
  {
    id: 'amcharts',
    label: 'amCharts 5',
    icon: '📊',
    component: AmChartsWorld,
  },
  {
    id: 'leaflet',
    label: 'Leaflet',
    icon: '🍃',
    component: LeafletWorld,
  },
  {
    id: 'mapbox',
    label: 'Mapbox GL',
    icon: '🗺️',
    component: MapboxWorld,
  },
];

// Loading spinner component
function LoadingSpinner() {
  return (
    <div className="loading-container">
      <div className="loading-spinner">
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
        <div className="spinner-ring"></div>
      </div>
      <p className="loading-text">Loading map...</p>
    </div>
  );
}

function App() {
  const [activeTab, setActiveTab] = useState('leaflet');
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Find the active tab configuration
  const activeTabConfig = tabs.find((tab) => tab.id === activeTab);
  const ActiveComponent = activeTabConfig?.component;

  // Handle country selection from sidebar or map
  const handleCountrySelect = useCallback((country) => {
    // Toggle selection if same country is clicked
    if (selectedCountry?.code === country?.code) {
      setSelectedCountry(null);
    } else {
      setSelectedCountry(country);
    }
  }, [selectedCountry]);

  // Toggle sidebar
  const toggleSidebar = useCallback(() => {
    setSidebarOpen((prev) => !prev);
  }, []);

  return (
    <div className={`app ${sidebarOpen ? 'sidebar-open' : ''}`}>
      <header className="app-header">
        <h1 className="app-title">
          <span className="title-icon">🌐</span>
          World Map Libraries Demo
        </h1>
        <p className="app-subtitle">
          Compare different React-compatible world map visualization libraries
        </p>
      </header>

      <TabNavigation
        activeTab={activeTab}
        onTabChange={setActiveTab}
        tabs={tabs}
      />

      <div className="app-content">
        <CountrySidebar
          selectedCountry={selectedCountry}
          onSelectCountry={handleCountrySelect}
          isOpen={sidebarOpen}
          onToggle={toggleSidebar}
        />

        <main className="app-main">
          <Suspense fallback={<LoadingSpinner />}>
            {ActiveComponent && (
              <ActiveComponent
                key={activeTab}
                selectedCountry={selectedCountry}
                onCountrySelect={handleCountrySelect}
              />
            )}
          </Suspense>
        </main>
      </div>

      <footer className="app-footer">
        <p>
          {selectedCountry 
            ? `Selected: ${selectedCountry.name} (${selectedCountry.code})` 
            : 'Click on a country in the sidebar or on the map to select it'}
        </p>
        <p className="footer-note">
          Built with React + Vite for easy integration into React applications
        </p>
      </footer>
    </div>
  );
}

export default App;
