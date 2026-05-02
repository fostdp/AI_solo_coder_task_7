import React, { useState, useRef, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Environment, ContactShadows } from '@react-three/drei';
import * as THREE from 'three';
import { createSampleModel } from '../utils/modelLoader';
import Hotspot from './Hotspot';

const ProductModel = ({ 
  materialColor, 
  hotspots, 
  activeHotspot, 
  onHotspotClick,
  autoRotate = true
}) => {
  const groupRef = useRef();
  const modelRef = useRef();
  
  useEffect(() => {
    if (!modelRef.current) {
      const model = createSampleModel();
      modelRef.current = model;
      
      if (groupRef.current) {
        groupRef.current.add(model);
      }
    }
  }, []);
  
  useEffect(() => {
    if (modelRef.current) {
      modelRef.current.traverse((child) => {
        if (child.isMesh && child.material) {
          if (child.name === 'mainProduct') {
            child.material.color.set(materialColor);
          }
        }
      });
    }
  }, [materialColor]);
  
  useFrame((state, delta) => {
    if (groupRef.current && autoRotate) {
      groupRef.current.rotation.y += delta * 0.2;
    }
  });
  
  return (
    <group ref={groupRef}>
      {hotspots.map((hotspot, index) => (
        <Hotspot
          key={index}
          position={hotspot.position}
          title={hotspot.title}
          description={hotspot.description}
          color={hotspot.color || '#ef4444'}
          isActive={activeHotspot === index}
          onClick={(e) => {
            if (e) e.stopPropagation();
            onHotspotClick(index);
          }}
        />
      ))}
    </group>
  );
};

const Scene = ({ 
  materialColor, 
  hotspots, 
  activeHotspot, 
  onHotspotClick,
  autoRotate
}) => {
  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight
        position={[10, 10, 5]}
        intensity={1}
        castShadow
      />
      <directionalLight
        position={[-10, 5, -10]}
        intensity={0.5}
      />
      <pointLight position={[0, 10, 0]} intensity={0.5} />
      
      <ProductModel
        materialColor={materialColor}
        hotspots={hotspots}
        activeHotspot={activeHotspot}
        onHotspotClick={onHotspotClick}
        autoRotate={autoRotate}
      />
      
      <ContactShadows
        position={[0, -1.5, 0]}
        opacity={0.5}
        scale={20}
        blur={2}
        far={4.5}
      />
      
      <Environment preset="city" />
      
      <OrbitControls
        enablePan={true}
        enableZoom={true}
        enableRotate={true}
        minDistance={2}
        maxDistance={10}
        minPolarAngle={0}
        maxPolarAngle={Math.PI / 1.5}
        autoRotate={false}
      />
    </>
  );
};

const Viewer = ({ 
  materialColor = '#4f46e5',
  hotspots = [],
  activeHotspot,
  onHotspotClick,
  autoRotate = true
}) => {
  return (
    <div 
      style={{
        width: '100%',
        height: '100%',
        position: 'relative'
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 5], fov: 50 }}
        shadows
        style={{
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}
      >
        <Scene
          materialColor={materialColor}
          hotspots={hotspots}
          activeHotspot={activeHotspot}
          onHotspotClick={onHotspotClick}
          autoRotate={autoRotate}
        />
      </Canvas>
    </div>
  );
};

export default Viewer;
