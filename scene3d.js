// Global variables for 3D scene
let scene, camera, renderer, controls;
let sunLight, sunMesh;
let compassGroup, gridGroup, stickGroup;
let sunAzimuthDeg = 0;
let sunAltitudeRad = 0;
let currentLat = 30.588;
let currentLon = -97.929;
let initialCameraSet = false;
let textureLoader;

// Initialize 3D scene
function init3DScene() {
    const container = document.getElementById('canvas-container');
    if (!container) return;

    // Scene setup
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x87CEEB); // Sky blue

    // Camera setup - use window dimensions for full screen
    camera = new THREE.PerspectiveCamera(
        75,
        window.innerWidth / window.innerHeight,
        0.1,
        10000
    );
    camera.position.set(0, 2, 0); // Start at origin, 2m above ground

    // Renderer setup
    renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // OrbitControls for mouse interaction
    if (typeof THREE.OrbitControls !== 'undefined') {
        controls = new THREE.OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.05;
        controls.minDistance = 5;
        controls.maxDistance = 500;
    } else {
        console.warn('OrbitControls not loaded. Mouse controls disabled.');
    }

    // Create ground
    createGround();

    // Create compass
    createCompass();

    // Create grid
    createGrid();

    // Create stick
    createStick();

    // Create scene objects (trees, table)
    createSceneObjects();

    // Create sun (will be positioned by updateSunPosition)
    createSun();

    // Handle window resize
    window.addEventListener('resize', onWindowResize);

    // Start animation loop
    animate();
}

// Create ground with grass texture
function createGround() {
    const groundGeometry = new THREE.PlaneGeometry(2000, 2000);
    
    // Load grass texture
    textureLoader = new THREE.TextureLoader();
    const grassTexture = textureLoader.load('https://threejs.org/examples/textures/terrain/grasslight-big.jpg');
    grassTexture.wrapS = THREE.RepeatWrapping;
    grassTexture.wrapT = THREE.RepeatWrapping;
    grassTexture.repeat.set(100, 100); // Tile the texture across the ground
    
    const groundMaterial = new THREE.MeshStandardMaterial({ 
        map: grassTexture,
        roughness: 0.8,
        metalness: 0.1
    });
    const ground = new THREE.Mesh(groundGeometry, groundMaterial);
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = 0;
    ground.receiveShadow = true;
    scene.add(ground);
}

// Create compass with 8 directions
function createCompass() {
    compassGroup = new THREE.Group();
    const radius = 50;

    // Create compass circle
    const circleGeometry = new THREE.RingGeometry(radius - 0.5, radius + 0.5, 64);
    const circleMaterial = new THREE.MeshStandardMaterial({ 
        color: 0xffffff,
        emissive: 0x222222
    });
    const circle = new THREE.Mesh(circleGeometry, circleMaterial);
    circle.rotation.x = -Math.PI / 2;
    circle.position.y = 0.01;
    compassGroup.add(circle);

    // Directions: N, NE, E, SE, S, SW, W, NW
    // Using navigation azimuth convention: 0° = North, 90° = East, 180° = South, 270° = West
    // Coordinate system: North = -Z, East = +X, South = +Z, West = -X
    const directions = [
        { label: 'N', angle: 0 },                 // 0° North
        { label: 'NE', angle: Math.PI / 4 },      // 45° NE
        { label: 'E', angle: Math.PI / 2 },       // 90° East at +X
        { label: 'SE', angle: 3 * Math.PI / 4 },  // 135° SE
        { label: 'S', angle: Math.PI },           // 180° South at +Z
        { label: 'SW', angle: 5 * Math.PI / 4 },  // 225° SW
        { label: 'W', angle: 3 * Math.PI / 2 },   // 270° West at -X
        { label: 'NW', angle: 7 * Math.PI / 4 }   // 315° NW
    ];

    directions.forEach(dir => {
        // Position calculation uses same formula as sun position:
        // x = r * sin(angle) → East (+X) when angle = π/2
        // z = -r * cos(angle) → North (-Z) when angle = 0
        const x = radius * Math.sin(dir.angle);
        const z = -radius * Math.cos(dir.angle);

        // Create text sprite for label
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        context.fillStyle = '#000000';
        context.font = 'Bold 48px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(dir.label, 128, 32);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(8, 2, 1);
        sprite.position.set(x, 3, z);
        compassGroup.add(sprite);
    });

    compassGroup.position.y = 0.02;
    scene.add(compassGroup);
}

// Create latitude/longitude grid with labels
function createGrid() {
    gridGroup = new THREE.Group();
    const gridSize = 200;
    const gridDivisions = 20;
    const spacing = gridSize / gridDivisions;

    // Grid helper removed - was creating vertical lines going into the sky

    // Latitude lines (East-West, along X-axis)
    // Origin is at user's current location
    for (let i = -gridDivisions/2; i <= gridDivisions/2; i++) {
        if (i === 0) continue; // Skip center line
        
        const lineGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(-gridSize/2, 0.02, i * spacing),
            new THREE.Vector3(gridSize/2, 0.02, i * spacing)
        ]);
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x666666 });
        const line = new THREE.Line(lineGeometry, lineMaterial);
        gridGroup.add(line);

        // Label for latitude line
        // Calculate actual latitude: currentLat + offset
        // Each unit in -Z direction (North) increases latitude
        // Approximate: 1 unit ≈ 0.00001 degrees (roughly 1 meter)
        const latOffset = -i * spacing * 0.00001; // Negative because North is -Z
        const latValue = currentLat + latOffset;
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        context.fillStyle = '#0000ff';
        context.font = '24px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(latValue.toFixed(4) + '°', 128, 32);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(4, 1, 1);
        sprite.position.set(0, 2, i * spacing);
        gridGroup.add(sprite);
    }

    // Longitude lines (North-South, along Z-axis)
    for (let i = -gridDivisions/2; i <= gridDivisions/2; i++) {
        if (i === 0) continue; // Skip center line
        
        const lineGeometry = new THREE.BufferGeometry().setFromPoints([
            new THREE.Vector3(i * spacing, 0.02, -gridSize/2),
            new THREE.Vector3(i * spacing, 0.02, gridSize/2)
        ]);
        const lineMaterial = new THREE.LineBasicMaterial({ color: 0x666666 });
        const line = new THREE.Line(lineGeometry, lineMaterial);
        gridGroup.add(line);

        // Label for longitude line
        // Each unit in +X direction (East) increases longitude
        const lonOffset = i * spacing * 0.00001;
        const lonValue = currentLon + lonOffset;
        
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        canvas.width = 256;
        canvas.height = 64;
        context.fillStyle = '#ff0000';
        context.font = '24px Arial';
        context.textAlign = 'center';
        context.textBaseline = 'middle';
        context.fillText(lonValue.toFixed(4) + '°', 128, 32);

        const texture = new THREE.CanvasTexture(canvas);
        const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
        const sprite = new THREE.Sprite(spriteMaterial);
        sprite.scale.set(4, 1, 1);
        sprite.position.set(i * spacing, 2, 0);
        gridGroup.add(sprite);
    }

    scene.add(gridGroup);
}

// Create 1m stick (plumb with ground)
function createStick() {
    stickGroup = new THREE.Group();
    
    // Stick geometry (1m tall, 5cm diameter)
    const stickGeometry = new THREE.CylinderGeometry(0.025, 0.025, 1, 16);
    const stickMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const stick = new THREE.Mesh(stickGeometry, stickMaterial);
    stick.position.y = 0.5; // Half the height above ground
    stick.castShadow = true;
    stick.receiveShadow = true;
    stickGroup.add(stick);

    // Shadow - elongated dark shape on ground
    // Create a visible shadow strip that will be scaled and positioned
    const shadowGeometry = new THREE.PlaneGeometry(0.15, 1); // Width x Length (will be scaled)
    // Translate geometry so one end is at origin (shadow starts at stick base)
    shadowGeometry.translate(0, 0.5, 0); // Move so bottom edge is at origin
    const shadowMaterial = new THREE.MeshBasicMaterial({ 
        color: 0x222222,
        transparent: true,
        opacity: 0.7,
        side: THREE.DoubleSide
    });
    const shadowPlane = new THREE.Mesh(shadowGeometry, shadowMaterial);
    shadowPlane.rotation.x = -Math.PI / 2; // Lay flat on ground
    shadowPlane.position.y = 0.03; // Slightly above ground to avoid z-fighting
    shadowPlane.name = 'shadowPlane';
    stickGroup.add(shadowPlane);

    stickGroup.position.set(0, 0, 0);
    scene.add(stickGroup);
}

// Create a tree at specified position
function createTree(x, z) {
    const treeGroup = new THREE.Group();
    
    // Trunk - brown cylinder
    const trunkGeometry = new THREE.CylinderGeometry(0.15, 0.2, 2, 8);
    const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x8B4513 });
    const trunk = new THREE.Mesh(trunkGeometry, trunkMaterial);
    trunk.position.y = 1;
    trunk.castShadow = true;
    trunk.receiveShadow = true;
    treeGroup.add(trunk);
    
    // Foliage - green cone layers for a pine tree look
    const foliageMaterial = new THREE.MeshStandardMaterial({ color: 0x228B22 });
    
    const foliage1 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 2, 8), foliageMaterial);
    foliage1.position.y = 2.5;
    foliage1.castShadow = true;
    treeGroup.add(foliage1);
    
    const foliage2 = new THREE.Mesh(new THREE.ConeGeometry(1.2, 1.5, 8), foliageMaterial);
    foliage2.position.y = 3.5;
    foliage2.castShadow = true;
    treeGroup.add(foliage2);
    
    const foliage3 = new THREE.Mesh(new THREE.ConeGeometry(0.8, 1, 8), foliageMaterial);
    foliage3.position.y = 4.3;
    foliage3.castShadow = true;
    treeGroup.add(foliage3);
    
    treeGroup.position.set(x, 0, z);
    scene.add(treeGroup);
    return treeGroup;
}

// Create a picnic table at specified position
function createTable(x, z, rotation = 0) {
    const tableGroup = new THREE.Group();
    const woodMaterial = new THREE.MeshStandardMaterial({ color: 0xDEB887, roughness: 0.9 });
    
    // Table top
    const topGeometry = new THREE.BoxGeometry(1.5, 0.08, 0.8);
    const tableTop = new THREE.Mesh(topGeometry, woodMaterial);
    tableTop.position.y = 0.75;
    tableTop.castShadow = true;
    tableTop.receiveShadow = true;
    tableGroup.add(tableTop);
    
    // Four legs
    const legGeometry = new THREE.BoxGeometry(0.08, 0.75, 0.08);
    const legPositions = [
        [-0.6, 0.375, -0.3],
        [0.6, 0.375, -0.3],
        [-0.6, 0.375, 0.3],
        [0.6, 0.375, 0.3]
    ];
    
    legPositions.forEach(pos => {
        const leg = new THREE.Mesh(legGeometry, woodMaterial);
        leg.position.set(pos[0], pos[1], pos[2]);
        leg.castShadow = true;
        leg.receiveShadow = true;
        tableGroup.add(leg);
    });
    
    // Add cross braces for stability look
    const braceGeometry = new THREE.BoxGeometry(1.3, 0.05, 0.05);
    const brace1 = new THREE.Mesh(braceGeometry, woodMaterial);
    brace1.position.set(0, 0.5, -0.3);
    tableGroup.add(brace1);
    
    const brace2 = new THREE.Mesh(braceGeometry, woodMaterial);
    brace2.position.set(0, 0.5, 0.3);
    tableGroup.add(brace2);
    
    tableGroup.position.set(x, 0, z);
    tableGroup.rotation.y = rotation;
    scene.add(tableGroup);
    return tableGroup;
}

// Create scene objects (trees, tables, etc.)
function createSceneObjects() {
    // Add trees in clumps, far from the center stick
    
    // Clump 1 - Northeast (3 trees)
    createTree(25, -20);
    createTree(27, -22);
    createTree(24, -18);
    
    // Clump 2 - Northwest (3 trees)
    createTree(-22, -25);
    createTree(-24, -23);
    createTree(-20, -27);
    
    // Clump 3 - Southeast (2 trees)
    createTree(28, 18);
    createTree(30, 20);
    
    // Clump 4 - Southwest (3 trees)
    createTree(-25, 22);
    createTree(-27, 24);
    createTree(-23, 20);
    
    // Clump 5 - Far North (2 trees)
    createTree(5, -35);
    createTree(8, -33);
    
    // Clump 6 - Far South (2 trees)
    createTree(-3, 32);
    createTree(0, 35);
    
    // Clump 7 - Far East (3 trees)
    createTree(38, -5);
    createTree(40, -3);
    createTree(36, -7);
    
    // Clump 8 - Far West (2 trees)
    createTree(-35, 5);
    createTree(-37, 3);
    
    // Add a table nearby (but not too close to stick)
    createTable(6, 5, Math.PI / 6);
}

// Create sun mesh and light
function createSun() {
    // Sun mesh
    const sunGeometry = new THREE.SphereGeometry(5, 32, 32);
    const sunMaterial = new THREE.MeshBasicMaterial({ 
        color: 0xffff00,
        emissive: 0xffff00
    });
    sunMesh = new THREE.Mesh(sunGeometry, sunMaterial);
    // Initialize sun at a default position (will be updated by updateSunPosition)
    sunMesh.position.set(0, 500, -500); // Default position in sky
    scene.add(sunMesh);

    // Directional light for sun shadows
    sunLight = new THREE.DirectionalLight(0xffffff, 1.5);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = 4096;
    sunLight.shadow.mapSize.height = 4096;
    sunLight.shadow.camera.near = 1;
    sunLight.shadow.camera.far = 200;
    sunLight.shadow.camera.left = -50;
    sunLight.shadow.camera.right = 50;
    sunLight.shadow.camera.top = 50;
    sunLight.shadow.camera.bottom = -50;
    sunLight.shadow.bias = -0.0005; // Reduce shadow acne
    // Initialize light at default position (closer than sun mesh for better shadows)
    sunLight.position.set(0, 100, -100);
    sunLight.target.position.set(0, 0, 0);
    scene.add(sunLight.target);
    scene.add(sunLight);
    
    // Add ambient light for softer shadows
    const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
    scene.add(ambientLight);
}

// Update sun position based on altitude and navigation azimuth
function updateSunPosition(altitudeRad, navAzimuthRad) {
    if (!sunMesh || !sunLight) {
        console.warn('Sun mesh or light not initialized');
        return;
    }
    
    // Validate inputs
    if (isNaN(altitudeRad) || isNaN(navAzimuthRad)) {
        console.warn('Invalid altitude or azimuth:', { altitudeRad, navAzimuthRad });
        return;
    }
    
    sunAltitudeRad = altitudeRad;
    
    // navAzimuthRad is already in navigation format (0 = North, clockwise positive)
    let navAzimuth = navAzimuthRad;
    if (navAzimuth < 0) navAzimuth += 2 * Math.PI;
    
    sunAzimuthDeg = navAzimuth * (180 / Math.PI);
    
    // Calculate sun position
    // Coordinate system: North = -Z, East = +X, Up = +Y
    // For navigation azimuth: 0°=North, 90°=East, 180°=South, 270°=West
    // Must match compass formula: x = r*sin(angle), z = -r*cos(angle)
    const distance = 1000; // Distance from origin
    const x = distance * Math.cos(altitudeRad) * Math.sin(navAzimuth);
    const y = distance * Math.sin(altitudeRad);
    const z = -distance * Math.cos(altitudeRad) * Math.cos(navAzimuth);
    
    // Debug logging
    console.log('Updating sun position:', {
        altitudeRad: altitudeRad.toFixed(4),
        altitudeDeg: (altitudeRad * 180 / Math.PI).toFixed(2),
        navAzimuthRad: navAzimuthRad.toFixed(4),
        navAzimuthDeg: sunAzimuthDeg.toFixed(2),
        position: { x: x.toFixed(2), y: y.toFixed(2), z: z.toFixed(2) },
        distance: distance
    });
    
    // Validate calculated position
    if (isNaN(x) || isNaN(y) || isNaN(z)) {
        console.error('Invalid sun position calculated:', { x, y, z });
        return;
    }
    
    // Position sun mesh (far away for visual appearance)
    sunMesh.position.set(x, y, z);
    
    // Position light closer for proper shadow rendering
    // Use same direction but at a closer distance
    const lightDistance = 100;
    const lightX = lightDistance * Math.cos(altitudeRad) * Math.sin(navAzimuth);
    const lightY = Math.max(lightDistance * Math.sin(altitudeRad), 10); // Keep light above ground
    const lightZ = -lightDistance * Math.cos(altitudeRad) * Math.cos(navAzimuth);
    
    sunLight.position.set(lightX, lightY, lightZ);
    sunLight.target.position.set(0, 0, 0);
    sunLight.target.updateMatrixWorld();
    
    // Update shadow camera to follow the light
    sunLight.shadow.camera.updateProjectionMatrix();
    
    // Update shadow plane position and rotation
    updateShadow(altitudeRad, navAzimuth);
    
    // Update sun azimuth label
    updateSunAzimuthLabel(navAzimuth);
    
    // Position camera to look at sun initially (only on first update)
    // Camera should be 2m above ground, 2m back from the stick (at origin), facing the sun
    if (camera && !initialCameraSet) {
        // Stick is at origin (0, 0, 0)
        // Camera should be 2m back from stick in the direction opposite to the sun
        const backDistance = 2; // 2 meters back from stick
        
        // Calculate normalized horizontal direction vector from stick to sun
        const horizontalDist = Math.sqrt(x * x + z * z);
        if (horizontalDist > 0) {
            const dirX = x / horizontalDist;
            const dirZ = z / horizontalDist;
            
            // Position camera 2m back from stick (opposite direction from sun), 2m above ground
            const cameraX = 0 - (dirX * backDistance);
            const cameraY = 2; // 2m above ground
            const cameraZ = 0 - (dirZ * backDistance);
            
            camera.position.set(cameraX, cameraY, cameraZ);
        }
        
        // Set orbit target to the ORIGIN (stick position), not the sun
        // This keeps the camera orbiting around the ground, not the sun
        if (controls) {
            controls.target.set(0, 1, 0); // Look at point 1m above ground (near stick)
            controls.update();
        }
        
        initialCameraSet = true;
        console.log('Camera positioned initially, orbiting around origin');
    }
    // Note: Camera position is NOT updated on subsequent sun position changes
}

// Update shadow position based on sun
function updateShadow(altitudeRad, navAzimuth) {
    if (!stickGroup) return;
    
    const shadowPlane = stickGroup.getObjectByName('shadowPlane');
    if (!shadowPlane) return;
    
    // Calculate shadow based on sun position
    // Shadow extends in the direction OPPOSITE to the sun
    // Shadow length = stick height / tan(altitude)
    if (altitudeRad > 0.01) { // Sun must be above horizon
        const stickHeight = 1;
        const shadowLength = Math.min(stickHeight / Math.tan(altitudeRad), 30); // Cap at 30m
        
        // Calculate sun's ground direction (same formula as sun position, but on ground)
        // Sun: x = sin(navAzimuth), z = -cos(navAzimuth)
        const sunDirX = Math.sin(navAzimuth);
        const sunDirZ = -Math.cos(navAzimuth);
        
        // Shadow points opposite to sun
        const shadowDirX = -sunDirX;
        const shadowDirZ = -sunDirZ;
        
        // Calculate the rotation angle using atan2
        // The plane after x-rotation extends along -Z (North)
        // We need to rotate it to point toward (shadowDirX, shadowDirZ)
        // atan2(x, -z) gives the angle from North in Three.js coordinates
        const rotationAngle = Math.atan2(shadowDirX, -shadowDirZ);
        
        shadowPlane.visible = true;
        
        // Shadow starts at stick base (0, 0, 0) - geometry already translated
        // Position at stick base (y slightly above ground)
        shadowPlane.position.set(0, 0.03, 0);
        
        // Scale: length matches shadow length (Y axis of geometry)
        shadowPlane.scale.set(1, shadowLength, 1);
        
        // Apply rotations
        // After rotation.x = -π/2, the local Z axis becomes the global Y (up) axis
        // So we rotate around local Z to spin the shadow on the ground
        shadowPlane.rotation.x = -Math.PI / 2; // Lay flat on ground
        shadowPlane.rotation.y = 0;
        shadowPlane.rotation.z = -rotationAngle; // Spin on ground (negative because local Z points up)
    } else {
        shadowPlane.visible = false;
    }
}

// Update sun azimuth label on ground
function updateSunAzimuthLabel(navAzimuth) {
    // Remove existing label if any
    const existingLabel = scene.getObjectByName('sunAzimuthLabel');
    if (existingLabel) {
        scene.remove(existingLabel);
    }
    
    // Create label
    const labelDistance = 30;
    const labelX = labelDistance * Math.sin(navAzimuth);
    const labelZ = -labelDistance * Math.cos(navAzimuth);
    
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    canvas.width = 256;
    canvas.height = 64;
    context.fillStyle = '#ff6600';
    context.font = 'Bold 32px Arial';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(sunAzimuthDeg.toFixed(1) + '°', 128, 32);
    
    const texture = new THREE.CanvasTexture(canvas);
    const spriteMaterial = new THREE.SpriteMaterial({ map: texture });
    const sprite = new THREE.Sprite(spriteMaterial);
    sprite.name = 'sunAzimuthLabel';
    sprite.scale.set(6, 1.5, 1);
    sprite.position.set(labelX, 1, labelZ);
    scene.add(sprite);
}

// Update grid labels when coordinates change
function updateGridLabels(lat, lon) {
    currentLat = lat;
    currentLon = lon;
    
    // Remove old grid and create new one
    if (gridGroup) {
        scene.remove(gridGroup);
    }
    createGrid();
}

// Handle window resize
function onWindowResize() {
    if (!camera || !renderer) return;
    
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
}

// Animation loop
function animate() {
    requestAnimationFrame(animate);
    
    if (controls && controls.enabled) {
        controls.update();
    }
    
    if (renderer && scene && camera) {
        renderer.render(scene, camera);
    }
}

// Initialize scene when DOM is ready
document.addEventListener('DOMContentLoaded', function() {
    // Listen for sun position updates from main script (register immediately)
    window.addEventListener('sunPositionUpdated', function(event) {
        const { altitudeRad, navAzimuthRad, latitude, longitude } = event.detail;
        // Only update if scene is initialized
        if (scene && sunMesh && sunLight) {
            updateSunPosition(altitudeRad, navAzimuthRad);
            updateGridLabels(latitude, longitude);
        }
    });
    
    // Wait a bit for the container to be ready, then initialize scene
    setTimeout(() => {
        init3DScene();
        
        // After scene is ready, request a sun position update by triggering recalculation
        // This ensures the sun is positioned correctly even if the first event was missed
        window.dispatchEvent(new Event('scene3dReady'));
    }, 100);
});

