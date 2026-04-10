import React, { useState, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import { Settings, RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import ShapeNet, { CustomCubeNet, CustomPyramidNet, buildTree } from './components/ShapeNet';

export default function App() {
  const [mode, setMode] = useState<'explore' | 'build'>('explore');
  const [builderShape, setBuilderShape] = useState<'cube' | 'pyramid'>('cube');
  const [customCells, setCustomCells] = useState<{x: number, y: number}[]>([
    {x: 2, y: 1}, {x: 2, y: 2}, {x: 2, y: 3}, {x: 2, y: 4}, {x: 1, y: 2}, {x: 3, y: 2}
  ]);
  const [pyramidFaces, setPyramidFaces] = useState<string[]>(['front', 'back', 'right', 'left']);
  const [shape, setShape] = useState('cube');
  const [fold, setFold] = useState(0);
  const [dimensions, setDimensions] = useState({
    l: 2,
    w: 2,
    h: 2,
    r: 1,
  });

  const { connectedCount } = useMemo(() => buildTree(customCells), [customCells]);

  const toggleCell = (x: number, y: number) => {
    const exists = customCells.find(c => c.x === x && c.y === y);
    if (exists) {
      setCustomCells(customCells.filter(c => !(c.x === x && c.y === y)));
    } else if (customCells.length < 6) {
      setCustomCells([...customCells, {x, y}]);
    }
  };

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
          {/* Mode Toggle */}
          <div className="flex p-1 bg-slate-100 rounded-lg">
            <button
              onClick={() => setMode('explore')}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${mode === 'explore' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Explore Shapes
            </button>
            <button
              onClick={() => setMode('build')}
              className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-colors ${mode === 'build' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
            >
              Build a Net
            </button>
          </div>

          {mode === 'explore' ? (
            <>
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
          </>
          ) : (
            <section className="space-y-6">
              <div>
                <h2 className="text-lg font-semibold mb-3 text-slate-700">Select Builder</h2>
                <div className="flex gap-2">
                  <button
                    onClick={() => setBuilderShape('cube')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${builderShape === 'cube' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    Cube
                  </button>
                  <button
                    onClick={() => setBuilderShape('pyramid')}
                    className={`flex-1 py-2 rounded-lg text-sm font-medium transition-colors ${builderShape === 'pyramid' ? 'bg-blue-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                  >
                    Pyramid
                  </button>
                </div>
              </div>

              {builderShape === 'cube' ? (
                <div>
                  <h2 className="text-lg font-semibold mb-3 text-slate-700">Cube Net Builder</h2>
                  <p className="text-sm text-slate-600 mb-4">
                    Click the grid to add 6 squares. Can you find all 11 valid cube nets?
                  </p>

                  <div className="grid grid-cols-6 gap-1 mb-4 bg-slate-50 p-2 rounded-xl border border-slate-200">
                    {Array.from({ length: 36 }).map((_, i) => {
                      const x = i % 6;
                      const y = Math.floor(i / 6);
                      const isActive = customCells.some(c => c.x === x && c.y === y);
                      return (
                        <button
                          key={i}
                          onClick={() => toggleCell(x, y)}
                          className={`aspect-square rounded-md border-2 transition-all ${
                            isActive
                              ? 'bg-blue-500 border-blue-600 shadow-inner scale-95'
                              : 'bg-white border-slate-200 hover:border-blue-300 hover:bg-blue-50'
                          }`}
                        />
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between text-sm font-medium">
                    <span className={`${customCells.length === 6 ? 'text-green-600' : 'text-slate-500'}`}>
                      {customCells.length} / 6 Faces
                    </span>
                    <button
                      onClick={() => setCustomCells([])}
                      className="text-red-500 hover:text-red-600 text-xs px-2 py-1 rounded bg-red-50 hover:bg-red-100 transition-colors"
                    >
                      Clear Grid
                    </button>
                  </div>

                  {customCells.length > 0 && connectedCount !== customCells.length && (
                    <div className="mt-3 p-2 bg-amber-50 text-amber-700 text-xs rounded border border-amber-200">
                      All faces must be connected to fold!
                    </div>
                  )}
                  {customCells.length === 6 && connectedCount === 6 && (
                    <div className="mt-3 p-2 bg-green-50 text-green-700 text-xs rounded border border-green-200">
                      Ready to fold! Use the slider below.
                    </div>
                  )}
                </div>
              ) : (
                <div>
                  <h2 className="text-lg font-semibold mb-3 text-slate-700">Pyramid Net Builder</h2>
                  <p className="text-sm text-slate-600 mb-4">
                    Toggle the triangular faces to build your pyramid net.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {['front', 'back', 'right', 'left'].map(f => (
                      <button
                        key={f}
                        onClick={() => {
                          if (pyramidFaces.includes(f)) {
                            setPyramidFaces(pyramidFaces.filter(x => x !== f));
                          } else {
                            setPyramidFaces([...pyramidFaces, f]);
                          }
                        }}
                        className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          pyramidFaces.includes(f)
                            ? 'bg-blue-500 text-white shadow-md'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {f.charAt(0).toUpperCase() + f.slice(1)} Face
                      </button>
                    ))}
                  </div>
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg border border-blue-100 text-xs text-blue-700">
                    A square pyramid needs 4 triangles to be complete!
                  </div>
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* 3D Canvas */}
      <div className="flex-1 relative">
        <Canvas camera={{ position: [5, 5, 5], fov: 45 }}>
          <color attach="background" args={['#f0f9ff']} />
          <ambientLight intensity={0.5} />
          <directionalLight position={[10, 10, 5]} intensity={1} castShadow />
          <directionalLight position={[-10, -10, -5]} intensity={0.3} />
          
          {mode === 'explore' ? (
            <ShapeNet shape={shape} fold={fold} dimensions={dimensions} />
          ) : (
            builderShape === 'cube' ? (
              <CustomCubeNet cells={customCells} fold={fold} s={2} />
            ) : (
              <CustomPyramidNet faces={pyramidFaces} fold={fold} s={2} h={2} />
            )
          )}
          
          <ContactShadows position={[0, -0.05, 0]} opacity={0.4} scale={20} blur={2} far={10} />
          <OrbitControls makeDefault minDistance={2} maxDistance={20} />
          <Environment preset="city" />
        </Canvas>
        
        {/* Fold Slider Overlay */}
        <div className="absolute bottom-20 left-1/2 -translate-x-1/2 w-64 bg-white/90 backdrop-blur-md p-4 rounded-2xl shadow-xl border border-slate-200 pointer-events-auto">
          <h2 className="text-xs font-bold mb-3 text-slate-700 text-center uppercase tracking-wider">Fold Net</h2>
          <div className="space-y-2">
            <input
              type="range"
              min="0" max="1" step="0.01"
              value={fold}
              onChange={(e) => setFold(parseFloat(e.target.value))}
              className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-[10px] font-semibold text-slate-500">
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
