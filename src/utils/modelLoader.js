import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

export const loadModel = (url, onProgress = () => {}) => {
  return new Promise((resolve, reject) => {
    const loader = new GLTFLoader();
    
    loader.load(
      url,
      (gltf) => {
        const model = gltf.scene;
        
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
            
            if (child.material) {
              child.material.needsUpdate = true;
            }
          }
        });
        
        resolve(model);
      },
      (progressEvent) => {
        const progress = progressEvent.loaded / progressEvent.total;
        onProgress(progress);
      },
      (error) => {
        reject(error);
      }
    );
  });
};

export const createSampleModel = () => {
  const group = new THREE.Group();
  
  const boxGeometry = new THREE.BoxGeometry(2, 2, 2);
  const boxMaterial = new THREE.MeshStandardMaterial({
    color: 0x4f46e5,
    metalness: 0.3,
    roughness: 0.7
  });
  const box = new THREE.Mesh(boxGeometry, boxMaterial);
  box.name = 'mainProduct';
  group.add(box);
  
  const torusGeometry = new THREE.TorusGeometry(1.5, 0.2, 16, 100);
  const torusMaterial = new THREE.MeshStandardMaterial({
    color: 0x06b6d4,
    metalness: 0.5,
    roughness: 0.5
  });
  const torus = new THREE.Mesh(torusGeometry, torusMaterial);
  torus.position.y = 0;
  torus.rotation.x = Math.PI / 2;
  torus.name = 'decorationRing';
  group.add(torus);
  
  const sphereGeometry = new THREE.SphereGeometry(0.4, 32, 32);
  const sphereMaterial = new THREE.MeshStandardMaterial({
    color: 0xf59e0b,
    metalness: 0.8,
    roughness: 0.2
  });
  const sphere1 = new THREE.Mesh(sphereGeometry, sphereMaterial);
  sphere1.position.set(1.5, 1.5, 0);
  sphere1.name = 'detailSphere1';
  group.add(sphere1);
  
  const sphere2 = new THREE.Mesh(sphereGeometry, sphereMaterial);
  sphere2.position.set(-1.5, -1.5, 0);
  sphere2.name = 'detailSphere2';
  group.add(sphere2);
  
  return group;
};
