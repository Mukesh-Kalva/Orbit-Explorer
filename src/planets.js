import * as THREE from 'three';
const loader = new THREE.TextureLoader();

export function createPlanet(size, distance, speed, textureFile, options = {}) {
  const geometry = new THREE.SphereGeometry(size, 32, 32);
  const texture = loader.load(`/textures/${textureFile}`);
  const material = new THREE.MeshStandardMaterial({
    map: texture,
    metalness: 0.1,
    roughness: 0.8,
    emissive: new THREE.Color(0x222222),
    emissiveIntensity: 0.3
  });

  const mesh = new THREE.Mesh(geometry, material);

  // Add rings if specified
  if (options.ringTexture) {
    const ringTexture = loader.load(`/textures/${options.ringTexture}`);
    const ringGeometry = new THREE.RingGeometry(options.ringInnerRadius, options.ringOuterRadius, 64);
    const ringMaterial = new THREE.MeshStandardMaterial({
      map: ringTexture,
      side: THREE.DoubleSide,
      transparent: true
    });
    const ringMesh = new THREE.Mesh(ringGeometry, ringMaterial);
    ringMesh.rotation.x = -Math.PI / 2;
    mesh.add(ringMesh);
  }

  return { mesh, distance, speed, angle: 0 };
}
