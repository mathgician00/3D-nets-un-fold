import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { Settings, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import ShapeNet from './components/ShapeNet';

export default function App() {
  const [shape, setShape] = useState('cube');
  const [fold, setFold] = useState(0);
  const [dimensions, setDimensions] = useState({
    l: 2,
    w: 2,
    h: 2,
    r: 1,
  });

  const handleDimensionChange = (key: string, value: number) => {
    setDimensions(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="flex h-screen bg-sky-50 text-slate-800 font-sans">
      {/* Sidebar */}
      <div className="w-80 bg-white shadow-xl flex flex-col z-10">
        <div className="p-6 bg-blue-600 text-white">
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="w-6 h-6" />
            3D Nets Explorer
          </h1>
          <p className="text-blue-100 text-sm mt-1">Interactive geometry for kids!</p>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-8">
          {/* Shape Selection */}
          <section>
            <h2 className="text-lg font-semibold mb-3 text-slate-700">Select Shape</h2>
            <div className="grid grid-cols-2 gap-2">
              {['cube', 'rectangular-prism', 'triangular-prism', 'square-pyramid', 'cylinder', 'cone', 'sphere'].map((s) => (
                <button
                  key={s}
                  onClick={() => setShape(s)}
                  className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                    shape === s
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {s.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                </button>
              ))}
            </div>
          </section>

          {/* Dimensions */}
          <section>
            <h2 className="text-lg font-semibold mb-3 text-slate-700">Dimensions</h2>
            <div className="space-y-4">
              {['cube', 'rectangular-prism', 'triangular-prism', 'square-pyramid'].includes(shape) && (
                <>
                  {shape !== 'cube' && shape !== 'square-pyramid' && (
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-600 flex justify-between">
                        <span>Length (l)</span>
                        <span>{dimensions.l}</span>
                      </label>
                      <input
                        type="range"
                        min="1" max="5" step="0.1"
                        value={dimensions.l}
                        onChange={(e) => handleDimensionChange('l', parseFloat(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </div>
                  )}
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-600 flex justify-between">
                      <span>{shape === 'square-pyramid' ? 'Base Side (s)' : shape === 'triangular-prism' ? 'Triangle Side (s)' : 'Width (w)'}</span>
                      <span>{dimensions.w}</span>
                    </label>
                    <input
                      type="range"
                      min="1" max="5" step="0.1"
                      value={dimensions.w}
                      onChange={(e) => handleDimensionChange('w', parseFloat(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </div>
                  {shape !== 'cube' && (
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-600 flex justify-between">
                        <span>Height (h)</span>
                        <span>{dimensions.h}</span>
                      </label>
                      <input
                        type="range"
                        min="1" max="5" step="0.1"
                        value={dimensions.h}
                        onChange={(e) => handleDimensionChange('h', parseFloat(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </div>
                  )}
                </>
              )}

              {['cylinder', 'cone', 'sphere'].includes(shape) && (
                <>
                  <div className="space-y-1">
                    <label className="text-sm font-medium text-slate-600 flex justify-between">
                      <span>Radius (r)</span>
                      <span>{dimensions.r}</span>
                    </label>
                    <input
                      type="range"
                      min="0.5" max="3" step="0.1"
                      value={dimensions.r}
                      onChange={(e) => handleDimensionChange('r', parseFloat(e.target.value))}
                      className="w-full accent-blue-600"
                    />
                  </div>
                  {shape !== 'sphere' && (
                    <div className="space-y-1">
                      <label className="text-sm font-medium text-slate-600 flex justify-between">
                        <span>Height (h)</span>
                        <span>{dimensions.h}</span>
                      </label>
                      <input
                        type="range"
                        min="1" max="5" step="0.1"
                        value={dimensions.h}
                        onChange={(e) => handleDimensionChange('h', parseFloat(e.target.value))}
                        className="w-full accent-blue-600"
                      />
                    </div>
                  )}
                </>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="flex-1 relative">
        <Canvas camera={{ position: [5, 5, 5], fov: 45 }}>
          <color attach="background" args={['#f0f9ff']} />
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
          <directionalLight position={[-10, -10, -5]} intensity={0.3} />
          
          <ShapeNet shape={shape} fold={fold} dimensions={dimensions} />
          
          <ContactShadows position={[0, -0.05, 0]} opacity={0.4} scale={20} blur={2} far={10} />
          <OrbitControls makeDefault minDistance={2} maxDistance={20} />
          <Environment preset="city" />
        </Canvas>
        
        {/* Fold Slider Overlay */}
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-80 sm:w-96 bg-white/90 backdrop-blur-md p-5 rounded-2xl shadow-xl border border-slate-200 pointer-events-auto">
          <h2 className="text-sm font-bold mb-4 text-slate-700 text-center uppercase tracking-wider">Fold Net</h2>
          <div className="space-y-3">
            <input
              type="range"
              min="0" max="1" step="0.01"
              value={fold}
              onChange={(e) => setFold(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs font-semibold text-slate-500">
              <span>Flat (2D)</span>
              <span>Solid (3D)</span>
            </div>
          </div>
        </div>

        {/* Controls Hint */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-white/80 backdrop-blur px-4 py-2 rounded-full shadow-sm text-sm text-slate-600 flex items-center gap-4 pointer-events-none">
          <span className="flex items-center gap-1"><RotateCcw className="w-4 h-4" /> Drag to rotate</span>
          <span className="flex items-center gap-1"><ZoomIn className="w-4 h-4" /> Scroll to zoom</span>
        </div>
      </div>
    </div>
  );
}
