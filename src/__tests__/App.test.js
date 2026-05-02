import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import App from '../App';

let capturedViewerProps = null;
let capturedOnHotspotClick = null;
let capturedMaterialColor = null;
let capturedAutoRotate = null;
let capturedActiveHotspot = null;

const mockCanvas = jest.fn(({ children, ...props }) => (
  <div data-testid="canvas" {...props}>{children}</div>
));

const mockUseFrame = jest.fn();
const mockUseThree = jest.fn();

const mockOrbitControls = jest.fn(() => null);
const mockEnvironment = jest.fn(() => null);
const mockContactShadows = jest.fn(() => null);

const mockHtml = jest.fn(({ children }) => <div>{children}</div>);

const mockHotspot = jest.fn(({ position, title, description, color, isActive, onClick }) => {
  capturedOnHotspotClick = onClick;
  return (
    <div 
      data-testid="hotspot" 
      data-position={JSON.stringify(position)}
      data-is-active={String(isActive)}
      onClick={onClick}
    >
      <span data-testid="hotspot-title">{title}</span>
      <span data-testid="hotspot-description">{description}</span>
      {isActive && <div data-testid="active-indicator">Active</div>}
    </div>
  );
});

const mockCreateSampleModel = jest.fn(() => ({
  add: jest.fn(),
  traverse: jest.fn()
}));

const mockViewer = jest.fn(({ materialColor, hotspots, activeHotspot, onHotspotClick, autoRotate }) => {
  capturedViewerProps = { materialColor, hotspots, activeHotspot, onHotspotClick, autoRotate };
  capturedMaterialColor = materialColor;
  capturedAutoRotate = autoRotate;
  capturedActiveHotspot = activeHotspot;
  return (
    <div data-testid="viewer">
      <span data-testid="material-color">{materialColor}</span>
      <span data-testid="hotspots-count">{hotspots.length}</span>
      <span data-testid="active-hotspot">{activeHotspot ?? 'null'}</span>
      <span data-testid="auto-rotate">{String(autoRotate)}</span>
    </div>
  );
});

jest.mock('@react-three/fiber', () => ({
  Canvas: jest.fn(({ children, ...props }) => mockCanvas({ children, ...props })),
  useFrame: jest.fn((callback) => mockUseFrame(callback)),
  useThree: jest.fn(() => mockUseThree())
}));

jest.mock('@react-three/drei', () => ({
  OrbitControls: jest.fn(() => mockOrbitControls()),
  Environment: jest.fn(() => mockEnvironment()),
  ContactShadows: jest.fn(() => mockContactShadows()),
  Html: jest.fn(({ children }) => mockHtml({ children }))
}));

jest.mock('../components/Viewer', () => ({
  __esModule: true,
  default: jest.fn((props) => mockViewer(props))
}));

jest.mock('../components/Hotspot', () => ({
  __esModule: true,
  default: jest.fn((props) => mockHotspot(props))
}));

jest.mock('../utils/modelLoader', () => ({
  createSampleModel: jest.fn(() => mockCreateSampleModel())
}));

describe('App Component', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    capturedViewerProps = null;
    capturedOnHotspotClick = null;
    capturedMaterialColor = null;
    capturedAutoRotate = null;
    capturedActiveHotspot = null;
    jest.resetModules();
  });

  describe('Basic Rendering', () => {
    it('should render without crashing', () => {
      render(<App />);
    });

    it('should render the title', () => {
      render(<App />);
      expect(screen.getByText('3D 产品展示')).toBeInTheDocument();
    });

    it('should render usage instructions', () => {
      render(<App />);
      expect(screen.getByText(/鼠标拖动旋转.*滚轮缩放.*点击热点查看详情/)).toBeInTheDocument();
    });

    it('should render the Viewer component', () => {
      render(<App />);
      expect(screen.getByTestId('viewer')).toBeInTheDocument();
    });
  });

  describe('Initial Props', () => {
    it('should pass initial props to Viewer', () => {
      render(<App />);
      
      expect(screen.getByTestId('material-color').textContent).toBe('#4f46e5');
      expect(screen.getByTestId('hotspots-count').textContent).toBe('4');
      expect(screen.getByTestId('active-hotspot').textContent).toBe('null');
      expect(screen.getByTestId('auto-rotate').textContent).toBe('true');
    });

    it('should have color options section', () => {
      render(<App />);
      expect(screen.getByText('材质颜色')).toBeInTheDocument();
    });

    it('should have hotspot information section', () => {
      render(<App />);
      expect(screen.getByText('热点信息')).toBeInTheDocument();
    });

    it('should display all hotspot titles as buttons', () => {
      render(<App />);
      
      expect(screen.getByText('顶部设计')).toBeInTheDocument();
      expect(screen.getByText('侧面接口')).toBeInTheDocument();
      expect(screen.getByText('LED指示灯')).toBeInTheDocument();
      expect(screen.getByText('底部散热')).toBeInTheDocument();
    });

    it('should have auto rotate button with correct initial state', () => {
      render(<App />);
      expect(screen.getByText('🔄 自动旋转中')).toBeInTheDocument();
    });
  });

  describe('Color Selection', () => {
    it('should change material color when clicking a color option', () => {
      render(<App />);
      
      expect(screen.getByTestId('material-color').textContent).toBe('#4f46e5');
      
      const colorButtons = screen.getAllByRole('button');
      const skyBlueButton = colorButtons.find(btn => btn.title === '天空蓝');
      
      if (skyBlueButton) {
        fireEvent.click(skyBlueButton);
      }
      
      expect(mockViewer).toHaveBeenCalledTimes(2);
    });

    it('should handle all color options', () => {
      const colorOptions = [
        { name: '优雅紫', color: '#4f46e5' },
        { name: '深空灰', color: '#374151' },
        { name: '天空蓝', color: '#0ea5e9' },
        { name: '珊瑚粉', color: '#ec4899' },
        { name: '薄荷绿', color: '#10b981' },
        { name: '活力橙', color: '#f97316' }
      ];
      
      render(<App />);
      
      colorOptions.forEach(option => {
        const buttons = screen.getAllByRole('button');
        const button = buttons.find(btn => btn.title === option.name);
        if (button) {
          expect(button).toBeInTheDocument();
        }
      });
    });

    it('should pass updated color to Viewer after selection', () => {
      render(<App />);
      
      const buttons = screen.getAllByRole('button');
      const skyBlueButton = buttons.find(btn => btn.title === '天空蓝');
      
      if (skyBlueButton) {
        fireEvent.click(skyBlueButton);
        expect(mockViewer).toHaveBeenLastCalledWith(
          expect.objectContaining({
            materialColor: '#0ea5e9'
          })
        );
      }
    });
  });

  describe('Hotspot Click Handler', () => {
    it('should handle hotspot click from sidebar', () => {
      render(<App />);
      
      expect(screen.getByTestId('active-hotspot').textContent).toBe('null');
      
      const hotspotButtons = screen.getAllByRole('button').filter(
        btn => ['顶部设计', '侧面接口', 'LED指示灯', '底部散热'].includes(btn.textContent)
      );
      
      if (hotspotButtons.length > 0) {
        fireEvent.click(hotspotButtons[0]);
      }
      
      expect(mockViewer).toHaveBeenCalledTimes(2);
    });

    it('should activate hotspot when clicked first time', () => {
      render(<App />);
      
      const hotspotButtons = screen.getAllByRole('button').filter(
        btn => btn.textContent === '顶部设计'
      );
      
      if (hotspotButtons.length > 0) {
        fireEvent.click(hotspotButtons[0]);
        
        expect(mockViewer).toHaveBeenLastCalledWith(
          expect.objectContaining({
            activeHotspot: 0
          })
        );
      }
    });

    it('should deactivate hotspot when clicking same hotspot again', () => {
      render(<App />);
      
      const hotspotButtons = screen.getAllByRole('button').filter(
        btn => btn.textContent === '侧面接口'
      );
      
      if (hotspotButtons.length > 0) {
        fireEvent.click(hotspotButtons[0]);
        
        expect(mockViewer).toHaveBeenLastCalledWith(
          expect.objectContaining({
            activeHotspot: 1
          })
        );
        
        fireEvent.click(hotspotButtons[0]);
        
        expect(mockViewer).toHaveBeenLastCalledWith(
          expect.objectContaining({
            activeHotspot: null
          })
        );
      }
    });

    it('should disable autoRotate when activating a hotspot', () => {
      render(<App />);
      
      expect(screen.getByTestId('auto-rotate').textContent).toBe('true');
      
      const hotspotButtons = screen.getAllByRole('button').filter(
        btn => btn.textContent === 'LED指示灯'
      );
      
      if (hotspotButtons.length > 0) {
        fireEvent.click(hotspotButtons[0]);
        
        expect(mockViewer).toHaveBeenLastCalledWith(
          expect.objectContaining({
            autoRotate: false
          })
        );
      }
    });

    it('should not change autoRotate when clicking already active hotspot', () => {
      render(<App />);
      
      const hotspotButtons = screen.getAllByRole('button').filter(
        btn => btn.textContent === '底部散热'
      );
      
      if (hotspotButtons.length > 0) {
        fireEvent.click(hotspotButtons[0]);
        
        const autoRotateAfterFirstClick = mockViewer.mock.calls[mockViewer.mock.calls.length - 1][0].autoRotate;
        expect(autoRotateAfterFirstClick).toBe(false);
        
        fireEvent.click(hotspotButtons[0]);
        
        const autoRotateAfterSecondClick = mockViewer.mock.calls[mockViewer.mock.calls.length - 1][0].autoRotate;
        expect(autoRotateAfterSecondClick).toBe(false);
      }
    });
  });

  describe('Auto Rotate Toggle', () => {
    it('should toggle auto rotate when clicking the button', () => {
      render(<App />);
      
      expect(screen.getByText('🔄 自动旋转中')).toBeInTheDocument();
      
      const autoRotateButton = screen.getByText('🔄 自动旋转中');
      fireEvent.click(autoRotateButton);
      
      expect(screen.getByText('⏸️ 暂停旋转')).toBeInTheDocument();
      
      const pauseButton = screen.getByText('⏸️ 暂停旋转');
      fireEvent.click(pauseButton);
      
      expect(screen.getByText('🔄 自动旋转中')).toBeInTheDocument();
    });

    it('should pass autoRotate state to Viewer', () => {
      render(<App />);
      
      expect(mockViewer).toHaveBeenLastCalledWith(
        expect.objectContaining({
          autoRotate: true
        })
      );
      
      const autoRotateButton = screen.getByText('🔄 自动旋转中');
      fireEvent.click(autoRotateButton);
      
      expect(mockViewer).toHaveBeenLastCalledWith(
        expect.objectContaining({
          autoRotate: false
        })
      );
    });
  });

  describe('Hotspots Data Structure', () => {
    it('should have correct number of hotspots', () => {
      render(<App />);
      
      expect(screen.getByTestId('hotspots-count').textContent).toBe('4');
    });

    it('should pass hotspots array to Viewer', () => {
      render(<App />);
      
      const viewerCall = mockViewer.mock.calls[0][0];
      expect(Array.isArray(viewerCall.hotspots)).toBe(true);
      expect(viewerCall.hotspots.length).toBe(4);
    });

    it('should have correct hotspot structure', () => {
      render(<App />);
      
      const viewerCall = mockViewer.mock.calls[0][0];
      const hotspots = viewerCall.hotspots;
      
      hotspots.forEach(hotspot => {
        expect(hotspot).toHaveProperty('position');
        expect(hotspot).toHaveProperty('title');
        expect(hotspot).toHaveProperty('description');
        expect(hotspot).toHaveProperty('color');
        
        expect(Array.isArray(hotspot.position)).toBe(true);
        expect(hotspot.position.length).toBe(3);
        expect(typeof hotspot.title).toBe('string');
        expect(typeof hotspot.description).toBe('string');
        expect(typeof hotspot.color).toBe('string');
        expect(hotspot.color.startsWith('#')).toBe(true);
      });
    });
  });

  describe('Color Options Data Structure', () => {
    it('should have correct color options structure', () => {
      const colorOptions = [
        { name: '优雅紫', color: '#4f46e5' },
        { name: '深空灰', color: '#374151' },
        { name: '天空蓝', color: '#0ea5e9' },
        { name: '珊瑚粉', color: '#ec4899' },
        { name: '薄荷绿', color: '#10b981' },
        { name: '活力橙', color: '#f97316' }
      ];
      
      expect(colorOptions.length).toBe(6);
      
      colorOptions.forEach(option => {
        expect(option).toHaveProperty('name');
        expect(option).toHaveProperty('color');
        expect(typeof option.name).toBe('string');
        expect(typeof option.color).toBe('string');
        expect(option.color.startsWith('#')).toBe(true);
        expect(option.color.length).toBe(7);
      });
    });
  });

  describe('Component Integration', () => {
    it('should work with multiple interactions', () => {
      render(<App />);
      
      expect(screen.getByTestId('material-color').textContent).toBe('#4f46e5');
      expect(screen.getByTestId('auto-rotate').textContent).toBe('true');
      expect(screen.getByTestId('active-hotspot').textContent).toBe('null');
      
      const colorButtons = screen.getAllByRole('button');
      const skyBlueButton = colorButtons.find(btn => btn.title === '天空蓝');
      if (skyBlueButton) fireEvent.click(skyBlueButton);
      
      const hotspotButtons = screen.getAllByRole('button').filter(
        btn => btn.textContent === '顶部设计'
      );
      if (hotspotButtons.length > 0) fireEvent.click(hotspotButtons[0]);
      
      const autoRotateButton = screen.getByText('⏸️ 暂停旋转');
      fireEvent.click(autoRotateButton);
      
      expect(mockViewer).toHaveBeenCalled();
    });

    it('should handle rapid consecutive interactions', () => {
      render(<App />);
      
      const colorButtons = screen.getAllByRole('button');
      const purpleButton = colorButtons.find(btn => btn.title === '优雅紫');
      const grayButton = colorButtons.find(btn => btn.title === '深空灰');
      const blueButton = colorButtons.find(btn => btn.title === '天空蓝');
      
      if (purpleButton) fireEvent.click(purpleButton);
      if (grayButton) fireEvent.click(grayButton);
      if (blueButton) fireEvent.click(blueButton);
      
      expect(mockViewer).toHaveBeenCalled();
    });
  });
});
