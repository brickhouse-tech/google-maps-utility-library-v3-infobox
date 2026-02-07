import { InfoBox } from '../src/infobox.js';

describe('InfoBox', () => {
  let mapDiv;
  let map;

  beforeEach(() => {
    mapDiv = document.createElement('div');
    mapDiv.style.width = '800px';
    mapDiv.style.height = '600px';
    document.body.appendChild(mapDiv);
    map = new google.maps.Map(mapDiv, {
      center: new google.maps.LatLng(37.7749, -122.4194),
      zoom: 12
    });
  });

  afterEach(() => {
    document.body.removeChild(mapDiv);
  });

  describe('constructor', () => {
    it('should create an InfoBox with default options', () => {
      const infoBox = new InfoBox();
      
      expect(infoBox.getContent()).toBe('');
      expect(infoBox.getPosition().lat()).toBe(0);
      expect(infoBox.getPosition().lng()).toBe(0);
      expect(infoBox.getZIndex()).toBeNull();
    });

    it('should create an InfoBox with custom options', () => {
      const position = new google.maps.LatLng(37.7749, -122.4194);
      const infoBox = new InfoBox({
        content: 'Hello World',
        position: position,
        zIndex: 100,
        boxClass: 'custom-infobox'
      });

      expect(infoBox.getContent()).toBe('Hello World');
      expect(infoBox.getPosition().lat()).toBe(37.7749);
      expect(infoBox.getZIndex()).toBe(100);
    });

    it('should handle visible option', () => {
      const infoBox1 = new InfoBox({ visible: true });
      expect(infoBox1.getVisible()).toBe(false); // false because not attached to map

      const infoBox2 = new InfoBox({ visible: false });
      expect(infoBox2.getVisible()).toBe(false);
    });

    it('should handle isHidden option (deprecated)', () => {
      const infoBox = new InfoBox({ isHidden: true });
      expect(infoBox.isHidden_).toBe(true);
    });

    it('should handle empty closeBoxURL', () => {
      const infoBox = new InfoBox({ closeBoxURL: '' });
      expect(infoBox.closeBoxURL_).toBe('');
    });
  });

  describe('setContent', () => {
    it('should set string content', () => {
      const infoBox = new InfoBox();
      infoBox.setContent('New content');
      expect(infoBox.getContent()).toBe('New content');
    });

    it('should set DOM node content', () => {
      const infoBox = new InfoBox();
      const div = document.createElement('div');
      div.textContent = 'DOM content';
      infoBox.setContent(div);
      expect(infoBox.getContent()).toBe(div);
    });
  });

  describe('setPosition', () => {
    it('should set the position', () => {
      const infoBox = new InfoBox();
      const newPosition = new google.maps.LatLng(40.7128, -74.0060);
      infoBox.setPosition(newPosition);
      expect(infoBox.getPosition().lat()).toBe(40.7128);
      expect(infoBox.getPosition().lng()).toBe(-74.0060);
    });
  });

  describe('setZIndex', () => {
    it('should set the zIndex', () => {
      const infoBox = new InfoBox();
      infoBox.setZIndex(500);
      expect(infoBox.getZIndex()).toBe(500);
    });
  });

  describe('setVisible', () => {
    it('should set visibility', () => {
      const infoBox = new InfoBox({ visible: true });
      infoBox.setVisible(false);
      expect(infoBox.isHidden_).toBe(true);
      
      infoBox.setVisible(true);
      expect(infoBox.isHidden_).toBe(false);
    });
  });

  describe('show and hide (deprecated)', () => {
    it('should show the InfoBox', () => {
      const infoBox = new InfoBox({ visible: false });
      infoBox.show();
      expect(infoBox.isHidden_).toBe(false);
    });

    it('should hide the InfoBox', () => {
      const infoBox = new InfoBox({ visible: true });
      infoBox.hide();
      expect(infoBox.isHidden_).toBe(true);
    });
  });

  describe('setOptions', () => {
    it('should update multiple options', () => {
      const infoBox = new InfoBox();
      const newPosition = new google.maps.LatLng(51.5074, -0.1278);
      
      infoBox.setOptions({
        content: 'Updated content',
        position: newPosition,
        zIndex: 200,
        disableAutoPan: true
      });

      expect(infoBox.getContent()).toBe('Updated content');
      expect(infoBox.getPosition().lat()).toBe(51.5074);
      expect(infoBox.getZIndex()).toBe(200);
      expect(infoBox.disableAutoPan_).toBe(true);
    });
  });

  describe('getCloseBoxImg_', () => {
    it('should return empty string when closeBoxURL is empty', () => {
      const infoBox = new InfoBox({ closeBoxURL: '' });
      expect(infoBox.getCloseBoxImg_()).toBe('');
    });

    it('should return img tag when closeBoxURL is set', () => {
      const infoBox = new InfoBox({ closeBoxURL: 'http://example.com/close.gif' });
      const img = infoBox.getCloseBoxImg_();
      expect(img).toContain('<img');
      expect(img).toContain('http://example.com/close.gif');
    });
  });

  describe('class inheritance', () => {
    it('should be an instance of google.maps.OverlayView', () => {
      const infoBox = new InfoBox();
      expect(infoBox).toBeInstanceOf(google.maps.OverlayView);
    });
  });
});
