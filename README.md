# World Map Libraries Demo

A React demo project showcasing three different world map visualization libraries. Each map displays countries with unique colors and shows country names on hover.

## Features

- **Three Map Libraries**: Compare different approaches to world map visualization
- **Unique Country Colors**: Each country is rendered with a distinct color using HSL color generation
- **Hover Tooltips**: Country names displayed on hover for all maps
- **Tabbed Navigation**: Easy switching between map implementations
- **Dark Theme**: Modern, visually appealing dark-themed UI
- **Responsive Design**: Works on desktop and mobile devices

## Map Libraries

### 1. @yanikemmenegger/react-world-map
- 3D globe visualization using Three.js
- Built-in tooltips with country information
- Zoom and pan functionality
- Per-country styling support

### 2. react-simple-maps (D3-based)
- Modern D3.js-based SVG maps
- Customizable projections
- Smooth hover interactions
- Lightweight and performant

### 3. amCharts 5
- Professional-grade charting library
- Beautiful animations
- Extensive customization options
- Zoom controls included

## Getting Started

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation

```bash
cd world-map-demo
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Build for Production

```bash
npm run build
```

## Project Structure

```
world-map-demo/
├── src/
│   ├── components/
│   │   ├── AmChartsWorld.jsx      # amCharts 5 map
│   │   ├── DataMapsWorld.jsx      # react-simple-maps
│   │   ├── TabNavigation.jsx      # Tab switcher
│   │   └── YanikWorldMap.jsx      # @yanikemmenegger/react-world-map
│   ├── utils/
│   │   └── colorGenerator.js      # Country color generation
│   ├── App.jsx                    # Main app component
│   ├── App.css                    # Styles
│   └── main.jsx                   # Entry point
├── index.html
├── package.json
└── vite.config.js
```

## Dependencies

- `@yanikemmenegger/react-world-map` - 3D globe map component
- `react-simple-maps` - D3-based SVG maps
- `@amcharts/amcharts5` - Professional charting library
- `@amcharts/amcharts5-geodata` - Geographic data for amCharts

## Integration

This demo is built with React + Vite, making it easy to integrate into existing React applications. Each map component is self-contained and can be imported individually.

```jsx
import YanikWorldMap from './components/YanikWorldMap';
import DataMapsWorld from './components/DataMapsWorld';
import AmChartsWorld from './components/AmChartsWorld';
```

## License

MIT
