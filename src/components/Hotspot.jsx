import React, { useState, useCallback } from 'react';
import { Html } from '@react-three/drei';
import * as THREE from 'three';

const Hotspot = ({ 
  position, 
  title, 
  description, 
  isActive, 
  onClick,
  color = '#ef4444',
  size = 0.15
}) => {
  const [hovered, setHovered] = useState(false);

  const handleClick = useCallback((e) => {
    if (e) {
      e.stopPropagation();
    }
    if (onClick) {
      onClick(e);
    }
  }, [onClick]);

  const handlePointerOver = useCallback(() => {
    setHovered(true);
  }, []);

  const handlePointerOut = useCallback(() => {
    setHovered(false);
  }, []);

  const hitSize = size * 2;

  return (
    <group position={position}>
      <mesh
        position={[0, 0, 0]}
        onClick={handleClick}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
      >
        <sphereGeometry args={[hitSize, 16, 16]} />
        <meshBasicMaterial
          color={color}
          transparent
          opacity={0}
          side={THREE.DoubleSide}
        />
      </mesh>

      <mesh>
        <sphereGeometry args={[size, 32, 32]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={hovered || isActive ? 0.8 : 0.3}
          transparent
          opacity={0.9}
        />
      </mesh>
      
      {hovered && (
        <mesh>
          <sphereGeometry args={[size * 1.5, 32, 32]} />
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.3}
            wireframe
          />
        </mesh>
      )}
      
      {isActive && (
        <Html
          center
          distanceFactor={15}
          zIndexRange={[1000, 0]}
          style={{
            pointerEvents: 'auto',
            transform: 'translate(-50%, -50%)'
          }}
          as="div"
        >
          <div 
            className="hotspot-info"
            onClick={(e) => e.stopPropagation()}
            onTouchStart={(e) => e.stopPropagation()}
            style={{
              background: 'rgba(255, 255, 255, 0.98)',
              borderRadius: '12px',
              padding: '16px 20px',
              minWidth: '200px',
              maxWidth: '280px',
              boxShadow: '0 10px 40px rgba(0, 0, 0, 0.15)',
              border: '1px solid #e5e7eb',
              animation: 'fadeIn 0.3s ease-out',
              backdropFilter: 'blur(10px)',
              touchAction: 'manipulation'
            }}
          >
            <h3 
              style={{
                margin: '0 0 8px 0',
                fontSize: '16px',
                fontWeight: '600',
                color: '#1f2937',
                WebkitTapHighlightColor: 'transparent'
              }}
            >
              {title}
            </h3>
            <p 
              style={{
                margin: '0',
                fontSize: '14px',
                color: '#6b7280',
                lineHeight: '1.5'
              }}
            >
              {description}
            </p>
            <button
              onClick={handleClick}
              onTouchEnd={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleClick(e);
              }}
              style={{
                marginTop: '12px',
                padding: '8px 20px',
                background: '#4f46e5',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '500',
                WebkitTapHighlightColor: 'transparent',
                touchAction: 'manipulation',
                minHeight: '44px'
              }}
            >
              关闭
            </button>
          </div>
        </Html>
      )}
    </group>
  );
};

export default Hotspot;
