# google-maps-utility-library-v3-infobox

InfoBox extends the Google Maps JavaScript API V3 `OverlayView` class.

An InfoBox behaves like a `google.maps.InfoWindow`, but it supports several additional properties for advanced styling. An InfoBox can also be used as a map label.

## Installation

```bash
npm install google-maps-utility-library-v3-infobox
```

## Usage

### ES6 Module

```javascript
import { InfoBox } from 'google-maps-utility-library-v3-infobox';

const infoBox = new InfoBox({
  content: '<div class="info-content">Hello World!</div>',
  position: new google.maps.LatLng(37.7749, -122.4194),
  boxClass: 'custom-infobox',
  closeBoxURL: '',  // Hide close button
  pane: 'floatPane'
});

infoBox.open(map);
```

### UMD (Browser)

```html
<script src="https://unpkg.com/google-maps-utility-library-v3-infobox/dist/infobox.min.js"></script>
<script>
  const infoBox = new InfoBox.InfoBox({
    content: 'Hello World!',
    position: new google.maps.LatLng(37.7749, -122.4194)
  });
  infoBox.open(map);
</script>
```

## Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `content` | string\|Node | `''` | The content of the InfoBox |
| `disableAutoPan` | boolean | `false` | Disable auto-pan on open |
| `maxWidth` | number | `0` | Maximum width in pixels (0 = no maximum) |
| `pixelOffset` | google.maps.Size | `(0, 0)` | Offset from position |
| `position` | google.maps.LatLng | `(0, 0)` | Geographic location |
| `zIndex` | number | `null` | CSS z-index |
| `boxClass` | string | `'infoBox'` | CSS class for the container |
| `boxStyle` | object | `{}` | Inline CSS styles |
| `closeBoxMargin` | string | `'2px'` | Margin for close button |
| `closeBoxURL` | string | Google's close.gif | URL of close button image ('' to hide) |
| `infoBoxClearance` | google.maps.Size | `(1, 1)` | Min offset from map edge after pan |
| `visible` | boolean | `true` | Show on open |
| `alignBottom` | boolean | `false` | Align bottom-left corner to position |
| `pane` | string | `'floatPane'` | MapPanes property name |
| `enableEventPropagation` | boolean | `false` | Propagate mouse events to map |

## Events

- `domready` - Fired when content DIV is attached to DOM
- `closeclick` - Fired when close box is clicked
- `content_changed` - Fired when content changes
- `position_changed` - Fired when position changes
- `zindex_changed` - Fired when zIndex changes

## Methods

| Method | Description |
|--------|-------------|
| `open(map, anchor?)` | Add InfoBox to map |
| `close()` | Remove InfoBox from map |
| `setContent(content)` | Set content |
| `getContent()` | Get content |
| `setPosition(latlng)` | Set position |
| `getPosition()` | Get position |
| `setZIndex(index)` | Set z-index |
| `getZIndex()` | Get z-index |
| `setVisible(visible)` | Set visibility |
| `getVisible()` | Get visibility |
| `setOptions(options)` | Update options |
| `show()` | Show (deprecated) |
| `hide()` | Hide (deprecated) |

## Development

```bash
# Install dependencies
npm install

# Run tests
npm test

# Build
npm run build
```

## License

Apache License 2.0
