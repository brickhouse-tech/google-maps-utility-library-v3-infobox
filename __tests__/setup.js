// Mock Google Maps API
global.google = {
  maps: {
    OverlayView: class {
      constructor() {}
      setMap() {}
      getMap() { return null; }
      getPanes() {
        return {
          floatPane: document.createElement('div'),
          overlayImage: document.createElement('div'),
          overlayMouseTarget: document.createElement('div')
        };
      }
      getProjection() {
        return {
          fromLatLngToDivPixel: (latlng) => ({ x: 100, y: 100 }),
          fromLatLngToContainerPixel: (latlng) => ({ x: 100, y: 100 }),
          fromContainerPixelToLatLng: (point) => new google.maps.LatLng(0, 0),
          fromDivPixelToLatLng: (point) => new google.maps.LatLng(0, 0)
        };
      }
    },
    Marker: class {
      constructor(opts = {}) {
        this.options = opts;
        this.position = opts.position || new google.maps.LatLng(0, 0);
        this.map = opts.map || null;
        this.zIndex = opts.zIndex;
        this.visible = opts.visible !== false;
        this.draggable = opts.draggable || false;
        this.clickable = opts.clickable !== false;
        this.cursor = opts.cursor || 'pointer';
        this.title = opts.title || '';
        this.properties = { ...opts };
      }
      setMap(map) { this.map = map; }
      getMap() { return this.map; }
      getPosition() { return this.position; }
      setPosition(pos) { this.position = pos; }
      getZIndex() { return this.zIndex; }
      setZIndex(z) { this.zIndex = z; }
      getVisible() { return this.visible; }
      setVisible(v) { this.visible = v; }
      getDraggable() { return this.draggable; }
      getClickable() { return this.clickable; }
      getCursor() { return this.cursor; }
      getTitle() { return this.title; }
      setAnimation(a) { this.animation = a; }
      get(key) { return this.properties[key]; }
      set(key, value) { this.properties[key] = value; }
    },
    Map: class {
      constructor(div, opts = {}) {
        this.div = div;
        this.center = opts.center || new google.maps.LatLng(0, 0);
        this.zoom = opts.zoom || 10;
        this.controls = {};
        for (let i = 0; i < 12; i++) {
          this.controls[i] = [];
        }
        this.dragZoom_ = null;
      }
      getDiv() { return this.div; }
      getCenter() { return this.center; }
      setCenter(c) { this.center = c; }
      getZoom() { return this.zoom; }
      setZoom(z) { this.zoom = z; }
      getBounds() {
        return {
          contains: () => true
        };
      }
      panBy() {}
      fitBounds() {}
    },
    LatLng: class {
      constructor(lat, lng) {
        this._lat = lat;
        this._lng = lng;
      }
      lat() { return this._lat; }
      lng() { return this._lng; }
    },
    LatLngBounds: class {
      constructor(sw, ne) {
        this.sw = sw;
        this.ne = ne;
      }
      getSouthWest() { return this.sw; }
      getNorthEast() { return this.ne; }
    },
    Size: class {
      constructor(width, height) {
        this.width = width;
        this.height = height;
      }
    },
    Point: class {
      constructor(x, y) {
        this.x = x;
        this.y = y;
      }
    },
    Animation: {
      BOUNCE: 1
    },
    ControlPosition: {
      LEFT_TOP: 5,
      TOP_LEFT: 5,
      TOP_CENTER: 2,
      TOP_RIGHT: 3,
      RIGHT_TOP: 3
    },
    event: {
      addDomListener: (element, event, handler) => {
        element.addEventListener(event, handler);
        return { remove: () => element.removeEventListener(event, handler) };
      },
      addListener: (obj, event, handler) => {
        return { remove: () => {} };
      },
      removeListener: (listener) => {
        if (listener && listener.remove) listener.remove();
      },
      trigger: (obj, event, ...args) => {}
    }
  }
};
