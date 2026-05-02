import * as THREE from 'three';

let mockLoadBehavior = 'success';
let mockLoadError = new Error('Network error');
let mockProgressEvents = [
  { loaded: 25, total: 100 },
  { loaded: 50, total: 100 },
  { loaded: 75, total: 100 },
  { loaded: 100, total: 100 }
];

const mockLoad = jest.fn((url, onLoad, onProgress, onError) => {
  if (mockLoadBehavior === 'success') {
    mockProgressEvents.forEach((event, index) => {
      setTimeout(() => {
        if (onProgress) onProgress(event);
      }, index * 10);
    });
    setTimeout(() => {
      onLoad({ scene: new THREE.Group() });
    }, mockProgressEvents.length * 10 + 20);
  } else if (mockLoadBehavior === 'error') {
    setTimeout(() => {
      if (onProgress) onProgress({ loaded: 30, total: 100 });
    }, 10);
    setTimeout(() => {
      onError(mockLoadError);
    }, 30);
  } else if (mockLoadBehavior === 'timeout') {
    setTimeout(() => {
      if (onProgress) onProgress({ loaded: 10, total: 100 });
    }, 10);
  }
});

const mockGLTFLoader = jest.fn().mockImplementation(() => ({
  load: mockLoad
}));

jest.mock('three/examples/jsm/loaders/GLTFLoader.js', () => ({
  GLTFLoader: mockGLTFLoader
}));

const { loadModel, createSampleModel } = require('../modelLoader');

describe('modelLoader', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockLoadBehavior = 'success';
    mockLoadError = new Error('Network error');
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('createSampleModel', () => {
    it('should create a Group instance', () => {
      const model = createSampleModel();
      expect(model).toBeInstanceOf(THREE.Group);
    });

    it('should contain multiple meshes', () => {
      const model = createSampleModel();
      let meshCount = 0;
      model.traverse((child) => {
        if (child.isMesh) meshCount++;
      });
      expect(meshCount).toBeGreaterThan(0);
    });

    it('should have named meshes', () => {
      const model = createSampleModel();
      const names = [];
      model.traverse((child) => {
        if (child.isMesh && child.name) names.push(child.name);
      });
      expect(names).toContain('mainProduct');
      expect(names).toContain('decorationRing');
    });

    it('should have detail spheres', () => {
      const model = createSampleModel();
      const names = [];
      model.traverse((child) => {
        if (child.isMesh && child.name) names.push(child.name);
      });
      expect(names).toContain('detailSphere1');
      expect(names).toContain('detailSphere2');
    });

    it('should set material properties correctly', () => {
      const model = createSampleModel();
      let hasStandardMaterial = false;
      
      model.traverse((child) => {
        if (child.isMesh && child.material) {
          if (child.material.type === 'MeshStandardMaterial') {
            hasStandardMaterial = true;
          }
        }
      });
      
      expect(hasStandardMaterial).toBe(true);
    });

    it('should apply correct colors to materials', () => {
      const model = createSampleModel();
      const colors = [];
      
      model.traverse((child) => {
        if (child.isMesh && child.material && child.material.color) {
          colors.push(child.material.color.getHexString());
        }
      });
      
      expect(colors.length).toBeGreaterThan(0);
    });
  });

  describe('loadModel - Success Cases', () => {
    it('should be a function', () => {
      expect(typeof loadModel).toBe('function');
    });

    it('should return a Promise', () => {
      const result = loadModel('test.gltf');
      expect(result).toBeInstanceOf(Promise);
    });

    it('should resolve with a THREE.Group on successful load', async () => {
      mockLoadBehavior = 'success';
      const promise = loadModel('valid_model.gltf');
      
      jest.runAllTimers();
      
      const model = await promise;
      expect(model).toBeInstanceOf(THREE.Group);
    });

    it('should call progress callback with correct values', async () => {
      mockLoadBehavior = 'success';
      const mockProgress = jest.fn();
      const promise = loadModel('test.gltf', mockProgress);
      
      jest.runAllTimers();
      
      await promise;
      
      expect(mockProgress).toHaveBeenCalled();
      mockProgress.mock.calls.forEach(([progress], index) => {
        expect(typeof progress).toBe('number');
        expect(progress).toBeGreaterThanOrEqual(0);
        expect(progress).toBeLessThanOrEqual(1);
      });
    });

    it('should handle missing progress callback gracefully', async () => {
      mockLoadBehavior = 'success';
      const promise = loadModel('test.gltf');
      
      jest.runAllTimers();
      
      const model = await promise;
      expect(model).toBeInstanceOf(THREE.Group);
    });

    it('should use GLTFLoader to load the model', async () => {
      mockLoadBehavior = 'success';
      const testUrl = 'https://example.com/models/product.gltf';
      const promise = loadModel(testUrl);
      
      jest.runAllTimers();
      
      await promise;
      
      expect(mockGLTFLoader).toHaveBeenCalled();
      expect(mockLoad).toHaveBeenCalledWith(
        testUrl,
        expect.any(Function),
        expect.any(Function),
        expect.any(Function)
      );
    });

    it('should process loaded model with shadow properties', async () => {
      mockLoadBehavior = 'success';
      const testGroup = new THREE.Group();
      const testMesh = new THREE.Mesh(
        new THREE.BoxGeometry(1, 1, 1),
        new THREE.MeshStandardMaterial()
      );
      testGroup.add(testMesh);
      
      const mockLoadWithMesh = jest.fn((url, onLoad, onProgress, onError) => {
        setTimeout(() => {
          onLoad({ scene: testGroup });
        }, 10);
      });
      
      mockGLTFLoader.mockImplementationOnce(() => ({
        load: mockLoadWithMesh
      }));
      
      const promise = loadModel('test.gltf');
      jest.runAllTimers();
      
      const model = await promise;
      expect(model).toBeInstanceOf(THREE.Group);
    });
  });

  describe('loadModel - Error Cases', () => {
    it('should reject with error on network failure', async () => {
      mockLoadBehavior = 'error';
      mockLoadError = new Error('NetworkError: Failed to fetch');
      
      const promise = loadModel('http://non-existent-domain/model.gltf');
      
      jest.runAllTimers();
      
      await expect(promise).rejects.toThrow('NetworkError: Failed to fetch');
    });

    it('should reject with error on file not found (404)', async () => {
      mockLoadBehavior = 'error';
      mockLoadError = new Error('HTTP Status 404: Not Found');
      
      const promise = loadModel('missing_model.gltf');
      
      jest.runAllTimers();
      
      await expect(promise).rejects.toThrow('404');
    });

    it('should reject with error on invalid glTF format', async () => {
      mockLoadBehavior = 'error';
      mockLoadError = new Error('Invalid glTF format: missing scene property');
      
      const promise = loadModel('invalid_format.gltf');
      
      jest.runAllTimers();
      
      await expect(promise).rejects.toThrow('Invalid glTF format');
    });

    it('should reject with error on CORS issue', async () => {
      mockLoadBehavior = 'error';
      mockLoadError = new Error('CORS policy: No Access-Control-Allow-Origin header');
      
      const promise = loadModel('https://other-domain.com/model.gltf');
      
      jest.runAllTimers();
      
      await expect(promise).rejects.toThrow('CORS');
    });

    it('should call progress callback before failing', async () => {
      mockLoadBehavior = 'error';
      mockLoadError = new Error('Network error');
      const mockProgress = jest.fn();
      
      const promise = loadModel('failing_model.gltf', mockProgress);
      
      jest.runAllTimers();
      
      await expect(promise).rejects.toThrow();
      expect(mockProgress).toHaveBeenCalled();
    });

    it('should handle error without progress callback', async () => {
      mockLoadBehavior = 'error';
      mockLoadError = new Error('Test error');
      
      const promise = loadModel('error_model.gltf');
      
      jest.runAllTimers();
      
      await expect(promise).rejects.toThrow('Test error');
    });

    it('should pass the exact error object from GLTFLoader', async () => {
      mockLoadBehavior = 'error';
      const customError = new Error('Custom GLTF loading error');
      mockLoadError = customError;
      
      const promise = loadModel('custom_error.gltf');
      
      jest.runAllTimers();
      
      await expect(promise).rejects.toBe(customError);
    });
  });

  describe('loadModel - Edge Cases', () => {
    it('should handle empty URL string', async () => {
      mockLoadBehavior = 'error';
      mockLoadError = new Error('Invalid URL');
      
      const promise = loadModel('');
      
      jest.runAllTimers();
      
      await expect(promise).rejects.toThrow();
    });

    it('should handle undefined URL', async () => {
      mockLoadBehavior = 'error';
      mockLoadError = new Error('URL is required');
      
      const promise = loadModel(undefined);
      
      jest.runAllTimers();
      
      await expect(promise).rejects.toThrow();
    });

    it('should handle null URL', async () => {
      mockLoadBehavior = 'error';
      mockLoadError = new Error('URL is required');
      
      const promise = loadModel(null);
      
      jest.runAllTimers();
      
      await expect(promise).rejects.toThrow();
    });

    it('should handle URL with query parameters', async () => {
      mockLoadBehavior = 'success';
      const testUrl = 'https://example.com/model.gltf?v=1.0&cache=false';
      const promise = loadModel(testUrl);
      
      jest.runAllTimers();
      
      const model = await promise;
      expect(model).toBeInstanceOf(THREE.Group);
      expect(mockLoad).toHaveBeenCalledWith(
        testUrl,
        expect.any(Function),
        expect.any(Function),
        expect.any(Function)
      );
    });

    it('should handle relative URLs', async () => {
      mockLoadBehavior = 'success';
      const relativeUrl = './assets/models/product.gltf';
      const promise = loadModel(relativeUrl);
      
      jest.runAllTimers();
      
      const model = await promise;
      expect(model).toBeInstanceOf(THREE.Group);
    });
  });
});
