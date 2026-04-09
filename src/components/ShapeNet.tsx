import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';

// Child-friendly, color-blind friendly palette
const COLORS = [
  '#0072B2', // Blue
  '#D55E00', // Orange
  '#F0E442', // Yellow
  '#009E73', // Green
  '#CC79A7', // Pink
  '#56B4E9', // Light Blue
];

// --- Helper Components ---

const Hinge = ({ position = [0, 0, 0], rotation = [0, 0, 0], foldRotation = [0, 0, 0], children }: any) => {
  return (
    <group position={position as any} rotation={rotation as any}>
      <group rotation={foldRotation as any}>
        {children}
      </group>
    </group>
  );
};

const Face = ({ l, w, color, position = [0, 0, 0] }: any) => (
  <mesh position={position as any}>
    <boxGeometry args={[l, 0.02, w]} />
    <meshStandardMaterial color={color} />
  </mesh>
);

const PolyFace = ({ points, color, position = [0, 0, 0] }: any) => {
  const shape = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(points[0][0], points[0][1]);
    for (let i = 1; i < points.length; i++) s.lineTo(points[i][0], points[i][1]);
    s.lineTo(points[0][0], points[0][1]);
    return s;
  }, [points]);

  return (
    <mesh position={position as any} rotation={[-Math.PI / 2, 0, 0]}>
      <extrudeGeometry args={[shape, { depth: 0.02, bevelEnabled: false }]} />
      <meshStandardMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
};

const CircleFace = ({ r, color, position = [0, 0, 0] }: any) => (
  <mesh position={position as any}>
    <cylinderGeometry args={[r, r, 0.02, 32]} />
    <meshStandardMaterial color={color} />
  </mesh>
);

// --- Shape Components ---

const RectangularPrism = ({ l, w, h, fold }: any) => {
  return (
    <group>
      {/* Bottom */}
      <Face l={l} w={w} color={COLORS[0]} />

      {/* Front */}
      <Hinge position={[0, 0, w / 2]} foldRotation={[-fold * Math.PI / 2, 0, 0]}>
        <Face l={l} w={h} position={[0, 0, h / 2]} color={COLORS[1]} />
        
        {/* Top */}
        <Hinge position={[0, 0, h]} foldRotation={[-fold * Math.PI / 2, 0, 0]}>
          <Face l={l} w={w} position={[0, 0, w / 2]} color={COLORS[2]} />
        </Hinge>
      </Hinge>

      {/* Back */}
      <Hinge position={[0, 0, -w / 2]} foldRotation={[fold * Math.PI / 2, 0, 0]}>
        <Face l={l} w={h} position={[0, 0, -h / 2]} color={COLORS[3]} />
      </Hinge>

      {/* Right */}
      <Hinge position={[l / 2, 0, 0]} foldRotation={[0, 0, fold * Math.PI / 2]}>
        <Face l={h} w={w} position={[h / 2, 0, 0]} color={COLORS[4]} />
      </Hinge>

      {/* Left */}
      <Hinge position={[-l / 2, 0, 0]} foldRotation={[0, 0, -fold * Math.PI / 2]}>
        <Face l={h} w={w} position={[-h / 2, 0, 0]} color={COLORS[5]} />
      </Hinge>
    </group>
  );
};

const TriangularPrism = ({ l, s, fold }: any) => {
  const hTri = s * Math.sqrt(3) / 2;
  return (
    <group>
      {/* Bottom */}
      <Face l={l} w={s} color={COLORS[0]} />
      {/* Front */}
      <Hinge position={[0, 0, s / 2]} foldRotation={[-fold * 2 * Math.PI / 3, 0, 0]}>
        <Face l={l} w={s} position={[0, 0, s / 2]} color={COLORS[1]} />
      </Hinge>
      {/* Back */}
      <Hinge position={[0, 0, -s / 2]} foldRotation={[fold * 2 * Math.PI / 3, 0, 0]}>
        <Face l={l} w={s} position={[0, 0, -s / 2]} color={COLORS[2]} />
      </Hinge>
      {/* Right Cap */}
      <Hinge position={[l / 2, 0, 0]} foldRotation={[0, 0, fold * Math.PI / 2]}>
        <PolyFace points={[[0, -s / 2], [hTri, 0], [0, s / 2]]} color={COLORS[3]} />
      </Hinge>
      {/* Left Cap */}
      <Hinge position={[-l / 2, 0, 0]} foldRotation={[0, 0, -fold * Math.PI / 2]}>
        <PolyFace points={[[0, -s / 2], [-hTri, 0], [0, s / 2]]} color={COLORS[4]} />
      </Hinge>
    </group>
  );
};

const SquarePyramid = ({ s, h, fold }: any) => {
  const L = Math.sqrt((s / 2) ** 2 + h ** 2);
  const theta = Math.acos((s / 2) / L);
  const angle = Math.PI - theta;

  return (
    <group>
      {/* Bottom */}
      <Face l={s} w={s} color={COLORS[0]} />
      {/* Front */}
      <Hinge position={[0, 0, s / 2]} foldRotation={[-fold * angle, 0, 0]}>
        <PolyFace points={[[-s / 2, 0], [s / 2, 0], [0, -L]]} color={COLORS[1]} />
      </Hinge>
      {/* Back */}
      <Hinge position={[0, 0, -s / 2]} foldRotation={[fold * angle, 0, 0]}>
        <PolyFace points={[[-s / 2, 0], [s / 2, 0], [0, L]]} color={COLORS[2]} />
      </Hinge>
      {/* Right */}
      <Hinge position={[s / 2, 0, 0]} foldRotation={[0, 0, fold * angle]}>
        <PolyFace points={[[0, -s / 2], [0, s / 2], [L, 0]]} color={COLORS[3]} />
      </Hinge>
      {/* Left */}
      <Hinge position={[-s / 2, 0, 0]} foldRotation={[0, 0, -fold * angle]}>
        <PolyFace points={[[0, -s / 2], [0, s / 2], [-L, 0]]} color={COLORS[4]} />
      </Hinge>
    </group>
  );
};

const CylinderSide = ({ N, r, h, fold, color }: any) => {
  const dw = 2 * Math.PI * r / N;
  const dTheta = 2 * Math.PI / N;

  const buildChain = (count: number, direction: 'right' | 'left'): React.ReactNode => {
    if (count <= 0) return null;
    const sign = direction === 'right' ? 1 : -1;
    return (
      <Hinge position={[sign * dw, 0, 0]} foldRotation={[0, 0, sign * fold * dTheta]}>
        <Face l={dw} w={h} position={[sign * dw / 2, 0, 0]} color={color} />
        {buildChain(count - 1, direction)}
      </Hinge>
    );
  };

  return (
    <group>
      <Face l={dw} w={h} color={color} />
      <Hinge position={[dw / 2, 0, 0]} foldRotation={[0, 0, fold * dTheta]}>
        <Face l={dw} w={h} position={[dw / 2, 0, 0]} color={color} />
        {buildChain(Math.floor(N / 2) - 1, 'right')}
      </Hinge>
      <Hinge position={[-dw / 2, 0, 0]} foldRotation={[0, 0, -fold * dTheta]}>
        <Face l={dw} w={h} position={[-dw / 2, 0, 0]} color={color} />
        {buildChain(Math.floor((N - 1) / 2) - 1, 'left')}
      </Hinge>
    </group>
  );
};

const Cylinder = ({ r, h, fold }: any) => {
  return (
    <group>
      <CylinderSide N={32} r={r} h={h} fold={fold} color={COLORS[0]} />
      <Hinge position={[0, 0, h / 2]} foldRotation={[-fold * Math.PI / 2, 0, 0]}>
        <CircleFace r={r} position={[0, 0, r]} color={COLORS[1]} />
      </Hinge>
      <Hinge position={[0, 0, -h / 2]} foldRotation={[fold * Math.PI / 2, 0, 0]}>
        <CircleFace r={r} position={[0, 0, -r]} color={COLORS[2]} />
      </Hinge>
    </group>
  );
};

const ConeNet = ({ r, h, fold, color }: any) => {
  const geomRef = useRef<THREE.BufferGeometry>(null);
  const S = Math.sqrt(r ** 2 + h ** 2);
  const theta = 2 * Math.PI * r / S;
  const segmentsU = 64;
  const segmentsD = 8;

  useFrame(() => {
    if (!geomRef.current) return;
    const positions = geomRef.current.attributes.position.array as Float32Array;
    let idx = 0;

    // Isometric deformation of the cone net
    const Phi = (1 - fold) * theta + fold * 2 * Math.PI;
    const R = (S * theta) / Phi;
    const H = Math.sqrt(Math.max(0, S * S - R * R));

    for (let i = 0; i <= segmentsD; i++) {
      const d = (i / segmentsD) * S;
      for (let j = 0; j <= segmentsU; j++) {
        const u = (j / segmentsU) - 0.5;
        const alpha = u * Phi;

        const radiusAtD = d * (R / S);
        const y = H - d * (H / S);
        const x = radiusAtD * Math.sin(alpha);
        const z = radiusAtD * Math.cos(alpha);

        positions[idx++] = x;
        positions[idx++] = y;
        positions[idx++] = z + (r - R);
      }
    }
    geomRef.current.attributes.position.needsUpdate = true;
    geomRef.current.computeVertexNormals();
  });

  const indices = useMemo(() => {
    const ind = [];
    for (let i = 0; i < segmentsD; i++) {
      for (let j = 0; j < segmentsU; j++) {
        const a = i * (segmentsU + 1) + j;
        const b = a + 1;
        const c = a + (segmentsU + 1);
        const d = c + 1;
        ind.push(a, b, d);
        ind.push(a, d, c);
      }
    }
    return new Uint16Array(ind);
  }, [segmentsU, segmentsD]);

  const initialPositions = useMemo(() => {
    return new Float32Array((segmentsD + 1) * (segmentsU + 1) * 3);
  }, [segmentsD, segmentsU]);

  return (
    <group>
      <mesh>
        <bufferGeometry ref={geomRef}>
          <bufferAttribute
            attach="attributes-position"
            count={initialPositions.length / 3}
            array={initialPositions}
            itemSize={3}
          />
          <bufferAttribute
            attach="index"
            count={indices.length}
            array={indices}
            itemSize={1}
          />
        </bufferGeometry>
        <meshStandardMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
      {/* Base Circle */}
      <CircleFace r={r} color={COLORS[1]} />
    </group>
  );
};

const SphereNet = ({ r, fold, color }: any) => {
  const geomRef = useRef<THREE.BufferGeometry>(null);
  const N = 12; // number of gores
  const W = 2 * Math.PI * r / N;
  const dTheta = 2 * Math.PI / N;
  const segmentsS = 8;
  const segmentsT = 32;

  useFrame(() => {
    if (!geomRef.current) return;
    const positions = geomRef.current.attributes.position.array as Float32Array;
    let idx = 0;
    
    for (let i = 0; i < N; i++) {
      for (let j = 0; j <= segmentsT; j++) {
        const t = (j / segmentsT) * 2 - 1; // -1 to 1
        const v = t * Math.PI * r / 2;
        const theta = t * Math.PI / 2;
        
        for (let k = 0; k <= segmentsS; k++) {
          const s = (k / segmentsS) * 2 - 1; // -1 to 1
          const u = s * (W / 2) * Math.cos(theta);
          
          // Flat
          const xOffset = (i - (N - 1) / 2) * W;
          const x_flat = xOffset + u;
          const z_flat = v;
          const y_flat = 0;

          // Sphere
          const phi = i * dTheta + s * (dTheta / 2);
          const x_sphere = r * Math.cos(theta) * Math.sin(phi);
          const y_sphere = r + r * Math.sin(theta);
          const z_sphere = r * Math.cos(theta) * Math.cos(phi);

          positions[idx++] = x_flat + (x_sphere - x_flat) * fold;
          positions[idx++] = y_flat + (y_sphere - y_flat) * fold;
          positions[idx++] = z_flat + (z_sphere - z_flat) * fold;
        }
      }
    }
    geomRef.current.attributes.position.needsUpdate = true;
    geomRef.current.computeVertexNormals();
  });

  const indices = useMemo(() => {
    const ind = [];
    let offset = 0;
    for (let i = 0; i < N; i++) {
      for (let j = 0; j < segmentsT; j++) {
        for (let k = 0; k < segmentsS; k++) {
          const a = offset + j * (segmentsS + 1) + k;
          const b = a + 1;
          const c = a + (segmentsS + 1);
          const d = c + 1;
          ind.push(a, b, d);
          ind.push(a, d, c);
        }
      }
      offset += (segmentsT + 1) * (segmentsS + 1);
    }
    return new Uint16Array(ind);
  }, [N, segmentsS, segmentsT]);

  const initialPositions = useMemo(() => {
    return new Float32Array(N * (segmentsT + 1) * (segmentsS + 1) * 3);
  }, [N, segmentsS, segmentsT]);

  return (
    <mesh>
      <bufferGeometry ref={geomRef}>
        <bufferAttribute
          attach="attributes-position"
          count={initialPositions.length / 3}
          array={initialPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="index"
          count={indices.length}
          array={indices}
          itemSize={1}
        />
      </bufferGeometry>
      <meshStandardMaterial color={color} side={THREE.DoubleSide} />
    </mesh>
  );
};

// --- Main Export ---

export default function ShapeNet({ shape, fold, dimensions }: any) {
  // Center the shapes slightly based on their base size
  const groupRef = useRef<THREE.Group>(null);

  return (
    <group ref={groupRef}>
      {shape === 'cube' && (
        <RectangularPrism l={dimensions.w} w={dimensions.w} h={dimensions.w} fold={fold} />
      )}
      {shape === 'rectangular-prism' && (
        <RectangularPrism l={dimensions.l} w={dimensions.w} h={dimensions.h} fold={fold} />
      )}
      {shape === 'triangular-prism' && (
        <TriangularPrism l={dimensions.l} s={dimensions.w} fold={fold} />
      )}
      {shape === 'square-pyramid' && (
        <SquarePyramid s={dimensions.w} h={dimensions.h} fold={fold} />
      )}
      {shape === 'cylinder' && (
        <Cylinder r={dimensions.r} h={dimensions.h} fold={fold} />
      )}
      {shape === 'cone' && (
        <ConeNet r={dimensions.r} h={dimensions.h} fold={fold} color={COLORS[0]} />
      )}
      {shape === 'sphere' && (
        <SphereNet r={dimensions.r} fold={fold} color={COLORS[3]} />
      )}
    </group>
  );
}
