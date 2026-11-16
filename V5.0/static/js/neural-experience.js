/**
 * neural-experience.js
 * Multi-Section Three.js Computational Intelligence Architecture & Silk Waves
 * Inspired by cyber_neural_core.jpg & neural_mesh_banner.jpg
 * Built specifically for Arpit Ramesan's Portfolio
 * Brave & WebGL Privacy Shields Compatible
 */

(function () {
    'use strict';

    // User preference for reduced motion - keep animation alive with graceful baseline speed
    const prefersReducedMotion = false;
    console.log('[Neural Experience] 3D Core Engine Loaded & Initializing...');

    // Helper: mobile viewport check
    function isMobile() {
        return window.innerWidth < 768;
    }

    // Helper: create resilient WebGLRenderer with fallback for Brave Shields
    function createSafeRenderer(params) {
        if (typeof THREE === 'undefined') return null;
        try {
            const defaults = {
                alpha: true,
                antialias: !isMobile(),
                powerPreference: 'default',
                failIfMajorPerformanceCaveat: false,
                preserveDrawingBuffer: false
            };
            return new THREE.WebGLRenderer(Object.assign(defaults, params || {}));
        } catch (e) {
            console.warn('WebGL initialization exception caught (Brave/privacy shield mode):', e);
            return null;
        }
    }

    // Crisp 2D orbital artwork for mobile browsers with unavailable/blocked WebGL.
    function renderHeroFallback(container) {
        if (!container) return;
        container.innerHTML = '';
        const ns = 'http://www.w3.org/2000/svg';
        const svg = document.createElementNS(ns, 'svg');
        svg.setAttribute('viewBox', '0 0 480 480');
        svg.setAttribute('width', '100%');
        svg.setAttribute('height', '100%');
        svg.setAttribute('role', 'img');
        svg.setAttribute('aria-label', 'Animated orbital neural core');
        svg.style.cssText = 'display:block;width:100%;height:100%;overflow:visible';
        const add = (tag, attrs) => {
            const node = document.createElementNS(ns, tag);
            Object.entries(attrs).forEach(([key, value]) => node.setAttribute(key, String(value)));
            svg.appendChild(node);
            return node;
        };
        const defs = document.createElementNS(ns, 'defs');
        const glow = document.createElementNS(ns, 'radialGradient');
        glow.setAttribute('id', 'hero-core-glow');
        [['0%', '#ff334b55'], ['48%', '#ffb30018'], ['100%', '#080a1100']].forEach(([offset, color]) => {
            const stop = document.createElementNS(ns, 'stop');
            stop.setAttribute('offset', offset); stop.setAttribute('stop-color', color); glow.appendChild(stop);
        });
        defs.appendChild(glow); svg.appendChild(defs);
        add('circle', {cx:240,cy:240,r:190,fill:'url(#hero-core-glow)'});
        add('circle', {cx:240,cy:240,r:174,fill:'none',stroke:'#f5f5f566','stroke-width':1,'stroke-dasharray':'1 9'});
        add('ellipse', {cx:240,cy:240,rx:136,ry:54,fill:'none',stroke:'#ff334b', 'stroke-width':2.2,transform:'rotate(52 240 240)'});
        add('ellipse', {cx:240,cy:240,rx:132,ry:60,fill:'none',stroke:'#ffb300', 'stroke-width':1.7,transform:'rotate(-38 240 240)'});
        add('ellipse', {cx:240,cy:240,rx:148,ry:43,fill:'none',stroke:'#f5f5f5cc','stroke-width':1.4,transform:'rotate(-15 240 240)'});
        for (let i = 0; i < 190; i++) {
            const angle = i * 2.399963229728653;
            const radius = 7 + Math.sqrt(i / 190) * 67;
            const x = 240 + Math.cos(angle) * radius;
            const y = 240 + Math.sin(angle) * radius;
            const palette = ['#ff334b','#ffb300','#f5f5f5'];
            const color = palette[i % palette.length];
            add('circle', {cx:x.toFixed(2),cy:y.toFixed(2),r:(i%7===0?2.1:1.35),fill:color,opacity:(.48+((i*17)%50)/100).toFixed(2)});
        }
        add('circle', {cx:240,cy:240,r:4,fill:'#fff',filter:'drop-shadow(0 0 8px #ff334b)'});
        container.appendChild(svg);
    }

    // Global scroll tracker for reactive speeds
    let globalScrollY = window.scrollY || 0;
    let scrollVelocity = 0;
    let lastScrollTime = Date.now();
    window.addEventListener('scroll', () => {
        const now = Date.now();
        const dt = Math.max(1, now - lastScrollTime);
        const currentY = window.scrollY || 0;
        scrollVelocity = (currentY - globalScrollY) / dt;
        globalScrollY = currentY;
        lastScrollTime = now;
    }, { passive: true });


    /**
     * 1. HERO THREE.JS INTELLIGENCE CONSTRUCT
     * Container: #hero-three-canvas
     * Recreates cyber_neural_core.jpg:
     * - Multi-ring concentric cybernetic orbital rings (crimson, gold/amber, silver)
     * - Dense glowing point cloud / particle core
     * - Signal relays traversing orbits
     * - Reactive to mouse parallax and page scroll
     */
    function initHeroConstruct() {
        const container = document.getElementById('hero-three-canvas');
        if (!container || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        const width = container.clientWidth || 480;
        const height = container.clientHeight || 520;

        const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 1000);
        camera.position.z = 21;

        const renderer = createSafeRenderer();
        if (!renderer) { renderHeroFallback(container); return; }
        let contextLost = false;
        renderer.domElement.addEventListener('webglcontextlost', (event) => {
            event.preventDefault();
            contextLost = true;
            renderHeroFallback(container);
        }, { once: true });

        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.2 : 1.8));
        renderer.setClearColor(0x000000, 0);
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const constructGroup = new THREE.Group();
        scene.add(constructGroup);

        const colorRed = 0xFF334B;
        const colorAmber = 0xFFB300;
        const colorWhite = 0xF5F5F5;

        // A. Dense Particle Core
        const coreParticleCount = isMobile() ? 350 : 750;
        const coreGeometry = new THREE.BufferGeometry();
        const corePositions = new Float32Array(coreParticleCount * 3);
        const coreColors = new Float32Array(coreParticleCount * 3);

        const c1 = new THREE.Color(colorRed);
        const c2 = new THREE.Color(colorAmber);
        const c3 = new THREE.Color(colorWhite);

        for (let i = 0; i < coreParticleCount; i++) {
            const u = Math.random();
            const v = Math.random();
            const theta = u * 2.0 * Math.PI;
            const phi = Math.acos(2.0 * v - 1.0);
            const r = 2.2 * Math.cbrt(Math.random());

            const sinPhi = Math.sin(phi);
            corePositions[i * 3] = r * sinPhi * Math.cos(theta);
            corePositions[i * 3 + 1] = r * sinPhi * Math.sin(theta);
            corePositions[i * 3 + 2] = r * Math.cos(phi);

            let chosenColor = (r < 1.0) ? c2 : (Math.random() > 0.4 ? c1 : c3);
            coreColors[i * 3] = chosenColor.r;
            coreColors[i * 3 + 1] = chosenColor.g;
            coreColors[i * 3 + 2] = chosenColor.b;
        }

        coreGeometry.setAttribute('position', new THREE.BufferAttribute(corePositions, 3));
        coreGeometry.setAttribute('color', new THREE.BufferAttribute(coreColors, 3));

        const coreMaterial = new THREE.PointsMaterial({
            size: isMobile() ? 0.12 : 0.16,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending
        });

        const coreMesh = new THREE.Points(coreGeometry, coreMaterial);
        constructGroup.add(coreMesh);

        // B. Concentric Orbital Rings
        const ringConfigs = [
            { radius: 3.8, tube: 0.03, color: colorRed, rotX: 0.8, rotY: 0.2, rotZ: 0.1, speed: 0.008 },
            { radius: 4.6, tube: 0.025, color: colorAmber, rotX: -0.6, rotY: 0.5, rotZ: -0.3, speed: -0.006 },
            { radius: 5.5, tube: 0.02, color: 0xFFFFFF, rotX: 1.2, rotY: -0.4, rotZ: 0.4, speed: 0.005 },
            { radius: 6.2, tube: 0.035, color: colorRed, rotX: -1.0, rotY: -0.7, rotZ: 0.2, speed: 0.004 }
        ];

        const ringMeshes = [];
        ringConfigs.forEach(cfg => {
            const ringGeo = new THREE.TorusGeometry(cfg.radius, cfg.tube, 8, isMobile() ? 40 : 80);
            const ringMat = new THREE.MeshBasicMaterial({
                color: cfg.color,
                transparent: true,
                opacity: 0.75,
                blending: THREE.AdditiveBlending
            });
            const ring = new THREE.Mesh(ringGeo, ringMat);
            ring.rotation.set(cfg.rotX, cfg.rotY, cfg.rotZ);
            constructGroup.add(ring);
            ringMeshes.push({ mesh: ring, speed: cfg.speed });
        });

        // C. Segmented Dotted Outer Rim
        const outerDotsCount = isMobile() ? 50 : 100;
        const outerDotsGeo = new THREE.BufferGeometry();
        const outerDotsPos = new Float32Array(outerDotsCount * 3);
        const rimRadius = 7.0;

        for (let i = 0; i < outerDotsCount; i++) {
            const angle = (i / outerDotsCount) * Math.PI * 2;
            outerDotsPos[i * 3] = Math.cos(angle) * rimRadius;
            outerDotsPos[i * 3 + 1] = Math.sin(angle) * rimRadius;
            outerDotsPos[i * 3 + 2] = 0;
        }

        outerDotsGeo.setAttribute('position', new THREE.BufferAttribute(outerDotsPos, 3));
        const outerDotsMat = new THREE.PointsMaterial({
            color: colorWhite,
            size: 0.15,
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending
        });
        const outerDotsMesh = new THREE.Points(outerDotsGeo, outerDotsMat);
        outerDotsMesh.rotation.x = 0.5;
        constructGroup.add(outerDotsMesh);

        // Mouse Parallax
        let mouseX = 0, mouseY = 0;
        let targetRotY = 0, targetRotX = 0;

        window.addEventListener('mousemove', (e) => {
            const rect = container.getBoundingClientRect();
            mouseX = ((e.clientX - rect.left) / width - 0.5) * 1.5;
            mouseY = ((e.clientY - rect.top) / height - 0.5) * 1.5;
        }, { passive: true });

        // Resize handler
        function onResize() {
            if (!container) return;
            const newW = container.clientWidth || 480;
            const newH = container.clientHeight || 520;
            camera.aspect = newW / newH;
            camera.updateProjectionMatrix();
            renderer.setSize(newW, newH);
        }
        window.addEventListener('resize', onResize);

        // Visibility Observer
        let isVisible = true;
        const observer = new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
        }, { threshold: 0.05 });
        observer.observe(container);

        const clock = new THREE.Clock();
        function animate() {
            if (contextLost) return;
            requestAnimationFrame(animate);
            if (!isVisible) return;

            const elapsed = clock.getElapsedTime();

            if (!prefersReducedMotion) {
                // Rotation influenced by scroll velocity
                const scrollBoost = Math.min(Math.abs(scrollVelocity) * 0.015, 0.05);
                constructGroup.rotation.y += 0.003 + scrollBoost;
                constructGroup.rotation.x = Math.sin(elapsed * 0.5) * 0.1 + (globalScrollY * 0.0003);

                ringMeshes.forEach(r => {
                    r.mesh.rotation.z += r.speed;
                });
                outerDotsMesh.rotation.z -= 0.002;

                targetRotY += (mouseX - targetRotY) * 0.05;
                targetRotX += (mouseY - targetRotX) * 0.05;
                constructGroup.rotation.y += targetRotY * 0.02;
                constructGroup.rotation.x += targetRotX * 0.02;
            }

            renderer.render(scene, camera);
        }
        animate();
    }


    /**
     * 2. SECTION 02: CREATIVE LAB THREE.JS AUDIO-VISUAL WAVE PARTICLES
     * Container: #creative-three-canvas
     * Dynamic soundwave/cinema ribbons flowing horizontally across the creative section.
     * Speed and wave amplitude react directly to user scroll.
     */
    function initCreativeWaveCanvas() {
        const container = document.getElementById('creative-three-canvas');
        if (!container || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        let width = container.clientWidth || window.innerWidth;
        let height = container.clientHeight || 800;

        const camera = new THREE.PerspectiveCamera(55, width / height, 1, 1000);
        camera.position.set(0, 0, 350);

        const renderer = createSafeRenderer();
        if (!renderer) return;

        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.2));
        renderer.setClearColor(0x000000, 0);
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        // Flowing Sine Harmonic Particle Wave Lines (Cinema Audio-Visual representation)
        const waveLayers = 4;
        const pointsPerLayer = isMobile() ? 70 : 140;
        const waveColors = [0xA855F7, 0xEC4899, 0xFF334B, 0x8B5CF6];
        const layerMeshes = [];

        for (let l = 0; l < waveLayers; l++) {
            const geo = new THREE.BufferGeometry();
            const positions = new Float32Array(pointsPerLayer * 3);

            for (let i = 0; i < pointsPerLayer; i++) {
                const x = ((i / (pointsPerLayer - 1)) - 0.5) * (width * 1.3);
                positions[i * 3] = x;
                positions[i * 3 + 1] = 0;
                positions[i * 3 + 2] = (l - 1.5) * 50;
            }

            geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            const mat = new THREE.PointsMaterial({
                color: waveColors[l],
                size: isMobile() ? 2.5 : 3.5,
                transparent: true,
                opacity: 0.55 - (l * 0.1),
                blending: THREE.AdditiveBlending
            });

            const points = new THREE.Points(geo, mat);
            scene.add(points);
            layerMeshes.push({ points, geo, layerIndex: l });
        }

        function onResize() {
            if (!container) return;
            width = container.clientWidth || window.innerWidth;
            height = container.clientHeight || 800;
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        }
        window.addEventListener('resize', onResize);

        let isVisible = false;
        const observer = new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
        }, { threshold: 0.05 });
        observer.observe(container);

        const clock = new THREE.Clock();
        function animate() {
            requestAnimationFrame(animate);
            if (!isVisible) return;

            const t = clock.getElapsedTime();
            const scrollInfluence = globalScrollY * 0.003;

            if (!prefersReducedMotion) {
                layerMeshes.forEach(item => {
                    const pos = item.geo.attributes.position.array;
                    const idx = item.layerIndex;
                    for (let i = 0; i < pointsPerLayer; i++) {
                        const x = pos[i * 3];
                        // Dual harmonic sin/cos wave with scroll reactive amplitude
                        const waveY = Math.sin(x * 0.004 + t * 1.2 + idx * 0.8 + scrollInfluence) * 60 +
                                      Math.cos(x * 0.008 + t * 0.9) * 30 +
                                      (idx * 25 - 35);
                        pos[i * 3 + 1] = waveY;
                    }
                    item.geo.attributes.position.needsUpdate = true;
                });
            }

            renderer.render(scene, camera);
        }
        animate();
    }


    /**
     * 3. SECTION 03: TIMELINE THREE.JS NEURAL SYNAPSE CONSTELLATION
     * Container: #timeline-three-canvas
     * Chronological synaptic nodes linked with subtle glowing telemetry vectors.
     * Reacts directly to scroll position to highlight trajectory progress.
     */
    function initTimelineCanvas() {
        const container = document.getElementById('timeline-three-canvas');
        if (!container || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        let width = container.clientWidth || window.innerWidth;
        let height = container.clientHeight || 600;

        const camera = new THREE.PerspectiveCamera(50, width / height, 1, 1000);
        camera.position.set(0, 0, 300);

        const renderer = createSafeRenderer();
        if (!renderer) return;

        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.2));
        renderer.setClearColor(0x000000, 0);
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        // Synaptic Nodes Constellation
        const nodeCount = isMobile() ? 30 : 60;
        const nodeGeo = new THREE.BufferGeometry();
        const nodePos = new Float32Array(nodeCount * 3);
        const nodeColors = new Float32Array(nodeCount * 3);

        const redColor = new THREE.Color(0xFF334B);
        const amberColor = new THREE.Color(0xFFB300);

        for (let i = 0; i < nodeCount; i++) {
            nodePos[i * 3] = (Math.random() - 0.5) * width * 0.9;
            nodePos[i * 3 + 1] = (Math.random() - 0.5) * height * 0.85;
            nodePos[i * 3 + 2] = (Math.random() - 0.5) * 120;

            const c = (Math.random() > 0.4) ? redColor : amberColor;
            nodeColors[i * 3] = c.r;
            nodeColors[i * 3 + 1] = c.g;
            nodeColors[i * 3 + 2] = c.b;
        }

        nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3));
        nodeGeo.setAttribute('color', new THREE.BufferAttribute(nodeColors, 3));

        const nodeMat = new THREE.PointsMaterial({
            size: 3.5,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });

        const nodePoints = new THREE.Points(nodeGeo, nodeMat);
        scene.add(nodePoints);

        // Dynamic Connecting Lines between nearby nodes
        const maxLines = isMobile() ? 25 : 50;
        const lineGeo = new THREE.BufferGeometry();
        const linePositions = new Float32Array(maxLines * 2 * 3);
        lineGeo.setAttribute('position', new THREE.BufferAttribute(linePositions, 3));

        const lineMat = new THREE.LineBasicMaterial({
            color: 0xFF334B,
            transparent: true,
            opacity: 0.25,
            blending: THREE.AdditiveBlending
        });
        const lineMesh = new THREE.LineSegments(lineGeo, lineMat);
        scene.add(lineMesh);

        function updateConnections() {
            let lineIdx = 0;
            for (let i = 0; i < nodeCount && lineIdx < maxLines; i++) {
                for (let j = i + 1; j < nodeCount && lineIdx < maxLines; j++) {
                    const dx = nodePos[i * 3] - nodePos[j * 3];
                    const dy = nodePos[i * 3 + 1] - nodePos[j * 3 + 1];
                    const dz = nodePos[i * 3 + 2] - nodePos[j * 3 + 2];
                    const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);

                    if (dist < 130) {
                        linePositions[lineIdx * 6] = nodePos[i * 3];
                        linePositions[lineIdx * 6 + 1] = nodePos[i * 3 + 1];
                        linePositions[lineIdx * 6 + 2] = nodePos[i * 3 + 2];

                        linePositions[lineIdx * 6 + 3] = nodePos[j * 3];
                        linePositions[lineIdx * 6 + 4] = nodePos[j * 3 + 1];
                        linePositions[lineIdx * 6 + 5] = nodePos[j * 3 + 2];
                        lineIdx++;
                    }
                }
            }
            lineGeo.attributes.position.needsUpdate = true;
        }
        updateConnections();

        function onResize() {
            if (!container) return;
            width = container.clientWidth || window.innerWidth;
            height = container.clientHeight || 600;
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        }
        window.addEventListener('resize', onResize);

        let isVisible = false;
        const observer = new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
        }, { threshold: 0.05 });
        observer.observe(container);

        function animate() {
            requestAnimationFrame(animate);
            if (!isVisible) return;

            if (!prefersReducedMotion) {
                // Slow ambient orbital rotation drifting with user scroll
                nodePoints.rotation.y = globalScrollY * 0.0004;
                lineMesh.rotation.y = globalScrollY * 0.0004;
                nodePoints.rotation.x = Math.sin(globalScrollY * 0.0008) * 0.1;
                lineMesh.rotation.x = nodePoints.rotation.x;
            }

            renderer.render(scene, camera);
        }
        animate();
    }


    /**
     * 4. SECTION 04: TECHNICAL SYSTEMS THREE.JS DATA GRID MATRIX
     * Container: #technical-three-canvas
     * Cybernetic lattice matrix reflecting distributed backend architecture & AI graphs.
     * Shifts perspective according to scroll elevation.
     */
    function initTechnicalGridCanvas() {
        const container = document.getElementById('technical-three-canvas');
        if (!container || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        let width = container.clientWidth || window.innerWidth;
        let height = container.clientHeight || 700;

        const camera = new THREE.PerspectiveCamera(50, width / height, 1, 1000);
        camera.position.set(0, 120, 260);
        camera.lookAt(0, 0, 0);

        const renderer = createSafeRenderer();
        if (!renderer) return;

        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.2));
        renderer.setClearColor(0x000000, 0);
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        // Infinite Cybernetic Wireframe Lattice Grid
        const gridHelper = new THREE.GridHelper(500, isMobile() ? 24 : 40, 0xFFB300, 0x22C55E);
        gridHelper.material.transparent = true;
        gridHelper.material.opacity = 0.22;
        gridHelper.position.y = -40;
        scene.add(gridHelper);

        // Floating Data Blocks (Representing microservices & AI models)
        const blockCount = isMobile() ? 12 : 24;
        const blockGroup = new THREE.Group();
        scene.add(blockGroup);

        const boxGeo = new THREE.BoxGeometry(8, 8, 8);
        const amberMat = new THREE.MeshBasicMaterial({ color: 0xFFB300, wireframe: true, transparent: true, opacity: 0.45 });
        const greenMat = new THREE.MeshBasicMaterial({ color: 0x22C55E, wireframe: true, transparent: true, opacity: 0.45 });

        const blocks = [];
        for (let b = 0; b < blockCount; b++) {
            const mat = (b % 2 === 0) ? amberMat : greenMat;
            const mesh = new THREE.Mesh(boxGeo, mat);
            mesh.position.set(
                (Math.random() - 0.5) * 360,
                Math.random() * 80 - 20,
                (Math.random() - 0.5) * 360
            );
            blockGroup.add(mesh);
            blocks.push({
                mesh,
                rotSpeedX: (Math.random() - 0.5) * 0.02,
                rotSpeedY: (Math.random() - 0.5) * 0.02,
                baseY: mesh.position.y
            });
        }

        function onResize() {
            if (!container) return;
            width = container.clientWidth || window.innerWidth;
            height = container.clientHeight || 700;
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        }
        window.addEventListener('resize', onResize);

        let isVisible = false;
        const observer = new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
        }, { threshold: 0.05 });
        observer.observe(container);

        const clock = new THREE.Clock();
        function animate() {
            requestAnimationFrame(animate);
            if (!isVisible) return;

            const t = clock.getElapsedTime();

            if (!prefersReducedMotion) {
                // Scroll pulls camera across data plane
                gridHelper.position.z = (globalScrollY * 0.08) % (500 / 40);
                gridHelper.rotation.y = Math.sin(t * 0.2) * 0.03;

                blocks.forEach((blk, idx) => {
                    blk.mesh.rotation.x += blk.rotSpeedX;
                    blk.mesh.rotation.y += blk.rotSpeedY;
                    blk.mesh.position.y = blk.baseY + Math.sin(t * 1.5 + idx) * 8;
                });
            }

            renderer.render(scene, camera);
        }
        animate();
    }


    /**
     * 5. SECTION 05: BANNER CALL TO ACTION - PHOTONIC SILK WAVES
     * Container: #wavy-mesh-canvas
     * Recreates neural_mesh_banner.jpg:
     * - Fluid undulating obsidian silk mesh with dual red & gold photonic harmonic waves
     */
    function initWavySilkMesh() {
        const container = document.getElementById('wavy-mesh-canvas');
        if (!container || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        const width = container.clientWidth || window.innerWidth;
        const height = container.clientHeight || 450;

        const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 1000);
        camera.position.set(0, -6, 14);
        camera.lookAt(0, 0, 0);

        const renderer = createSafeRenderer({ antialias: false });
        if (!renderer) return;

        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.0 : 1.4));
        renderer.setClearColor(0x000000, 0);
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        const planeW = 32;
        const planeH = 16;
        const segW = isMobile() ? 28 : 56;
        const segH = isMobile() ? 20 : 40;

        const planeGeo = new THREE.PlaneGeometry(planeW, planeH, segW, segH);

        const planeMat = new THREE.MeshBasicMaterial({
            color: 0xFF334B,
            wireframe: true,
            transparent: true,
            opacity: 0.35,
            blending: THREE.AdditiveBlending
        });

        const waveMesh = new THREE.Mesh(planeGeo, planeMat);
        waveMesh.rotation.x = -Math.PI / 3;
        scene.add(waveMesh);

        const goldMat = new THREE.MeshBasicMaterial({
            color: 0xFFB300,
            wireframe: true,
            transparent: true,
            opacity: 0.2,
            blending: THREE.AdditiveBlending
        });
        const goldWaveMesh = new THREE.Mesh(planeGeo.clone(), goldMat);
        goldWaveMesh.position.z = -0.5;
        goldWaveMesh.rotation.x = -Math.PI / 3;
        scene.add(goldWaveMesh);

        const posAttr = planeGeo.attributes.position;
        const origPositions = new Float32Array(posAttr.array.length);
        origPositions.set(posAttr.array);

        const goldPosAttr = goldWaveMesh.geometry.attributes.position;

        function onResize() {
            if (!container) return;
            const newW = container.clientWidth || window.innerWidth;
            const newH = container.clientHeight || 450;
            camera.aspect = newW / newH;
            camera.updateProjectionMatrix();
            renderer.setSize(newW, newH);
        }
        window.addEventListener('resize', onResize);

        let isVisible = true;
        const observer = new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
        }, { threshold: 0.05 });
        observer.observe(container);

        const clock = new THREE.Clock();
        function animate() {
            requestAnimationFrame(animate);
            if (!isVisible) return;

            const t = clock.getElapsedTime() * 0.8;
            const scrollShift = globalScrollY * 0.002;

            if (!prefersReducedMotion) {
                for (let i = 0; i < posAttr.count; i++) {
                    const x = origPositions[i * 3];
                    const y = origPositions[i * 3 + 1];

                    const z = Math.sin(x * 0.35 + t + scrollShift) * 1.4 +
                              Math.cos(y * 0.45 + t * 0.7) * 1.1 +
                              Math.sin((x + y) * 0.25 + t * 1.2) * 0.6;

                    posAttr.setZ(i, z);
                    goldPosAttr.setZ(i, z * 0.85);
                }
                posAttr.needsUpdate = true;
                goldPosAttr.needsUpdate = true;
            }

            renderer.render(scene, camera);
        }
        animate();
    }


    /**
     * 6. FOOTER THREE.JS AMBIENT WIREFRAME MATRIX
     * Container: #footer-three-canvas
     * An ambient cyber horizon with slow-traveling luminous red/amber vectors,
     * giving the footer depth without overloading mobile GPUs.
     */
    function initFooterWireframeCanvas() {
        const container = document.getElementById('footer-three-canvas');
        if (!container || typeof THREE === 'undefined') return;

        const scene = new THREE.Scene();
        let width = container.clientWidth || window.innerWidth;
        let height = container.clientHeight || 350;

        const camera = new THREE.PerspectiveCamera(50, width / height, 1, 1000);
        camera.position.set(0, 40, 180);
        camera.lookAt(0, 0, 0);

        const renderer = createSafeRenderer({ antialias: false });
        if (!renderer) return;

        renderer.setSize(width, height);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.2));
        renderer.setClearColor(0x000000, 0);
        container.innerHTML = '';
        container.appendChild(renderer.domElement);

        // Ground wireframe horizon
        const grid = new THREE.GridHelper(300, isMobile() ? 16 : 30, 0xFF334B, 0x331018);
        grid.position.y = -20;
        grid.material.transparent = true;
        grid.material.opacity = 0.25;
        scene.add(grid);

        // Ambient floating data nodes
        const particleCount = isMobile() ? 25 : 50;
        const pGeo = new THREE.BufferGeometry();
        const pPos = new Float32Array(particleCount * 3);

        for (let i = 0; i < particleCount; i++) {
            pPos[i * 3] = (Math.random() - 0.5) * 260;
            pPos[i * 3 + 1] = Math.random() * 50 - 15;
            pPos[i * 3 + 2] = (Math.random() - 0.5) * 200;
        }

        pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
        const pMat = new THREE.PointsMaterial({
            color: 0xFF334B,
            size: 2.5,
            transparent: true,
            opacity: 0.5,
            blending: THREE.AdditiveBlending
        });

        const points = new THREE.Points(pGeo, pMat);
        scene.add(points);

        function onResize() {
            if (!container) return;
            width = container.clientWidth || window.innerWidth;
            height = container.clientHeight || 350;
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        }
        window.addEventListener('resize', onResize);

        let isVisible = false;
        const observer = new IntersectionObserver(([entry]) => {
            isVisible = entry.isIntersecting;
        }, { threshold: 0.05 });
        observer.observe(container);

        const clock = new THREE.Clock();
        function animate() {
            requestAnimationFrame(animate);
            if (!isVisible) return;

            const t = clock.getElapsedTime();

            if (!prefersReducedMotion) {
                grid.position.z = (t * 12) % (300 / (isMobile() ? 16 : 30));
                points.rotation.y = t * 0.02;
            }

            renderer.render(scene, camera);
        }
        animate();
    }


    /**
     * 7. SCROLL-BASED REVEAL OBSERVER
     */
    function initScrollObserver() {
        if (prefersReducedMotion) {
            document.querySelectorAll('.scroll-reveal').forEach(el => {
                el.classList.add('scroll-revealed');
            });
            return;
        }

        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('scroll-revealed');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.12,
            rootMargin: '0px 0px -40px 0px'
        });

        document.querySelectorAll('.scroll-reveal').forEach(el => {
            revealObserver.observe(el);
        });
    }

    // Initialize all custom section-specific 3D systems
    let threeRetryCount = 0;
    function initAllVisualizers() {
        if (typeof THREE === 'undefined') {
            if (threeRetryCount++ < 10) {
                setTimeout(initAllVisualizers, 150);
                return;
            }
            renderHeroFallback(document.getElementById('hero-three-canvas'));
            initScrollObserver();
            return;
        }
        try {
            initHeroConstruct();
        } catch (error) {
            console.warn('[Hero] Falling back to 2D orbital artwork:', error);
            renderHeroFallback(document.getElementById('hero-three-canvas'));
        }
        initCreativeWaveCanvas();
        initTimelineCanvas();
        initTechnicalGridCanvas();
        initWavySilkMesh();
        initFooterWireframeCanvas();
        initScrollObserver();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAllVisualizers);
    } else {
        initAllVisualizers();
    }
})();
