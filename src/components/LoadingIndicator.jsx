import React from 'react';

const LoadingIndicator = ({ progress = 0, message = '加载中...' }) => {
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        zIndex: 100
      }}
    >
      <div
        style={{
          width: '60px',
          height: '60px',
          border: '3px solid rgba(255, 255, 255, 0.2)',
          borderTopColor: 'white',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginBottom: '20px'
        }}
      />
      
      <p
        style={{
          color: 'white',
          fontSize: '16px',
          fontWeight: 500,
          marginBottom: '16px',
          textShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}
      >
        {message}
      </p>
      
      <div
        style={{
          width: '200px',
          height: '4px',
          background: 'rgba(255, 255, 255, 0.2)',
          borderRadius: '2px',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            width: `${progress}%`,
            height: '100%',
            background: 'white',
            borderRadius: '2px',
            transition: 'width 0.3s ease',
            boxShadow: '0 0 10px rgba(255, 255, 255, 0.5)'
          }}
        />
      </div>
      
      <p
        style={{
          color: 'rgba(255, 255, 255, 0.8)',
          fontSize: '12px',
          marginTop: '8px'
        }}
      >
        {Math.round(progress)}%
      </p>
      
      <style>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );
};

export const InitialLoading = () => (
  <LoadingIndicator progress={0} message="初始化中..." />
);

export const ModelLoading = ({ progress = 0 }) => (
  <LoadingIndicator progress={progress} message="加载 3D 模型..." />
);

export const SkeletonLoading = () => (
  <div
    style={{
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      zIndex: 100
    }}
  />
);

export default LoadingIndicator;
