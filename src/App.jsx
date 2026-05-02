import React, { useState, useEffect, useCallback } from 'react';

const App = () => {
  const [materialColor, setMaterialColor] = useState('#4f46e5');
  const [activeHotspot, setActiveHotspot] = useState(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [is3DLoaded, setIs3DLoaded] = useState(false);
  const [is3DLoading, setIs3DLoading] = useState(false);
  const [ViewerComponent, setViewerComponent] = useState(null);
  const [loadingProgress, setLoadingProgress] = useState(0);

  const hotspots = [
    {
      position: [0, 1.5, 1.5],
      title: '顶部设计',
      description: '采用高精度CNC工艺打造，表面经阳极氧化处理，手感细腻丝滑。',
      color: '#ef4444'
    },
    {
      position: [1.5, 0, 1.5],
      title: '侧面接口',
      description: '配备最新USB-C接口，支持100W快充和40Gbps数据传输。',
      color: '#3b82f6'
    },
    {
      position: [-1.5, 0, 1.5],
      title: 'LED指示灯',
      description: '智能呼吸灯设计，可通过颜色变化直观了解设备状态。',
      color: '#10b981'
    },
    {
      position: [0, -1.5, 1.5],
      title: '底部散热',
      description: '专利散热系统，高效导热材料配合优化风道设计。',
      color: '#f59e0b'
    }
  ];

  const colorOptions = [
    { name: '优雅紫', color: '#4f46e5' },
    { name: '深空灰', color: '#374151' },
    { name: '天空蓝', color: '#0ea5e9' },
    { name: '珊瑚粉', color: '#ec4899' },
    { name: '薄荷绿', color: '#10b981' },
    { name: '活力橙', color: '#f97316' }
  ];

  const load3DViewer = useCallback(async () => {
    if (is3DLoaded || is3DLoading) return;

    setIs3DLoading(true);
    setLoadingProgress(10);

    let progress = 10;
    const progressInterval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress > 90) {
        progress = 90;
        clearInterval(progressInterval);
      }
      setLoadingProgress(progress);
    }, 200);

    try {
      const module = await import('./components/LazyViewer');
      clearInterval(progressInterval);
      setLoadingProgress(100);
      
      setTimeout(() => {
        setViewerComponent(() => module.default);
        setIs3DLoaded(true);
        setIs3DLoading(false);
      }, 300);
    } catch (error) {
      clearInterval(progressInterval);
      console.error('Failed to load 3D viewer:', error);
      setIs3DLoading(false);
    }
  }, [is3DLoaded, is3DLoading]);

  useEffect(() => {
    const timer = setTimeout(() => {
      load3DViewer();
    }, 2000);

    return () => clearTimeout(timer);
  }, [load3DViewer]);

  const handleHotspotClick = (index) => {
    setActiveHotspot(activeHotspot === index ? null : index);
    if (activeHotspot !== index) {
      setAutoRotate(false);
    }
  };

  const handleColorChange = (color) => {
    setMaterialColor(color);
  };

  const renderSkeleton = () => (
    <div
      style={{
        width: '100%',
        height: '100%',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div
        style={{
          width: '80px',
          height: '80px',
          border: '3px solid rgba(255, 255, 255, 0.2)',
          borderTopColor: 'white',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          marginBottom: '24px'
        }}
      />
      
      <p
        style={{
          color: 'white',
          fontSize: '18px',
          fontWeight: 500,
          marginBottom: '16px'
        }}
      >
        {is3DLoading ? '加载 3D 场景中...' : '准备就绪'}
      </p>
      
      {is3DLoading && (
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
              width: `${loadingProgress}%`,
              height: '100%',
              background: 'white',
              borderRadius: '2px',
              transition: 'width 0.3s ease'
            }}
          />
        </div>
      )}
      
      {!is3DLoading && !is3DLoaded && (
        <button
          onClick={load3DViewer}
          style={{
            marginTop: '24px',
            padding: '12px 32px',
            borderRadius: '8px',
            border: 'none',
            background: 'rgba(255, 255, 255, 0.2)',
            color: 'white',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            backdropFilter: 'blur(10px)',
            transition: 'all 0.2s ease'
          }}
        >
          立即加载 3D 场景
        </button>
      )}
      
      <style>{`
        @keyframes spin {
          to {
            transform: rotate(360deg);
          }
        }
      `}</style>
    </div>
  );

  return (
    <div 
      style={{
        width: '100vw',
        height: '100vh',
        position: 'relative',
        overflow: 'hidden',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif'
      }}
    >
      {is3DLoaded && ViewerComponent ? (
        <React.Suspense fallback={renderSkeleton()}>
          <ViewerComponent
            materialColor={materialColor}
            hotspots={hotspots}
            activeHotspot={activeHotspot}
            onHotspotClick={handleHotspotClick}
            autoRotate={autoRotate}
            useIntersectionObserver={false}
          />
        </React.Suspense>
      ) : (
        renderSkeleton()
      )}
      
      <div 
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          padding: '24px',
          zIndex: 10,
          pointerEvents: 'none'
        }}
      >
        <h1 
          style={{
            margin: 0,
            fontSize: '28px',
            fontWeight: 700,
            color: 'white',
            textShadow: '0 2px 10px rgba(0, 0, 0, 0.2)',
            animation: 'fadeIn 0.5s ease-out'
          }}
        >
          3D 产品展示
        </h1>
        <p 
          style={{
            margin: '8px 0 0 0',
            fontSize: '14px',
            color: 'rgba(255, 255, 255, 0.8)',
            textShadow: '0 1px 4px rgba(0, 0, 0, 0.15)',
            animation: 'fadeIn 0.5s ease-out 0.1s both'
          }}
        >
          鼠标拖动旋转 · 滚轮缩放 · 点击热点查看详情
        </p>
      </div>
      
      <div 
        style={{
          position: 'absolute',
          right: '24px',
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 10,
          background: 'rgba(255, 255, 255, 0.95)',
          borderRadius: '16px',
          padding: '20px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
          minWidth: '240px',
          animation: 'fadeIn 0.5s ease-out'
        }}
      >
        <h3 
          style={{
            margin: '0 0 16px 0',
            fontSize: '16px',
            fontWeight: 600,
            color: '#1f2937'
          }}
        >
          材质颜色
        </h3>
        
        <div 
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px'
          }}
        >
          {colorOptions.map((option, index) => (
            <button
              key={index}
              onClick={() => handleColorChange(option.color)}
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '12px',
                border: materialColor === option.color 
                  ? '3px solid #1f2937' 
                  : '2px solid #e5e7eb',
                background: option.color,
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                transform: materialColor === option.color ? 'scale(1.1)' : 'scale(1)',
                boxShadow: materialColor === option.color 
                  ? '0 4px 12px rgba(0, 0, 0, 0.2)' 
                  : '0 2px 4px rgba(0, 0, 0, 0.05)'
              }}
              title={option.name}
            />
          ))}
        </div>
        
        <div 
          style={{
            marginTop: '20px',
            paddingTop: '16px',
            borderTop: '1px solid #e5e7eb'
          }}
        >
          <h3 
            style={{
              margin: '0 0 16px 0',
              fontSize: '16px',
              fontWeight: 600,
              color: '#1f2937'
            }}
          >
            热点信息
          </h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {hotspots.map((hotspot, index) => (
              <button
                key={index}
                onClick={() => handleHotspotClick(index)}
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  border: 'none',
                  background: activeHotspot === index 
                    ? '#4f46e5' 
                    : '#f3f4f6',
                  color: activeHotspot === index ? 'white' : '#374151',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '13px',
                  fontWeight: 500,
                  transition: 'all 0.2s ease'
                }}
              >
                {hotspot.title}
              </button>
            ))}
          </div>
        </div>
        
        <button
          onClick={() => setAutoRotate(!autoRotate)}
          style={{
            width: '100%',
            marginTop: '20px',
            padding: '12px',
            borderRadius: '8px',
            border: 'none',
            background: autoRotate ? '#10b981' : '#6b7280',
            color: 'white',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            transition: 'all 0.2s ease'
          }}
        >
          {autoRotate ? '🔄 自动旋转中' : '⏸️ 暂停旋转'}
        </button>
      </div>
      
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  );
};

export default App;
