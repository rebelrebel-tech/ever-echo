import * as THREE from 'three';

export interface ParticleData {
  positions: Float32Array;
  velocities: Float32Array;
  randomValues: Float32Array;
  sizes: Float32Array;
}

export interface Uniforms {
  uTime: { value: number };
  uClick: { value: THREE.Vector3 };
  uClickTime: { value: number };
  uColor: { value: THREE.Color };
}