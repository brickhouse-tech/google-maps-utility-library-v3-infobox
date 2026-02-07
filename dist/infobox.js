/**
 * @license
 * InfoBox - A Google Maps JavaScript API V3 InfoBox
 * https://github.com/brickhouse-tech/google-maps-utility-library-v3-infobox
 * Apache License 2.0
 */
(function (global, factory) {
  typeof exports === 'object' && typeof module !== 'undefined' ? factory(exports) :
  typeof define === 'function' && define.amd ? define(['exports'], factory) :
  (global = typeof globalThis !== 'undefined' ? globalThis : global || self, factory(global.InfoBox = {}));
})(this, (function (exports) { 'use strict';

  /**
   * @fileoverview InfoBox extends the Google Maps JavaScript API V3 OverlayView class.
   *
   * An InfoBox behaves like a google.maps.InfoWindow, but supports several
   * additional properties for advanced styling. An InfoBox can also be used as a map label.
   * An InfoBox also fires the same events as a google.maps.InfoWindow.
   */

  /**
   * @typedef {Object} InfoBoxOptions
   * @property {string|Node} [content] - The content of the InfoBox (plain text or an HTML DOM node).
   * @property {boolean} [disableAutoPan=false] - Disable auto-pan on open.
   * @property {number} [maxWidth=0] - The maximum width (in pixels) of the InfoBox. Set to 0 if no maximum.
   * @property {google.maps.Size} [pixelOffset] - The offset from the InfoBox corner to the map pixel.
   * @property {google.maps.LatLng} [position] - The geographic location at which to display the InfoBox.
   * @property {number} [zIndex] - The CSS z-index style value for the InfoBox.
   * @property {string} [boxClass="infoBox"] - The name of the CSS class for the InfoBox container.
   * @property {Object} [boxStyle] - CSS style values to be applied to the InfoBox.
   * @property {string} [closeBoxMargin="2px"] - The CSS margin style value for the close box.
   * @property {string} [closeBoxURL] - The URL of the close box image.
   * @property {google.maps.Size} [infoBoxClearance] - Minimum offset from the InfoBox to the map edge.
   * @property {boolean} [isHidden=false] - Hide the InfoBox on open. Deprecated in favor of visible.
   * @property {boolean} [visible=true] - Show the InfoBox on open.
   * @property {boolean} [alignBottom=false] - Align the bottom left corner of the InfoBox to position.
   * @property {string} [pane="floatPane"] - The pane where the InfoBox appears.
   * @property {boolean} [enableEventPropagation=false] - Propagate mouse events in the InfoBox.
   */

  const DEFAULT_CLOSE_BOX_URL = 'https://www.google.com/intl/en_us/mapfiles/close.gif';

  /**
   * Creates an InfoBox with the options specified in InfoBoxOptions.
   * Call InfoBox.open to add the box to the map.
   */
  class InfoBox extends google.maps.OverlayView {
    /**
     * @param {InfoBoxOptions} [opt_opts] - The optional parameters.
     */
    constructor(opt_opts = {}) {
      super();

      // Standard options (in common with google.maps.InfoWindow)
      this.content_ = opt_opts.content || '';
      this.disableAutoPan_ = opt_opts.disableAutoPan || false;
      this.maxWidth_ = opt_opts.maxWidth || 0;
      this.pixelOffset_ = opt_opts.pixelOffset || new google.maps.Size(0, 0);
      this.position_ = opt_opts.position || new google.maps.LatLng(0, 0);
      this.zIndex_ = opt_opts.zIndex || null;

      // Additional options (unique to InfoBox)
      this.boxClass_ = opt_opts.boxClass || 'infoBox';
      this.boxStyle_ = opt_opts.boxStyle || {};
      this.closeBoxMargin_ = opt_opts.closeBoxMargin || '2px';
      this.closeBoxURL_ = opt_opts.closeBoxURL === '' ? '' : (opt_opts.closeBoxURL || DEFAULT_CLOSE_BOX_URL);
      this.infoBoxClearance_ = opt_opts.infoBoxClearance || new google.maps.Size(1, 1);

      if (typeof opt_opts.visible === 'undefined') {
        this.isHidden_ = typeof opt_opts.isHidden === 'undefined' ? false : opt_opts.isHidden;
      } else {
        this.isHidden_ = !opt_opts.visible;
      }

      this.alignBottom_ = opt_opts.alignBottom || false;
      this.pane_ = opt_opts.pane || 'floatPane';
      this.enableEventPropagation_ = opt_opts.enableEventPropagation || false;

      this.div_ = null;
      this.closeListener_ = null;
      this.moveListener_ = null;
      this.contextListener_ = null;
      this.eventListeners_ = null;
      this.fixedWidthSet_ = null;
    }

    /**
     * Creates the DIV representing the InfoBox.
     * @private
     */
    createInfoBoxDiv_() {
      // This handler prevents an event in the InfoBox from being passed on to the map.
      const cancelHandler = (e) => {
        e.cancelBubble = true;
        if (e.stopPropagation) {
          e.stopPropagation();
        }
      };

      // This handler ignores the current event in the InfoBox and conditionally prevents
      // the event from being passed on to the map. Used for the contextmenu event.
      const ignoreHandler = (e) => {
        e.returnValue = false;
        if (e.preventDefault) {
          e.preventDefault();
        }
        if (!this.enableEventPropagation_) {
          cancelHandler(e);
        }
      };

      if (!this.div_) {
        this.div_ = document.createElement('div');
        this.setBoxStyle_();

        if (typeof this.content_.nodeType === 'undefined') {
          this.div_.innerHTML = this.getCloseBoxImg_() + this.content_;
        } else {
          this.div_.innerHTML = this.getCloseBoxImg_();
          this.div_.appendChild(this.content_);
        }

        // Add the InfoBox DIV to the DOM
        this.getPanes()[this.pane_].appendChild(this.div_);
        this.addClickHandler_();

        if (this.div_.style.width) {
          this.fixedWidthSet_ = true;
        } else {
          if (this.maxWidth_ !== 0 && this.div_.offsetWidth > this.maxWidth_) {
            this.div_.style.width = this.maxWidth_;
            this.div_.style.overflow = 'auto';
            this.fixedWidthSet_ = true;
          } else {
            // The following code is needed to overcome problems with MSIE
            const bw = this.getBoxWidths_();
            this.div_.style.width = (this.div_.offsetWidth - bw.left - bw.right) + 'px';
            this.fixedWidthSet_ = false;
          }
        }

        this.panBox_(this.disableAutoPan_);

        if (!this.enableEventPropagation_) {
          this.eventListeners_ = [];

          // Cancel event propagation.
          // Note: mousemove not included (to resolve Issue 152)
          const events = [
            'mousedown', 'mouseover', 'mouseout', 'mouseup',
            'click', 'dblclick', 'touchstart', 'touchend', 'touchmove'
          ];

          events.forEach((eventName) => {
            this.eventListeners_.push(
              google.maps.event.addDomListener(this.div_, eventName, cancelHandler)
            );
          });

          // Workaround for Google bug that causes the cursor to change to a pointer
          // when the mouse moves over a marker underneath InfoBox.
          this.eventListeners_.push(
            google.maps.event.addDomListener(this.div_, 'mouseover', function() {
              this.style.cursor = 'default';
            })
          );
        }

        this.contextListener_ = google.maps.event.addDomListener(this.div_, 'contextmenu', ignoreHandler);

        /**
         * This event is fired when the DIV containing the InfoBox's content is attached to the DOM.
         * @event InfoBox#domready
         */
        google.maps.event.trigger(this, 'domready');
      }
    }

    /**
     * Returns the HTML <IMG> tag for the close box.
     * @private
     * @return {string}
     */
    getCloseBoxImg_() {
      if (this.closeBoxURL_ === '') {
        return '';
      }

      return `<img src="${this.closeBoxURL_}" align="right" style="position: relative; cursor: pointer; margin: ${this.closeBoxMargin_};">`;
    }

    /**
     * Adds the click handler to the InfoBox close box.
     * @private
     */
    addClickHandler_() {
      if (this.closeBoxURL_ !== '') {
        const closeBox = this.div_.firstChild;
        this.closeListener_ = google.maps.event.addDomListener(closeBox, 'click', this.getCloseClickHandler_());
      } else {
        this.closeListener_ = null;
      }
    }

    /**
     * Returns the function to call when the user clicks the close box of an InfoBox.
     * @private
     * @return {Function}
     */
    getCloseClickHandler_() {
      return (e) => {
        // 1.0.3 fix: Always prevent propagation of a close box click to the map
        e.cancelBubble = true;
        if (e.stopPropagation) {
          e.stopPropagation();
        }

        /**
         * This event is fired when the InfoBox's close box is clicked.
         * @event InfoBox#closeclick
         */
        google.maps.event.trigger(this, 'closeclick');
        this.close();
      };
    }

    /**
     * Pans the map so that the InfoBox appears entirely within the map's visible area.
     * @private
     * @param {boolean} disablePan
     */
    panBox_(disablePan) {
      if (disablePan) {
        return;
      }

      const map = this.getMap();
      if (!(map instanceof google.maps.Map)) {
        return; // Only pan if attached to map, not panorama
      }

      if (!map.getBounds().contains(this.position_)) {
        // Marker not in visible area of map, so set center of map to the marker position first.
        map.setCenter(this.position_);
      }

      const mapDiv = map.getDiv();
      const mapWidth = mapDiv.offsetWidth;
      const mapHeight = mapDiv.offsetHeight;
      const iwOffsetX = this.pixelOffset_.width;
      const iwOffsetY = this.pixelOffset_.height;
      const iwWidth = this.div_.offsetWidth;
      const iwHeight = this.div_.offsetHeight;
      const padX = this.infoBoxClearance_.width;
      const padY = this.infoBoxClearance_.height;
      const pixPosition = this.getProjection().fromLatLngToContainerPixel(this.position_);

      let xOffset = 0;
      let yOffset = 0;

      if (pixPosition.x < (-iwOffsetX + padX)) {
        xOffset = pixPosition.x + iwOffsetX - padX;
      } else if ((pixPosition.x + iwWidth + iwOffsetX + padX) > mapWidth) {
        xOffset = pixPosition.x + iwWidth + iwOffsetX + padX - mapWidth;
      }

      if (this.alignBottom_) {
        if (pixPosition.y < (-iwOffsetY + padY + iwHeight)) {
          yOffset = pixPosition.y + iwOffsetY - padY - iwHeight;
        } else if ((pixPosition.y + iwOffsetY + padY) > mapHeight) {
          yOffset = pixPosition.y + iwOffsetY + padY - mapHeight;
        }
      } else {
        if (pixPosition.y < (-iwOffsetY + padY)) {
          yOffset = pixPosition.y + iwOffsetY - padY;
        } else if ((pixPosition.y + iwHeight + iwOffsetY + padY) > mapHeight) {
          yOffset = pixPosition.y + iwHeight + iwOffsetY + padY - mapHeight;
        }
      }

      if (xOffset !== 0 || yOffset !== 0) {
        map.panBy(xOffset, yOffset);
      }
    }

    /**
     * Sets the style of the InfoBox.
     * @private
     */
    setBoxStyle_() {
      if (!this.div_) {
        return;
      }

      // Apply style values from the style sheet defined in the boxClass parameter
      this.div_.className = this.boxClass_;

      // Clear existing inline style values
      this.div_.style.cssText = '';

      // Apply style values defined in the boxStyle parameter
      for (const prop in this.boxStyle_) {
        if (this.boxStyle_.hasOwnProperty(prop)) {
          this.div_.style[prop] = this.boxStyle_[prop];
        }
      }

      // Fix for iOS disappearing InfoBox problem
      this.div_.style.WebkitTransform = 'translateZ(0)';

      // Fix up opacity style for benefit of MSIE
      if (typeof this.div_.style.opacity !== 'undefined' && this.div_.style.opacity !== '') {
        this.div_.style.MsFilter = `"progid:DXImageTransform.Microsoft.Alpha(Opacity=${this.div_.style.opacity * 100})"`;
        this.div_.style.filter = `alpha(opacity=${this.div_.style.opacity * 100})`;
      }

      // Apply required styles
      this.div_.style.position = 'absolute';
      this.div_.style.visibility = 'hidden';

      if (this.zIndex_ !== null) {
        this.div_.style.zIndex = this.zIndex_;
      }
    }

    /**
     * Get the widths of the borders of the InfoBox.
     * @private
     * @return {Object} widths object {top, bottom, left, right}
     */
    getBoxWidths_() {
      const bw = { top: 0, bottom: 0, left: 0, right: 0 };
      const box = this.div_;

      if (document.defaultView && document.defaultView.getComputedStyle) {
        const computedStyle = box.ownerDocument.defaultView.getComputedStyle(box, '');
        if (computedStyle) {
          // The computed styles are always in pixel units
          bw.top = parseInt(computedStyle.borderTopWidth, 10) || 0;
          bw.bottom = parseInt(computedStyle.borderBottomWidth, 10) || 0;
          bw.left = parseInt(computedStyle.borderLeftWidth, 10) || 0;
          bw.right = parseInt(computedStyle.borderRightWidth, 10) || 0;
        }
      } else if (document.documentElement.currentStyle && box.currentStyle) {
        // MSIE fallback
        bw.top = parseInt(box.currentStyle.borderTopWidth, 10) || 0;
        bw.bottom = parseInt(box.currentStyle.borderBottomWidth, 10) || 0;
        bw.left = parseInt(box.currentStyle.borderLeftWidth, 10) || 0;
        bw.right = parseInt(box.currentStyle.borderRightWidth, 10) || 0;
      }

      return bw;
    }

    /**
     * Invoked when close is called. Do not call it directly.
     */
    onRemove() {
      if (this.div_) {
        this.div_.parentNode.removeChild(this.div_);
        this.div_ = null;
      }
    }

    /**
     * Draws the InfoBox based on the current map projection and zoom level.
     */
    draw() {
      this.createInfoBoxDiv_();

      const pixPosition = this.getProjection().fromLatLngToDivPixel(this.position_);
      this.div_.style.left = (pixPosition.x + this.pixelOffset_.width) + 'px';

      if (this.alignBottom_) {
        this.div_.style.bottom = -(pixPosition.y + this.pixelOffset_.height) + 'px';
      } else {
        this.div_.style.top = (pixPosition.y + this.pixelOffset_.height) + 'px';
      }

      this.div_.style.visibility = this.isHidden_ ? 'hidden' : 'visible';
    }

    /**
     * Sets the options for the InfoBox.
     * @param {InfoBoxOptions} opt_opts
     */
    setOptions(opt_opts) {
      if (typeof opt_opts.boxClass !== 'undefined') {
        this.boxClass_ = opt_opts.boxClass;
        this.setBoxStyle_();
      }
      if (typeof opt_opts.boxStyle !== 'undefined') {
        this.boxStyle_ = opt_opts.boxStyle;
        this.setBoxStyle_();
      }
      if (typeof opt_opts.content !== 'undefined') {
        this.setContent(opt_opts.content);
      }
      if (typeof opt_opts.disableAutoPan !== 'undefined') {
        this.disableAutoPan_ = opt_opts.disableAutoPan;
      }
      if (typeof opt_opts.maxWidth !== 'undefined') {
        this.maxWidth_ = opt_opts.maxWidth;
      }
      if (typeof opt_opts.pixelOffset !== 'undefined') {
        this.pixelOffset_ = opt_opts.pixelOffset;
      }
      if (typeof opt_opts.alignBottom !== 'undefined') {
        this.alignBottom_ = opt_opts.alignBottom;
      }
      if (typeof opt_opts.position !== 'undefined') {
        this.setPosition(opt_opts.position);
      }
      if (typeof opt_opts.zIndex !== 'undefined') {
        this.setZIndex(opt_opts.zIndex);
      }
      if (typeof opt_opts.closeBoxMargin !== 'undefined') {
        this.closeBoxMargin_ = opt_opts.closeBoxMargin;
      }
      if (typeof opt_opts.closeBoxURL !== 'undefined') {
        this.closeBoxURL_ = opt_opts.closeBoxURL;
      }
      if (typeof opt_opts.infoBoxClearance !== 'undefined') {
        this.infoBoxClearance_ = opt_opts.infoBoxClearance;
      }
      if (typeof opt_opts.isHidden !== 'undefined') {
        this.isHidden_ = opt_opts.isHidden;
      }
      if (typeof opt_opts.visible !== 'undefined') {
        this.isHidden_ = !opt_opts.visible;
      }
      if (typeof opt_opts.enableEventPropagation !== 'undefined') {
        this.enableEventPropagation_ = opt_opts.enableEventPropagation;
      }

      if (this.div_) {
        this.draw();
      }
    }

    /**
     * Sets the content of the InfoBox.
     * @param {string|Node} content
     */
    setContent(content) {
      this.content_ = content;

      if (this.div_) {
        if (this.closeListener_) {
          google.maps.event.removeListener(this.closeListener_);
          this.closeListener_ = null;
        }

        // Odd code required to make things work with MSIE.
        if (!this.fixedWidthSet_) {
          this.div_.style.width = '';
        }

        if (typeof content.nodeType === 'undefined') {
          this.div_.innerHTML = this.getCloseBoxImg_() + content;
        } else {
          this.div_.innerHTML = this.getCloseBoxImg_();
          this.div_.appendChild(content);
        }

        // Perverse code required to make things work with MSIE.
        if (!this.fixedWidthSet_) {
          this.div_.style.width = this.div_.offsetWidth + 'px';
          if (typeof content.nodeType === 'undefined') {
            this.div_.innerHTML = this.getCloseBoxImg_() + content;
          } else {
            this.div_.innerHTML = this.getCloseBoxImg_();
            this.div_.appendChild(content);
          }
        }

        this.addClickHandler_();
      }

      /**
       * This event is fired when the content of the InfoBox changes.
       * @event InfoBox#content_changed
       */
      google.maps.event.trigger(this, 'content_changed');
    }

    /**
     * Sets the geographic location of the InfoBox.
     * @param {google.maps.LatLng} latlng
     */
    setPosition(latlng) {
      this.position_ = latlng;

      if (this.div_) {
        this.draw();
      }

      /**
       * This event is fired when the position of the InfoBox changes.
       * @event InfoBox#position_changed
       */
      google.maps.event.trigger(this, 'position_changed');
    }

    /**
     * Sets the zIndex style for the InfoBox.
     * @param {number} index
     */
    setZIndex(index) {
      this.zIndex_ = index;

      if (this.div_) {
        this.div_.style.zIndex = index;
      }

      /**
       * This event is fired when the zIndex of the InfoBox changes.
       * @event InfoBox#zindex_changed
       */
      google.maps.event.trigger(this, 'zindex_changed');
    }

    /**
     * Sets the visibility of the InfoBox.
     * @param {boolean} isVisible
     */
    setVisible(isVisible) {
      this.isHidden_ = !isVisible;
      if (this.div_) {
        this.div_.style.visibility = this.isHidden_ ? 'hidden' : 'visible';
      }
    }

    /**
     * Returns the content of the InfoBox.
     * @return {string|Node}
     */
    getContent() {
      return this.content_;
    }

    /**
     * Returns the geographic location of the InfoBox.
     * @return {google.maps.LatLng}
     */
    getPosition() {
      return this.position_;
    }

    /**
     * Returns the zIndex for the InfoBox.
     * @return {number}
     */
    getZIndex() {
      return this.zIndex_;
    }

    /**
     * Returns a flag indicating whether the InfoBox is visible.
     * @return {boolean}
     */
    getVisible() {
      const map = this.getMap();
      if (typeof map === 'undefined' || map === null) {
        return false;
      }
      return !this.isHidden_;
    }

    /**
     * Shows the InfoBox. [Deprecated; use setVisible instead.]
     */
    show() {
      this.isHidden_ = false;
      if (this.div_) {
        this.div_.style.visibility = 'visible';
      }
    }

    /**
     * Hides the InfoBox. [Deprecated; use setVisible instead.]
     */
    hide() {
      this.isHidden_ = true;
      if (this.div_) {
        this.div_.style.visibility = 'hidden';
      }
    }

    /**
     * Adds the InfoBox to the specified map or Street View panorama.
     * @param {google.maps.Map|google.maps.StreetViewPanorama} map
     * @param {google.maps.MVCObject} [anchor] - Usually a google.maps.Marker
     */
    open(map, anchor) {
      if (anchor) {
        this.position_ = anchor.getPosition();
        this.moveListener_ = google.maps.event.addListener(anchor, 'position_changed', () => {
          this.setPosition(anchor.getPosition());
        });
      }

      this.setMap(map);

      if (this.div_) {
        this.panBox_();
      }
    }

    /**
     * Removes the InfoBox from the map.
     */
    close() {
      if (this.closeListener_) {
        google.maps.event.removeListener(this.closeListener_);
        this.closeListener_ = null;
      }

      if (this.eventListeners_) {
        this.eventListeners_.forEach((listener) => {
          google.maps.event.removeListener(listener);
        });
        this.eventListeners_ = null;
      }

      if (this.moveListener_) {
        google.maps.event.removeListener(this.moveListener_);
        this.moveListener_ = null;
      }

      if (this.contextListener_) {
        google.maps.event.removeListener(this.contextListener_);
        this.contextListener_ = null;
      }

      this.setMap(null);
    }
  }

  exports.InfoBox = InfoBox;
  exports.default = InfoBox;

  Object.defineProperty(exports, '__esModule', { value: true });

}));
//# sourceMappingURL=infobox.js.map
