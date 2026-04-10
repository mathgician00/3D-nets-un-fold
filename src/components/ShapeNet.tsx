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
  '#E69F00', // Light Orange
  '#999999', // Grey
  '#000000', // Black
  '#762A83', // Purple
  '#1B7837', // Dark Green
  '#B2182B', // Dark Red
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

const ConeNet = ({ r, h, fold }: any) => {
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
    
    // Hinge rotation to keep it attached to the base and stand up
    const gamma = (1 - fold) * Math.PI;
    const cosG = Math.cos(gamma);
    const sinG = Math.sin(gamma);

    for (let i = 0; i <= segmentsD; i++) {
      const d = (i / segmentsD) * S;
      for (let j = 0; j <= segmentsU; j++) {
        const u = (j / segmentsU) - 0.5;
        const alpha = u * Phi;

        // Unrotated partial cone (attachment at 0,0,0)
        const x_0 = d * (R / S) * Math.sin(alpha);
        const y_0 = H - d * (H / S);
        const z_0 = d * (R / S) * Math.cos(alpha) - R;

        // Rotate around X axis by gamma
        const y_rot = y_0 * cosG - z_0 * sinG;
        const z_rot = y_0 * sinG + z_0 * cosG;

        // Translate attachment to (0, 0, r)
        positions[idx++] = x_0;
        positions[idx++] = y_rot;
        positions[idx++] = z_rot + r;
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
        <meshStandardMaterial color={COLORS[0]} side={THREE.DoubleSide} />
      </mesh>
      {/* Base Circle */}
      <Hinge position={[0, 0, 0]} foldRotation={[0, 0, 0]}>
        <CircleFace r={r} color={COLORS[1]} />
      </Hinge>
    </group>
  );
};

const SphereNet = ({ r, fold }: any) => {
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
        const Y = t * Math.PI * r / 2;
        const theta = t * Math.PI / 2;
        
        for (let k = 0; k <= segmentsS; k++) {
          const s = (k / segmentsS) * 2 - 1; // -1 to 1
          
          // Interpolate u to stretch the gores so they close perfectly
          const u_flat = s * (W / 2) * Math.cos(theta);
          const u_solid = s * (W / 2);
          const u = u_flat * (1 - fold) + u_solid * fold;
          
          const X = (i - (N - 1) / 2) * W + u;
          
          const R_bend = fold === 0 ? 1000000 : r / fold;
          const lon_angle = X / R_bend;
          const lat_angle = Y / R_bend;

          const x_eq = R_bend * Math.sin(lon_angle);
          const z_eq = R_bend * Math.cos(lon_angle) - R_bend;

          const y_local = R_bend * Math.sin(lat_angle);
          const n_local = R_bend * Math.cos(lat_angle) - R_bend;

          const x = x_eq + n_local * Math.sin(lon_angle);
          const y = y_local;
          const z = z_eq + n_local * Math.cos(lon_angle);

          // Map to final coordinates so it lies flat on XZ
          positions[idx++] = x;
          positions[idx++] = z + r * fold;
          positions[idx++] = -y;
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
      <meshStandardMaterial color={COLORS[3]} side={THREE.DoubleSide} />
    </mesh>
  );
};

// --- Custom Net Builder ---

export const buildTree = (cells: {x: number, y: number}[]) => {
  if (cells.length === 0) return { tree: null, connectedCount: 0 };
  const root = cells[0];
  const visited = new Set([`${root.x},${root.y}`]);
  const queue = [{ cell: root, node: { cell: root, children: [] as any[], dir: '', index: 0 } }];
  const tree = queue[0].node;

  while (queue.length > 0) {
    const { cell, node } = queue.shift()!;
    const neighbors = [
      { dir: 'N', x: cell.x, y: cell.y - 1 },
      { dir: 'S', x: cell.x, y: cell.y + 1 },
      { dir: 'E', x: cell.x + 1, y: cell.y },
      { dir: 'W', x: cell.x - 1, y: cell.y }
    ];

    for (const n of neighbors) {
      const key = `${n.x},${n.y}`;
      const cellIndex = cells.findIndex(c => c.x === n.x && c.y === n.y);
      if (!visited.has(key) && cellIndex !== -1) {
        visited.add(key);
        const childNode = { cell: {x: n.x, y: n.y}, dir: n.dir, children: [], index: cellIndex };
        node.children.push(childNode);
        queue.push({ cell: {x: n.x, y: n.y}, node: childNode });
      }
    }
  }

  return { tree, connectedCount: visited.size };
};

const CustomNetNode = ({ node, fold, s = 2 }: any) => {
  return (
    <group>
      <Face l={s} w={s} color={COLORS[node.index % COLORS.length]} />
      {node.children.map((child: any) => {
        let hingePos, foldRot, childPos;
        if (child.dir === 'N') {
          hingePos = [0, 0, -s/2]; foldRot = [fold * Math.PI/2, 0, 0]; childPos = [0, 0, -s/2];
        } else if (child.dir === 'S') {
          hingePos = [0, 0, s/2]; foldRot = [-fold * Math.PI/2, 0, 0]; childPos = [0, 0, s/2];
        } else if (child.dir === 'E') {
          hingePos = [s/2, 0, 0]; foldRot = [0, 0, fold * Math.PI/2]; childPos = [s/2, 0, 0];
        } else if (child.dir === 'W') {
          hingePos = [-s/2, 0, 0]; foldRot = [0, 0, -fold * Math.PI/2]; childPos = [-s/2, 0, 0];
        }

        return (
          <Hinge key={child.dir + child.cell.x + child.cell.y} position={hingePos} foldRotation={foldRot}>
            <group position={childPos}>
              <CustomNetNode node={child} fold={fold} s={s} />
            </group>
          </Hinge>
        );
      })}
    </group>
  );
};

export const CustomCubeNet = ({ cells, fold, s = 2 }: any) => {
  const { tree, connectedCount } = useMemo(() => buildTree(cells), [cells]);

  if (cells.length === 0) return null;

  if (connectedCount !== cells.length) {
    // Render flat if disconnected
    return (
      <group>
        {cells.map((c: any, i: number) => (
          <Face key={i} l={s} w={s} position={[(c.x - 2.5) * s, 0, (c.y - 2.5) * s]} color={COLORS[i % COLORS.length]} />
        ))}
      </group>
    );
  }

  // Center the tree based on the root cell
  const rootOffset = [(tree.cell.x - 2.5) * s, 0, (tree.cell.y - 2.5) * s];

  return (
    <group position={rootOffset as any}>
      <CustomNetNode node={tree} fold={fold} s={s} />
    </group>
  );
};

export const CustomPyramidNet = ({ faces, fold, s = 2, h = 2 }: any) => {
  const L = Math.sqrt((s / 2) ** 2 + h ** 2);
  const theta = Math.acos((s / 2) / L);
  const angle = Math.PI - theta;

  return (
    <group>
      {/* Base is always there */}
      <Face l={s} w={s} color={COLORS[0]} />
      
      {/* Front Triangle */}
      {faces.includes('front') && (
        <Hinge position={[0, 0, s / 2]} foldRotation={[-fold * angle, 0, 0]}>
          <PolyFace points={[[-s / 2, 0], [s / 2, 0], [0, -L]]} color={COLORS[1]} />
        </Hinge>
      )}
      {/* Back Triangle */}
      {faces.includes('back') && (
        <Hinge position={[0, 0, -s / 2]} foldRotation={[fold * angle, 0, 0]}>
          <PolyFace points={[[-s / 2, 0], [s / 2, 0], [0, L]]} color={COLORS[2]} />
        </Hinge>
      )}
      {/* Right Triangle */}
      {faces.includes('right') && (
        <Hinge position={[s / 2, 0, 0]} foldRotation={[0, 0, fold * angle]}>
          <PolyFace points={[[0, -s / 2], [0, s / 2], [L, 0]]} color={COLORS[3]} />
        </Hinge>
      )}
      {/* Left Triangle */}
      {faces.includes('left') && (
        <Hinge position={[-s / 2, 0, 0]} foldRotation={[0, 0, -fold * angle]}>
          <PolyFace points={[[0, -s / 2], [0, s / 2], [-L, 0]]} color={COLORS[4]} />
        </Hinge>
      )}
    </group>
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
        <ConeNet r={dimensions.r} h={dimensions.h} fold={fold} />
      )}
      {shape === 'sphere' && (
        <SphereNet r={dimensions.r} fold={fold} />
      )}
    </group>
  );
}
