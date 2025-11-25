import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

// Vertex Shader
// Updated for "Wave Packet" effect: Multiple concentric rings expanding slowly
const vertexShader = `
  uniform float uTime;
  uniform vec3 uClick;
  uniform float uClickTime;
  
  attribute float aScale;
  attribute float aRandom;
  attribute vec3 aColor; // Per-particle color
  
  varying vec3 vColor;
  varying float vOpacity;
  varying float vRipple;

  void main() {
    vec3 pos = position;
    
    // --- Ripple / Echo Effect ---
    float d = distance(pos.xy, uClick.xy);
    float t = uTime - uClickTime;
    
    float rippleIntensity = 0.0;

    if (t > 0.0) {
      // 1. Slow propagation speed (Meditation pace)
      float speed = 8.0; 
      
      // Current position of the leading edge of the wave
      float front = t * speed;
      
      // Only calculate if the wave has reached this particle
      if (d < front) {
        // Distance "behind" the wavefront
        float distBehind = front - d;
        
        // 2. Generate multiple continuous waves
        // Frequency controls the tightness of the rings
        float frequency = 0.5; 
        float wave = sin(distBehind * frequency);
        
        // 3. Packet Decay: The waves fade out as they get further behind the front
        // This ensures we only see a "few" waves (3-4) instead of infinite ringing
        float packetDecay = exp(-distBehind * 0.25);
        
        // 4. Distance Decay: The whole effect gets weaker as it travels further from center
        float globalDecay = exp(-d * 0.025);
        
        // Only use the positive part of the sine wave for "magnification"
        // This creates distinct rings of expanded particles
        float activation = max(0.0, wave);
        
        // Combine factors
        rippleIntensity = activation * packetDecay * globalDecay;
        
        // Gentle Z-axis lift like a water surface
        pos.z += rippleIntensity * 4.0; 
      }
    }

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    
    // Size attenuation
    // "Gradually weak magnification" - rippleIntensity naturally decays
    // Base size is modified by the wave peak
    float sizeMod = 1.0 + rippleIntensity * 3.0;
    
    // Pass color to fragment
    vColor = aColor;

    // --- Opacity Logic ---
    // Standard: Small=Opaque, Large=Transparent
    float baseOpacity = mix(1.0, 0.5, smoothstep(0.3, 1.5, aScale));
    
    // Glow: During ripple, force opacity towards 1.0 to make the ring "shine"
    vOpacity = mix(baseOpacity, 1.0, rippleIntensity * 0.8);

    gl_PointSize = (aScale * sizeMod) * (80.0 / -mvPosition.z);
    vRipple = rippleIntensity;
    
    gl_Position = projectionMatrix * mvPosition;
  }
`;

// Fragment Shader
// Soft Edge Circle (60% Blur)
const fragmentShader = `
  varying vec3 vColor;
  varying float vOpacity;
  varying float vRipple;

  void main() {
    // Coordinate relative to point center (-0.5 to 0.5)
    vec2 coord = gl_PointCoord - 0.5;
    float dist = length(coord);
    
    // Discard outside circle radius (0.5)
    if (dist > 0.5) discard;

    // 60% Blur Calculation
    // We want the core (0.0 to 0.2) to be solid, and the edge (0.2 to 0.5) to fade out.
    // 0.2 is 40% of the radius, leaving 60% for the gradient blur.
    float alphaShape = 1.0 - smoothstep(0.2, 0.5, dist);

    // Glow Effect: Mix white into color where ripple is active
    // This creates the "light wave" effect
    vec3 finalColor = mix(vColor, vec3(1.0), vRipple * 0.6);

    // Combine base opacity with the shape blur
    gl_FragColor = vec4(finalColor, vOpacity * alphaShape); 
  }
`;

// Increased count to 60,000 for denser field
const PARTICLE_COUNT = 60000;
const BOUNDS = 120;
const BOUNDS_Z = 60;

const EchoParticles: React.FC = () => {
  const mesh = useRef<THREE.Points>(null);
  const { viewport, camera, pointer } = useThree();
  
  const positionsRef = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT * 3));
  const velocitiesRef = useRef<Float32Array>(new Float32Array(PARTICLE_COUNT * 3));
  
  const [initialPositions, scales, randoms, colors] = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const scale = new Float32Array(PARTICLE_COUNT);
    const rnd = new Float32Array(PARTICLE_COUNT);
    const cols = new Float32Array(PARTICLE_COUNT * 3);

    // Clean Pop Palette
    const color1 = new THREE.Color('#9D4EDD'); // Vibrant Orchid
    const color2 = new THREE.Color('#FF99C8'); // Soft Pink
    const color3 = new THREE.Color('#FFD166'); // Golden Yellow

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const x = (Math.random() - 0.5) * BOUNDS * 2.5;
      const y = (Math.random() - 0.5) * BOUNDS * 2.0;
      const z = (Math.random() - 0.5) * BOUNDS_Z;

      pos[i * 3] = x;
      pos[i * 3 + 1] = y;
      pos[i * 3 + 2] = z;

      positionsRef.current[i * 3] = x;
      positionsRef.current[i * 3 + 1] = y;
      positionsRef.current[i * 3 + 2] = z;

      velocitiesRef.current[i * 3] = 0;
      velocitiesRef.current[i * 3 + 1] = 0;
      velocitiesRef.current[i * 3 + 2] = 0;

      scale[i] = Math.random() * 1.5 + 0.3; 
      rnd[i] = Math.random();

      // Color Mixing Logic: 60% Orchid, 30% Pink, 10% Yellow
      const r = Math.random();
      let c;
      if (r < 0.6) c = color1;
      else if (r < 0.9) c = color2;
      else c = color3;

      cols[i * 3] = c.r;
      cols[i * 3 + 1] = c.g;
      cols[i * 3 + 2] = c.b;
    }
    return [pos, scale, rnd, cols];
  }, []);

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uClick: { value: new THREE.Vector3(0, 0, 0) },
    uClickTime: { value: -1000 },
  }), []);

  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth) * 2 - 1;
      const y = -(e.clientY / window.innerHeight) * 2 + 1;

      raycaster.setFromCamera(new THREE.Vector2(x, y), camera);
      const planeZ = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
      const target = new THREE.Vector3();
      const intersection = raycaster.ray.intersectPlane(planeZ, target);

      if (intersection) {
        uniforms.uClick.value.copy(intersection);
        // Reset the wave timer
        uniforms.uClickTime.value = uniforms.uTime.value;
      }
    };

    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [camera, raycaster, uniforms]);


  useFrame((state) => {
    const { clock } = state;
    const time = clock.getElapsedTime();
    uniforms.uTime.value = time;

    const mouseX = (pointer.x * viewport.width) / 1.5; 
    const mouseY = (pointer.y * viewport.height) / 1.5;

    const positions = mesh.current!.geometry.attributes.position.array as Float32Array;
    const vels = velocitiesRef.current;
    
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      let px = positions[i3];
      let py = positions[i3 + 1];
      let pz = positions[i3 + 2];

      // Physics: Extremely slow fluid drift (Reduced 3x)
      const noiseFreq = 0.05; 
      const noiseAmp = 0.0001; 
      
      const nX = Math.sin(time * noiseFreq + py * 0.05 + pz * 0.05) * noiseAmp;
      const nY = Math.cos(time * noiseFreq * 0.9 + px * 0.05 + pz * 0.05) * noiseAmp;
      const nZ = Math.sin(time * noiseFreq * 0.8 + px * 0.05 + py * 0.05) * noiseAmp;

      vels[i3] += nX;
      vels[i3 + 1] += nY;
      vels[i3 + 2] += nZ;

      const dx = mouseX - px;
      const dy = mouseY - py;
      const dz = -pz; 
      
      const distSq = dx*dx + dy*dy + dz*dz;
      
      // Anti-Clumping with weaker force 
      if (distSq < 2000) { 
        const force = 0.0000007;
        vels[i3] += dx * force;
        vels[i3 + 1] += dy * force;
        vels[i3 + 2] += dz * force;
      }

      const drag = 0.93; 
      vels[i3] *= drag;
      vels[i3 + 1] *= drag;
      vels[i3 + 2] *= drag;

      positions[i3] += vels[i3];
      positions[i3 + 1] += vels[i3 + 1];
      positions[i3 + 2] += vels[i3 + 2];
      
      // Boundary check - wrap around
      if (positions[i3] > BOUNDS * 1.25) positions[i3] = -BOUNDS * 1.25;
      if (positions[i3] < -BOUNDS * 1.25) positions[i3] = BOUNDS * 1.25;
      
      if (positions[i3 + 1] > BOUNDS) positions[i3 + 1] = -BOUNDS;
      if (positions[i3 + 1] < -BOUNDS) positions[i3 + 1] = BOUNDS;
      
      if (positions[i3 + 2] > BOUNDS_Z) vels[i3 + 2] -= 0.001;
      if (positions[i3 + 2] < -BOUNDS_Z) vels[i3 + 2] += 0.001;
    }

    mesh.current!.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={mesh}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={initialPositions.length / 3}
          array={initialPositions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-aScale"
          count={scales.length}
          array={scales}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aRandom"
          count={randoms.length}
          array={randoms}
          itemSize={1}
        />
        <bufferAttribute
          attach="attributes-aColor"
          count={colors.length}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <shaderMaterial
        vertexShader={vertexShader}
        fragmentShader={fragmentShader}
        uniforms={uniforms}
        transparent={true}
        depthWrite={false}
        blending={THREE.NormalBlending}
      />
    </points>
  );
};

export default EchoParticles;