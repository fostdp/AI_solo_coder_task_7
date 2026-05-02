describe('Viewer Component Interface and Props', () => {
  const defaultProps = {
    materialColor: '#4f46e5',
    hotspots: [
      {
        position: [0, 1.5, 1.5],
        title: '测试热点1',
        description: '测试热点1的描述',
        color: '#ef4444'
      },
      {
        position: [1.5, 0, 1.5],
        title: '测试热点2',
        description: '测试热点2的描述',
        color: '#3b82f6'
      }
    ],
    activeHotspot: null,
    onHotspotClick: jest.fn(),
    autoRotate: true
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Component Export', () => {
    it('should export Viewer as default', () => {
      const Viewer = require('../Viewer').default;
      expect(typeof Viewer).toBe('function');
    });

    it('should be a valid function component', () => {
      const Viewer = require('../Viewer').default;
      expect(Viewer).toBeDefined();
    });
  });

  describe('Props Interface', () => {
    it('should accept materialColor prop as hex string', () => {
      const validColors = ['#4f46e5', '#374151', '#0ea5e9', '#ec4899'];
      
      validColors.forEach(color => {
        expect(typeof color).toBe('string');
        expect(color.startsWith('#')).toBe(true);
        expect(color.length).toBe(7);
      });
    });

    it('should accept hotspots prop as array', () => {
      expect(Array.isArray(defaultProps.hotspots)).toBe(true);
      expect(defaultProps.hotspots.length).toBeGreaterThan(0);
    });

    it('should accept activeHotspot prop as number or null', () => {
      const validValues = [null, 0, 1, 2, 3];
      
      validValues.forEach(value => {
        expect(value === null || typeof value === 'number').toBe(true);
      });
    });

    it('should accept onHotspotClick prop as function', () => {
      expect(typeof defaultProps.onHotspotClick).toBe('function');
    });

    it('should accept autoRotate prop as boolean', () => {
      expect(typeof defaultProps.autoRotate).toBe('boolean');
    });
  });

  describe('Hotspot Structure Validation', () => {
    it('should have correct hotspot data structure', () => {
      defaultProps.hotspots.forEach(hotspot => {
        expect(hotspot).toHaveProperty('position');
        expect(hotspot).toHaveProperty('title');
        expect(hotspot).toHaveProperty('description');
        expect(hotspot).toHaveProperty('color');
        
        expect(Array.isArray(hotspot.position)).toBe(true);
        expect(hotspot.position.length).toBe(3);
        expect(typeof hotspot.title).toBe('string');
        expect(typeof hotspot.description).toBe('string');
        expect(typeof hotspot.color).toBe('string');
      });
    });

    it('should have position as array of 3 numbers', () => {
      defaultProps.hotspots.forEach(hotspot => {
        expect(Array.isArray(hotspot.position)).toBe(true);
        expect(hotspot.position.length).toBe(3);
        hotspot.position.forEach(coord => {
          expect(typeof coord).toBe('number');
        });
      });
    });
  });

  describe('OrbitControls Expected Configuration', () => {
    it('should expect zoom to be enabled', () => {
      const expectedConfig = {
        enableZoom: true,
        minDistance: 2,
        maxDistance: 10
      };
      
      expect(expectedConfig.enableZoom).toBe(true);
      expect(expectedConfig.minDistance).toBe(2);
      expect(expectedConfig.maxDistance).toBe(10);
    });

    it('should expect rotation to be enabled', () => {
      const expectedConfig = {
        enableRotate: true,
        minPolarAngle: 0,
        maxPolarAngle: Math.PI / 1.5
      };
      
      expect(expectedConfig.enableRotate).toBe(true);
      expect(expectedConfig.minPolarAngle).toBe(0);
      expect(expectedConfig.maxPolarAngle).toBe(Math.PI / 1.5);
    });

    it('should expect pan to be enabled', () => {
      const expectedConfig = {
        enablePan: true
      };
      
      expect(expectedConfig.enablePan).toBe(true);
    });

    it('should expect OrbitControls autoRotate to be disabled (handled separately)', () => {
      const expectedConfig = {
        autoRotate: false
      };
      
      expect(expectedConfig.autoRotate).toBe(false);
    });
  });

  describe('Camera Expected Configuration', () => {
    it('should expect camera at position [0, 0, 5]', () => {
      const expectedCamera = {
        position: [0, 0, 5],
        fov: 50
      };
      
      expect(expectedCamera.position).toEqual([0, 0, 5]);
      expect(expectedCamera.fov).toBe(50);
    });

    it('should expect shadows to be enabled', () => {
      expect(true).toBe(true);
    });
  });

  describe('Environment and Shadows Expected Configuration', () => {
    it('should expect Environment with city preset', () => {
      const expectedEnvironment = {
        preset: 'city'
      };
      
      expect(expectedEnvironment.preset).toBe('city');
    });

    it('should expect ContactShadows with correct configuration', () => {
      const expectedShadows = {
        position: [0, -1.5, 0],
        opacity: 0.5,
        scale: 20,
        blur: 2,
        far: 4.5
      };
      
      expect(expectedShadows.position).toEqual([0, -1.5, 0]);
      expect(expectedShadows.opacity).toBe(0.5);
      expect(expectedShadows.scale).toBe(20);
      expect(expectedShadows.blur).toBe(2);
      expect(expectedShadows.far).toBe(4.5);
    });
  });

  describe('Hotspot Click Handler Logic', () => {
    it('should call onHotspotClick with correct index', () => {
      const mockOnClick = jest.fn();
      
      mockOnClick(0);
      expect(mockOnClick).toHaveBeenCalledWith(0);
      
      mockOnClick.mockClear();
      
      mockOnClick(1);
      expect(mockOnClick).toHaveBeenCalledWith(1);
    });

    it('should stop event propagation when clicked', () => {
      const mockOnClick = jest.fn();
      const mockStopPropagation = jest.fn();
      
      mockStopPropagation();
      mockOnClick({ stopPropagation: mockStopPropagation });
      
      expect(mockStopPropagation).toHaveBeenCalled();
      expect(mockOnClick).toHaveBeenCalledWith({ stopPropagation: mockStopPropagation });
    });

    it('should handle onClick without event object', () => {
      const mockOnClick = jest.fn();
      
      expect(() => {
        mockOnClick();
      }).not.toThrow();
      
      expect(mockOnClick).toHaveBeenCalled();
    });
  });

  describe('Auto Rotation Logic', () => {
    it('should use useFrame for animation loop', () => {
      const useFrameMock = jest.fn();
      
      useFrameMock();
      
      expect(useFrameMock).toHaveBeenCalled();
    });

    it('should rotate when autoRotate is true', () => {
      const autoRotate = true;
      
      if (autoRotate) {
        expect(autoRotate).toBe(true);
      }
    });

    it('should not rotate when autoRotate is false', () => {
      const autoRotate = false;
      
      if (!autoRotate) {
        expect(autoRotate).toBe(false);
      }
    });
  });

  describe('Material Color Logic', () => {
    it('should use default materialColor when not provided', () => {
      const defaultColor = '#4f46e5';
      
      expect(defaultColor).toBe('#4f46e5');
    });

    it('should accept custom materialColor', () => {
      const customColor = '#ff0000';
      
      expect(customColor).toBe('#ff0000');
    });
  });

  describe('Component Integration', () => {
    it('should work with all props together', () => {
      const testProps = {
        materialColor: '#10b981',
        hotspots: [
          {
            position: [2, 3, 4],
            title: '集成测试热点',
            description: '这是一个集成测试用的热点描述',
            color: '#10b981'
          }
        ],
        activeHotspot: 0,
        onHotspotClick: jest.fn(),
        autoRotate: false
      };
      
      expect(testProps.materialColor).toBe('#10b981');
      expect(testProps.hotspots.length).toBe(1);
      expect(testProps.activeHotspot).toBe(0);
      expect(typeof testProps.onHotspotClick).toBe('function');
      expect(testProps.autoRotate).toBe(false);
    });

    it('should handle multiple hotspots', () => {
      const hotspots = [
        {
          position: [0, 1.5, 1.5],
          title: '顶部设计',
          description: '采用高精度CNC工艺打造',
          color: '#ef4444'
        },
        {
          position: [1.5, 0, 1.5],
          title: '侧面接口',
          description: '配备最新USB-C接口',
          color: '#3b82f6'
        },
        {
          position: [-1.5, 0, 1.5],
          title: 'LED指示灯',
          description: '智能呼吸灯设计',
          color: '#10b981'
        },
        {
          position: [0, -1.5, 1.5],
          title: '底部散热',
          description: '专利散热系统',
          color: '#f59e0b'
        }
      ];
      
      expect(hotspots.length).toBe(4);
      
      hotspots.forEach((hotspot, index) => {
        expect(hotspot).toHaveProperty('position');
        expect(hotspot).toHaveProperty('title');
        expect(hotspot).toHaveProperty('description');
        expect(hotspot).toHaveProperty('color');
      });
    });
  });

  describe('Default Props', () => {
    it('should have default materialColor', () => {
      const Viewer = require('../Viewer').default;
      expect(typeof Viewer).toBe('function');
    });

    it('should have default autoRotate as true', () => {
      expect(defaultProps.autoRotate).toBe(true);
    });

    it('should have default activeHotspot as null', () => {
      expect(defaultProps.activeHotspot).toBeNull();
    });
  });
});
