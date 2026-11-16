# 3D Coin Navigation Gateway — Technical Documentation

## 1. Overview & System Objective

The **3D Coin Navigation Gateway** is an interactive, WebGL-driven hero experience implemented within a Flask web architecture. It replaces standard button-based navigation on the root route (`/`) with an interactive, revolving 3D coin built using **Three.js**.

The coin represents the dual professional ethos of **Arpit Ramesan** — **"Neuro-Symbolic AI"**:
* **Side A (The Neural / Creative):** Explores generative media, literary works, digital storytelling, and intuitive artistic synthesis, routing directly to `/creative`.
* **Side B (The Symbolic / Technical):** Showcases backend architecture, discrete AI systems, scalable APIs, and deterministic engineering, routing directly to `/technical`.

```
                   +-------------------------------+
                   |       Flask App (app.py)      |
                   +---------------+---------------+
                                   | Serves '/'
                                   v
                   +-------------------------------+
                   |      templates/index.html     |
                   +---------------+---------------+
                                   |
         +-------------------------+-------------------------+
         |                                                   |
         v                                                   v
+-------------------------------+                 +-------------------------------+
|    Three.js 3D Canvas Scene   |                 | Cinematic Gateway Loader (UI) |
|   (#coin-canvas-container)    |                 |    (#coin-gateway-loader)     |
+---------------+---------------+                 +---------------+---------------+
                |                                                 ^
                | Pointer Click Event                             | Climax Trigger
                +-------------------------------------------------+
                                        |
                 +----------------------+----------------------+
                 | Evaluates facing vector (normalA.z >= 0)    |
                 +----------------------+----------------------+
                                        |
                +-----------------------+-----------------------+
                |                                               |
                v                                               v
        [Side A: Creative]                              [Side B: Technical]
      window.location = '/creative'                   window.location = '/technical'
```

---

## 2. File Architecture & Dependencies

| File Path | Role | Description |
| :--- | :--- | :--- |
| `templates/index.html` | Template View | Jinja2 template containing the canvas container, dynamic HUD badge, accessible fallbacks, and the loading overlay. |
| `static/js/coin-gateway.js` | 3D Engine & Logic | Self-contained Vanilla JS script that generates procedural canvas textures, initializes Three.js, manages raycasting, and choreographs the cinematic flip. |
| `static/js/three.min.js` | Local Dependency | Local offline fallback for Three.js (r128), ensuring resilience if the CDN is unreachable. |
| `app.py` | Flask Backend | Configures CSP headers to allow `https://cdnjs.cloudflare.com` and dynamic caching rules for the application. |

---

## 3. The 3D Coin Model Technical Specifications

### 3.1 Geometry Configuration
The coin is constructed using `THREE.CylinderGeometry`:
```javascript
const coinRadius = 2.45;
const coinThickness = 0.22;
const radialSegments = 96;

const geometry = new THREE.CylinderGeometry(coinRadius, coinRadius, coinThickness, radialSegments);
geometry.rotateX(Math.PI / 2);
```

#### Cap UV Orientation Transformation:
By default, `THREE.CylinderGeometry` is aligned along the Y-axis (height along Y, top cap at $+Y$, bottom cap at $-Y$). 
To make the coin stand vertically and rotate around its vertical Y-axis:
1. `geometry.rotateX(Math.PI / 2)` transforms the cylinder so the top cap faces $+Z$ and the bottom cap faces $-Z$.
2. To align procedural text rendering with the transformed cylinder cap UV mapping, both procedural canvas 2D contexts apply a $-90^\circ$ rotation:
```javascript
ctx.save();
ctx.translate(512, 512);
ctx.rotate(-Math.PI / 2);
// ... render typography and accents ...
ctx.restore();
```
This guarantees that **both** the "CREATIVE" and "TECHNICAL" faces render perfectly horizontal, upright, and readable from left-to-right when rotated to face the viewer.

---

### 3.2 Dynamic Procedural Texture Generation (Zero Asset Overhead)
Rather than loading raster image files that cause network latency or layout shifts, both coin faces are generated dynamically via high-resolution ($1024 \times 1024$) HTML5 2D canvases:

#### Side A: The Neural / Creative Face
* **Palette:** Void radial gradient (`#1f092e` $\to$ `#11041a` $\to$ `#05010a`).
* **Visual Elements:**
  * Glowing magenta outer ring (`#a855f7`) with a 20px blur drop shadow.
  * Secondary dashed orbital ring (`rgba(236, 72, 153, 0.5)`).
  * 48 peripheral dial tick marks with major compass highlights.
  * Interconnected generative neural network graph with quadratic curve synaptic lines and glowing magenta node hubs.
  * Radial gradient ambient aura.
* **Typography:**
  * Eyebrow: `PARADIGM 01 // NEURAL` (`JetBrains Mono`).
  * Hero Word: `CREATIVE` (`Sora` 84px bold with intense magenta glow).
  * Subtitle: `INTUITION • NARRATIVE • MEDIA`.

#### Side B: The Symbolic / Technical Face
* **Palette:** Deep terminal cyber radial gradient (`#062035` $\to$ `#03101c` $\to$ `#01050a`).
* **Visual Elements:**
  * High-voltage cyan outer ring (`#06b6d4`) with cyan glow.
  * Concentric HUD radar targeting circles with dashed crosshairs.
  * Orthogonal circuit traces with $90^\circ$ elbows and gold/cyan solder terminal pads.
  * Central logic core demarcation frame.
* **Typography:**
  * Eyebrow: `PARADIGM 02 // SYMBOLIC` (`JetBrains Mono`).
  * Hero Word: `TECHNICAL` (`Sora` 84px bold with cyber cyan glow).
  * Subtitle: `>_ ARCHITECTURE • SYSTEMS • APIS`.

#### Coin Rim Material (The Metallic Edge)
* **Material Type:** `THREE.MeshStandardMaterial` with `metalness: 0.92`, `roughness: 0.18`, and base color `0xd8d8d8`.
* **Procedural Bump Map:** A $512 \times 64$ canvas containing fine alternating vertical stripes ($24 \times$ horizontal wrapping) creates physical milled coin ridges (teeth) that scatter specular reflections dynamically.

---

## 4. Lighting & Environment Architecture

```
                  Key PointLight (White, 2.4)
                      [4.5, 4.5, 6.0]
                            \
                             \  (Dynamic orbit glints)
                              v
    Left Rim Light   --->  [ 3D COIN ]  <---   Right Rim Light
 (Magenta, 2.0 at -5.5)                       (Cyan, 2.0 at +5.5)
                              ^
                              |
                     Ambient Light (0.85)
```

1. **Alpha Background Transparency:** The WebGL renderer initializes with `alpha: true` and `renderer.setClearColor(0x000000, 0)`, allowing the dark background grid and Tailwind gradients from `base.html` to shine through without seams.
2. **Ambient Light (`0.85`):** Guarantees base legibility of canvas face textures from all angles.
3. **Key Point Light (`2.4` intensity):** Casts dynamic highlights across the milled metallic rim as the coin spins. It also orbits slightly in the animation loop:
   $$\text{pos.x} = \sin(t \cdot 0.8) \cdot 4 + 2, \quad \text{pos.y} = \cos(t \cdot 0.6) \cdot 3 + 3$$
4. **Thematic Split Rim Lights:**
   * **Left Point Light (Magenta `#a855f7`):** Casts purple rim sheen onto the Creative face.
   * **Right Point Light (Cyan `#06b6d4`):** Casts electric cyan rim sheen onto the Technical face.

---

## 5. Animation States & Interaction Physics

The coin controller implements a state machine with three operational modes:

| State | Behavior | Visual Feedback |
| :--- | :--- | :--- |
| **Idle** | Slow continuous rotation on Y-axis ($\omega = 0.0075\text{ rad/f}$), gentle Y-axis float ($\Delta y = \sin(1.6t) \cdot 0.12$), and subtle physical wobble on X/Z axes. | Dynamic HUD badge updates in real time to show whichever paradigm is currently facing forward. |
| **Hover** | Raycaster detects pointer intersection. Rotation decelerates smoothly towards 0 ($\text{lerp}(speed, 0, 0.12)$) allowing the user to read the facing text. Scale pops from $1.0$ to $1.08$. | Cursor switches to `pointer`. HUD badge elevates with glowing border and displays `CLICK TO ENTER: [PARADIGM]`. |
| **Flipping (Click)** | Triggered by mouse click or touch tap. Calculates the forward face normal. The coin enters rapid multi-revolution spin ($\Delta \theta_y = 8\pi$), scales up, and zooms forward along $+Z$ towards the camera. | Key light surges in brightness. Full-screen loading overlay fades in at $45\%$ completion. Once overlay is opaque, window redirects. |

### Mathematical Face Detection
Rather than relying on fragile angle bounds, the forward-facing paradigm is calculated using the normal vector transformed by the coin's world quaternion:
```javascript
const normalA = new THREE.Vector3(0, 0, 1).applyQuaternion(coinMesh.quaternion);
const chosenSide = (normalA.z >= 0) ? 'creative' : 'technical';
```
* If $\text{normalA.z} \ge 0$: Side A (**Creative**) is facing forward.
* If $\text{normalA.z} < 0$: Side B (**Technical**) is facing forward.

---

## 6. Cinematic Gateway Loading Screen

When the user clicks the coin, the full-screen cinematic overlay (`#coin-gateway-loader`) dynamically configures itself according to the chosen paradigm:

```html
<!-- Fixed Overlay (z-index: 9999) -->
<div id="coin-gateway-loader" 
     class="fixed inset-0 flex flex-col items-center justify-center bg-[#050505]/95 backdrop-blur-2xl opacity-0 pointer-events-none transition-opacity duration-500 ease-out" 
     style="z-index: 9999;" role="status">
     <!-- Dynamic Dual Spinner, Status Text & Animated Progress Bar -->
</div>
```

* **If Creative is selected:**
  * Background glow orb shifts to glowing magenta (`bg-creative-magenta/30`).
  * Spinner pulses with magenta and pink counter-rotating arcs.
  * Status text: `ESTABLISHING NEURAL LINK` $\to$ `INITIALIZING CREATIVE PARADIGM...`.
  * Progress bar fills with `from-creative-magenta to-pink-500`.
  * Redirection target: `/creative`.

* **If Technical is selected:**
  * Background glow orb shifts to cyber cyan (`bg-tech-cyan/25`).
  * Spinner pulses with cyan and blue counter-rotating arcs.
  * Status text: `COMPILING LOGIC GATE PROTOCOL` $\to$ `INITIALIZING TECHNICAL ARCHITECTURE...`.
  * Progress bar fills with `from-tech-cyan to-blue-500`.
  * Redirection target: `/technical`.

---

## 7. Performance & Security Best Practices

1. **Selective Route Loading:**
   Three.js and `coin-gateway.js` are loaded **strictly** within `{% block scripts %}` on `index.html`. Pages like `/creative`, `/technical`, `/privacy`, and `/terms` do not load Three.js, preserving sub-second load times across the rest of the application.
2. **Content-Security-Policy (CSP) Compliance:**
   `app.py` specifies:
   ```python
   csp = (
       "default-src 'self'; "
       "script-src 'self' https://cdnjs.cloudflare.com; "
       ...
   )
   ```
   This prevents CSP violations while allowing the CDN script to execute.
3. **Offline / Network Resilience:**
   `templates/index.html` implements an automatic fallback check: if CDN Three.js fails to load, it immediately loads the local cached copy from `static/js/three.min.js`.
4. **Accessibility (A11y) & Reduced Motion:**
   * Screen reader and keyboard navigation links (`.sr-only` with focus styling) allow keyboard-only users to press `Tab` and navigate instantly.
   * Container supports `tabindex="0"`, `role="button"`, and keyboard activation via `Enter` or `Space`.
   * When `prefers-reduced-motion` is detected, rapid spinning is bypassed in favor of a clean, instantaneous fade transition.
   * `<noscript>` provides styled HTML fallback buttons for environments without JavaScript.
5. **Responsive Viewport Support:**
   A `window.resize` handler updates camera aspect ratio and scales camera distance ($Z = 9.2$ on mobile vs $Z = 7.8$ on desktop) to keep the coin centered and scaled across all mobile, tablet, and widescreen viewports.

---

## 8. Verification & Test Confirmation

* **Visual Test:** Verified in headless and full-browser subagent sessions. Both coin faces render horizontally, upright, with glowing drop shadows and sharp milled metallic ridges.
* **Interaction Test:** Hovering successfully slows rotation, pops scale by $8\%$, and updates the HUD indicator. Clicking initiates the cinematic flip, triggers the overlay, and cleanly routes to `/creative` or `/technical`.
