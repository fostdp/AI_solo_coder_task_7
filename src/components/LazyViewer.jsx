import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import LoadingIndicator, { InitialLoading, ModelLoading } from './LoadingIndicator';

const LazyViewerComponent = lazy(() => {
  return new Promise((resolve) => {
    if (requestIdleCallback) {
      requestIdleCallback(() => {
        import('./Viewer').then(resolve);
      });
    } else {
      setTimeout(() => {
        import('./Viewer').then(resolve);
      }, 0);
    }
  });
});

const preloadViewer = () => {
  import('./Viewer');
};

const LazyViewer = ({
  materialColor,
  hotspots,
  activeHotspot,
  onHotspotClick,
  autoRotate,
  useIntersectionObserver = true,
  preloadDelay = 200
}) => {
  const [shouldLoad, setShouldLoad] = useState(!useIntersectionObserver);
  const [isLoading, setIsLoading] = useState(false);
  const [loadProgress, setLoadProgress] = useState(0);
  const containerRef = useRef(null);

  useEffect(() => {
    if (!useIntersectionObserver) {
      const timer = setTimeout(() => {
        setIsLoading(true);
      }, 50);
      return () => clearTimeout(timer);
    }

    let observer = null;

    const startLoading = () => {
      setIsLoading(true);
      if (observer && containerRef.current) {
        observer.unobserve(containerRef.current);
      }
    };

    if (useIntersectionObserver && typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              startLoading();
            }
          });
        },
        {
          threshold: 0.1,
          rootMargin: '100px'
        }
      );

      if (containerRef.current) {
        observer.observe(containerRef.current);
      }
    } else {
      const timer = setTimeout(startLoading, preloadDelay);
      return () => clearTimeout(timer);
    }

    return () => {
      if (observer) {
        observer.disconnect();
      }
    };
  }, [useIntersectionObserver, preloadDelay]);

  useEffect(() => {
    if (isLoading) {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 20;
        if (progress > 95) {
          progress = 95;
          clearInterval(interval);
        }
        setLoadProgress(progress);
      }, 100);

      return () => clearInterval(interval);
    }
  }, [isLoading]);

  return (
    <div
      ref={containerRef}
      style={{
        width: '100%',
        height: '100%',
        position: 'relative'
      }}
    >
      {!isLoading ? (
        <Suspense fallback={<InitialLoading />}>
          <div style={{ width: '100%', height: '100%' }} />
        </Suspense>
      ) : (
        <Suspense fallback={<ModelLoading progress={loadProgress} />}>
          <LazyViewerComponent
            materialColor={materialColor}
            hotspots={hotspots}
            activeHotspot={activeHotspot}
            onHotspotClick={onHotspotClick}
            autoRotate={autoRotate}
          />
        </Suspense>
      )}
    </div>
  );
};

export { preloadViewer, LazyViewerComponent };
export default LazyViewer;
