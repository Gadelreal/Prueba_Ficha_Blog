/** 
 * Modular Deep-Zoom Lightbox
 * Reusable system for OpenSeadragon integration
 */

(function() {
    // Inject required HTML structure if not present
    function injectHTML() {
        if (document.getElementById('osd-overlay')) return;

        const overlayHTML = `
            <div id="osd-overlay" class="osd-fullscreen-overlay">
                <button id="osd-close" class="osd-close-btn" title="Close viewer">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#101828" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                </button>
                <div id="openseadragon1" style="flex-grow: 1;"></div>
                
                <!-- Side Navigation Buttons -->
                <button id="osd-prev" class="osd-side-btn" title="Previous image">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"></polyline></svg>
                </button>
                <button id="osd-next" class="osd-side-btn" title="Next image">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
                </button>

                <div class="osd-controls">
                    <button id="osd-zoom-in" class="osd-btn" title="Zoom in">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#101828" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    </button>
                    <div id="osd-counter" class="osd-counter">1/1</div>
                    <button id="osd-zoom-out" class="osd-btn" title="Zoom out">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#101828" stroke-width="2"><line x1="5" y1="12" x2="19" y2="12"></line></svg>
                    </button>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', overlayHTML);
    }

    let viewer = null;

    /**
     * Initializes the lightbox sequence
     * @param {string} triggerSelector - CSS selector for the button(s) that open the lightbox
     * @param {Array} images - Array of image paths or tileSources
     */
    window.initDeepZoomLightbox = function(triggerSelector, images) {
        injectHTML();

        const trigger = document.querySelector(triggerSelector);
        if (!trigger) return;

        trigger.addEventListener('click', function() {
            const overlay = document.getElementById('osd-overlay');
            overlay.classList.add('active');
            document.body.style.overflow = 'hidden';

            if (!viewer) {
                viewer = OpenSeadragon({
                    id: "openseadragon1",
                    // prefixUrl: "./lib/openseadragon/images/", // Not needed for custom buttons
                    tileSources: images.map(url => ({ type: 'image', url: url })),
                    sequenceMode: true,
                    showReferenceStrip: false,
                    showFullPageControl: false,
                    showNavigationControl: false,
                    showSequenceControl: false,
                    zoomPerScroll: 1.5,
                    mouseNavEnabled: true,
                    visibilityRatio: 0.5,
                    maxZoomPixelRatio: 1,
                    minZoomImageRatio: 0.1,
                    defaultZoomLevel: 0,
                    constrainDuringPan: true
                });

                const updateCounter = () => {
                    document.getElementById('osd-counter').textContent = `${viewer.currentPage() + 1}/${viewer.tileSources.length}`;
                };

                viewer.addHandler('page', updateCounter);
                updateCounter();

                // Bind controls
                document.getElementById('osd-zoom-in').onclick = () => viewer.viewport.zoomBy(1.2).applyConstraints();
                document.getElementById('osd-zoom-out').onclick = () => viewer.viewport.zoomBy(1/1.2).applyConstraints();
                
                document.getElementById('osd-next').onclick = () => {
                    if (viewer.currentPage() < viewer.tileSources.length - 1) viewer.goToPage(viewer.currentPage() + 1);
                    else viewer.goToPage(0);
                };
                
                document.getElementById('osd-prev').onclick = () => {
                    if (viewer.currentPage() > 0) viewer.goToPage(viewer.currentPage() - 1);
                    else viewer.goToPage(viewer.tileSources.length - 1);
                };
            }
        });

        document.getElementById('osd-close').addEventListener('click', function() {
            document.getElementById('osd-overlay').classList.remove('active');
            document.body.style.overflow = 'auto';
        });
    };
})();
