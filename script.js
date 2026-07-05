/**
 * Bloom - Cinematic Rose
 * Pure vanilla JavaScript controlling the rose construction,
 * bloom sequence, ambient effects, and interactivity.
 */

(function () {
  "use strict";

  // -------------------- DOM references --------------------
  const scene = document.getElementById("scene");
  const camera = document.getElementById("camera");
  const roseStage = document.getElementById("roseStage");
  const roseTilt = document.getElementById("roseTilt");
  const roseGroup = document.getElementById("roseGroup");
  const roseHead = document.getElementById("roseHead");
  const stem = document.getElementById("stem");
  const leavesContainer = document.getElementById("leaves");
  const sky = document.getElementById("sky");
  const particles = document.getElementById("particles");
  const fog = document.getElementById("fog");
  const intro = document.getElementById("intro");
  const bloomBtn = document.getElementById("bloomBtn");

  let hasBloomed = false;
  let leaves = [];
  let petals = [];

  // -------------------- Configuration --------------------
  const ROSE_CONFIG = {
    stemHeight: 46, // vmin
    headSize: 18,   // vmin
    layers: [
      { count: 5, width: 7.4, height: 10.2, angleOffset: -36, rx: 8,  ty: 0.6, scale: 1.0, z: 0 },
      { count: 6, width: 6.3, height: 8.9,  angleOffset: 0,   rx: 16, ty: -0.4, scale: 0.96, z: 10 },
      { count: 5, width: 5.1, height: 7.4,  angleOffset: 36,  rx: 26, ty: -1.4, scale: 0.9, z: 20 },
      { count: 4, width: 3.9, height: 5.9,  angleOffset: 0,   rx: 38, ty: -2.4, scale: 0.85, z: 30 },
      { count: 3, width: 2.7, height: 4.4,  angleOffset: 60,  rx: 50, ty: -3.2, scale: 0.8, z: 40 },
    ],
    leafPositions: [
      { side: "right", pos: 11 },
      { side: "left",  pos: 15 },
      { side: "right", pos: 23 },
      { side: "left",  pos: 29 },
      { side: "right", pos: 37 },
      { side: "left",  pos: 42 },
    ],
  };

  // -------------------- Initialization --------------------
  function init() {
    createStars(140);
    createDust(55);
    createFog();
    buildRose();
    bindEvents();
    startAmbientLoop();
    startTiltLoop();
  }

  function bindEvents() {
    bloomBtn.addEventListener("click", startBloom);
    bloomBtn.addEventListener("touchstart", (e) => {
      e.preventDefault();
      startBloom();
    }, { passive: false });

    window.addEventListener("mousemove", onPointerMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });

    roseHead.addEventListener("click", onRoseClick);
    roseHead.addEventListener("touchstart", onRoseTouch, { passive: true });
  }

  // -------------------- Background effects --------------------
  function createStars(count) {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const star = document.createElement("div");
      star.className = "star";
      const size = Math.random() < 0.85 ? 1 : 2;
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${Math.random() * 100}vw`;
      star.style.top = `${Math.random() * 100}vh`;
      star.style.setProperty("--twinkle-dur", `${2 + Math.random() * 4}s`);
      star.style.animationDelay = `-${Math.random() * 8}s`;
      fragment.appendChild(star);
    }
    sky.appendChild(fragment);
  }

  function createDust(count) {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const dust = document.createElement("div");
      dust.className = "dust";
      const size = 1 + Math.random() * 2;
      dust.style.width = `${size}px`;
      dust.style.height = `${size}px`;
      dust.style.left = `${Math.random() * 100}vw`;
      dust.style.top = `${Math.random() * 100}vh`;
      dust.style.setProperty("--float-dur", `${18 + Math.random() * 20}s`);
      dust.style.animationDelay = `-${Math.random() * 20}s`;
      dust.style.opacity = `${0.2 + Math.random() * 0.3}`;
      fragment.appendChild(dust);
    }
    particles.appendChild(fragment);
  }

  function createFog() {
    const fragment = document.createDocumentFragment();
    for (let i = 0; i < 3; i++) {
      const blob = document.createElement("div");
      blob.className = "fog-blob";
      blob.style.bottom = `${-10 - i * 6}vh`;
      blob.style.left = `${-30 + i * 10}vw`;
      blob.style.setProperty("--drift-dur", `${20 + i * 6}s`);
      blob.style.animationDelay = `-${i * 7}s`;
      fragment.appendChild(blob);
    }
    fog.appendChild(fragment);
  }

  // -------------------- Rose construction --------------------
  function buildRose() {
    setCSSRoseSizes();
    buildLeaves();
    buildCalyx();
    buildPetals();
  }

  function setCSSRoseSizes() {
    roseStage.style.setProperty("--stem-h", `${ROSE_CONFIG.stemHeight}vmin`);
    roseStage.style.setProperty("--head-w", `${ROSE_CONFIG.headSize}vmin`);
  }

  function buildLeaves() {
    ROSE_CONFIG.leafPositions.forEach((cfg) => {
      const leaf = document.createElement("div");
      leaf.className = `leaf leaf-${cfg.side}`;
      leaf.style.bottom = `${cfg.pos}vmin`;
      leavesContainer.appendChild(leaf);
    });
    leaves = Array.from(leavesContainer.children);
  }

  function buildCalyx() {
    for (let i = 0; i < 5; i++) {
      const sepal = document.createElement("div");
      sepal.className = "sepal";
      const angle = i * 72;
      sepal.style.transform = `rotateZ(${angle}deg) rotateX(12deg)`;
      roseHead.appendChild(sepal);
    }
  }

  function buildPetals() {
    const totalLayers = ROSE_CONFIG.layers.length;
    let order = 0;

    ROSE_CONFIG.layers.forEach((layer, layerIndex) => {
      for (let i = 0; i < layer.count; i++) {
        const angle = (360 / layer.count) * i + layer.angleOffset;
        const petal = document.createElement("div");
        petal.className = "petal";

        // Dimensions
        petal.style.width = `${layer.width}vmin`;
        petal.style.height = `${layer.height}vmin`;
        petal.style.marginLeft = `-${layer.width / 2}vmin`;
        petal.style.zIndex = layer.z + i;

        // Velvet gradient
        petal.style.background = makePetalGradient(layerIndex, totalLayers).replace(/\s+/g, " ");

        // Final open transform
        const unfold = [
          `rotateZ(${angle}deg)`,
          `rotateX(${layer.rx}deg)`,
          `rotateY(${i % 2 === 0 ? 6 : -6}deg)`,
          `translateY(${layer.ty}vmin)`,
          `translateZ(${layer.z}px)`,
          `scale(${layer.scale})`,
        ].join(" ");

        // Tightly folded bud transform
        const foldAngle = angle * (0.15 + layerIndex * 0.08);
        const foldRx = 78 + layerIndex * 2;
        const foldScale = Math.max(0.18, 0.28 - layerIndex * 0.024);
        const fold = [
          `rotateZ(${foldAngle}deg)`,
          `rotateX(${foldRx}deg)`,
          `rotateY(${i % 2 === 0 ? 18 : -18}deg)`,
          `translateY(${2.4 - layerIndex * 0.35}vmin)`,
          `scale(${foldScale})`,
        ].join(" ");

        petal.style.setProperty("--fold", fold);
        petal.style.setProperty("--unfold", unfold);
        petal.dataset.order = order++;

        roseHead.appendChild(petal);
      }
    });

    petals = Array.from(roseHead.querySelectorAll(".petal"));
    petals.sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
  }

  function makePetalGradient(layerIndex, totalLayers) {
    const t = layerIndex / (totalLayers - 1 || 1);
    const light = 56 - t * 26;
    const mid = 40 - t * 18;
    const dark = 20 - t * 10;
    const pink = 210 - t * 70;

    return `
      radial-gradient(ellipse at 35% 18%, rgba(255, ${pink}, ${pink}, 0.55) 0%, transparent 42%),
      radial-gradient(ellipse at 72% 82%, rgba(${50 - t * 30}, 0, 0, 0.85) 0%, transparent 55%),
      linear-gradient(175deg, hsl(350, 92%, ${light}%) 0%, hsl(350, 95%, ${mid}%) 55%, hsl(348, 100%, ${dark}%) 100%)
    `;
  }

  // -------------------- Bloom sequence --------------------
  function startBloom() {
    if (hasBloomed) return;
    hasBloomed = true;

    // Fade out intro
    intro.classList.add("hidden");

    // Camera gently zooms toward the rose
    scene.classList.add("blooming");
    camera.classList.add("blooming");

    // Stem grows from the bottom
    setTimeout(() => stem.classList.add("grown"), 350);

    // Leaves unfold along the stem
    leaves.forEach((leaf, i) => {
      setTimeout(() => leaf.classList.add("grown"), 1100 + i * 340);
    });

    // Bud head appears at the top of the stem
    setTimeout(() => roseHead.classList.add("visible"), 2700);

    // Petals open one by one, outer to inner
    petals.forEach((petal, i) => {
      const delay = 3300 + i * 260; // ~9.4s total bloom progression
      setTimeout(() => petal.classList.add("open"), delay);
    });

    // Gentle wind on the bud while it opens (after the head has fully appeared)
    setTimeout(() => roseHead.classList.add("windy"), 4400);

    // Pollen drifts up during the bloom
    for (let i = 0; i < 10; i++) {
      setTimeout(() => spawnPollen(8), 3400 + i * 800);
    }

    // After the bloom completes, enable ambient life
    setTimeout(finishBloom, 11200);
  }

  function finishBloom() {
    scene.classList.add("bloomed");
    roseHead.classList.remove("windy");
    roseGroup.classList.add("alive");
    roseHead.classList.add("beating");
    startFireflies();
  }

  // -------------------- Particle effects --------------------
  function spawnPollen(count = 6) {
    const cx = 50 + (Math.random() - 0.5) * 12;
    const cy = 55 + (Math.random() - 0.5) * 12;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < count; i++) {
      const pollen = document.createElement("span");
      pollen.className = "pollen";
      pollen.style.left = `${cx + (Math.random() - 0.5) * 10}vw`;
      pollen.style.top = `${cy + (Math.random() - 0.5) * 10}vh`;
      pollen.style.animationDelay = `${Math.random() * 0.4}s`;
      fragment.appendChild(pollen);
      setTimeout(() => pollen.remove(), 3200);
    }
    particles.appendChild(fragment);
  }

  function spawnFloatingPetal() {
    const petal = document.createElement("div");
    petal.className = "float-petal";
    const startX = Math.random() * 100;
    const startY = -10 - Math.random() * 20;
    const driftX = `${15 + Math.random() * 30 * (Math.random() < 0.5 ? -1 : 1)}vw`;
    const rotEnd = `${360 + Math.random() * 720}deg`;
    const duration = 12 + Math.random() * 10;

    petal.style.left = `${startX}vw`;
    petal.style.top = `${startY}vh`;
    petal.style.transform = `rotate(${Math.random() * 360}deg)`;
    petal.style.setProperty("--drift-x", driftX);
    petal.style.setProperty("--rot-end", rotEnd);
    petal.style.setProperty("--drift-dur", `${duration}s`);

    particles.appendChild(petal);
    setTimeout(() => petal.remove(), duration * 1000 + 100);
  }

  function startFireflies() {
    // Continuous gentle firefly spawn
    setInterval(() => {
      const firefly = document.createElement("div");
      firefly.className = "firefly";
      const cx = 50 + (Math.random() - 0.5) * 22;
      const cy = 55 + (Math.random() - 0.5) * 28;
      firefly.style.left = `${cx}vw`;
      firefly.style.top = `${cy}vh`;
      firefly.style.animationDelay = `-${Math.random() * 5}s`;
      particles.appendChild(firefly);
      setTimeout(() => firefly.remove(), 7500);
    }, 1100);
  }

  function spawnSparkle() {
    const sparkle = document.createElement("div");
    sparkle.className = "sparkle";
    sparkle.style.left = `${Math.random() * 100}vw`;
    sparkle.style.top = `${Math.random() * 100}vh`;
    sparkle.style.animationDelay = `${Math.random() * 0.3}s`;
    particles.appendChild(sparkle);
    setTimeout(() => sparkle.remove(), 2500);
  }

  function startAmbientLoop() {
    // Occasional floating rose petals after bloom
    setInterval(() => {
      if (hasBloomed && Math.random() < 0.35) spawnFloatingPetal();
    }, 3200);

    // Occasional sparkles after bloom
    setInterval(() => {
      if (hasBloomed && Math.random() < 0.45) spawnSparkle();
    }, 2200);
  }

  // -------------------- Click burst on the rose --------------------
  function onRoseClick(e) {
    e.stopPropagation();
    if (ignoreNextClick) {
      ignoreNextClick = false;
      return;
    }
    createBurst(e.clientX, e.clientY);
  }

  function onRoseTouch(e) {
    e.stopPropagation();
    ignoreNextClick = true;
    if (e.touches && e.touches[0]) {
      createBurst(e.touches[0].clientX, e.touches[0].clientY);
    }
    // Clear the flag after the emulated click would have fired
    setTimeout(() => {
      ignoreNextClick = false;
    }, 150);
  }

  function createBurst(clientX, clientY) {
    const rect = roseHead.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    for (let i = 0; i < 14; i++) {
      const p = document.createElement("span");
      p.className = "burst-particle";
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;

      const angle = Math.random() * Math.PI * 2;
      const dist = 2 + Math.random() * 6;
      p.style.setProperty("--tx", `${Math.cos(angle) * dist}vmin`);
      p.style.setProperty("--ty", `${Math.sin(angle) * dist}vmin`);

      roseHead.appendChild(p);
      setTimeout(() => p.remove(), 1050);
    }
  }

  // -------------------- 3D tilt (mouse / touch) --------------------
  let targetRotX = 0;
  let targetRotY = 0;
  let currentRotX = 0;
  let currentRotY = 0;
  let ignoreNextClick = false;

  function onPointerMove(e) {
    if (!hasBloomed) return;
    const nx = e.clientX / window.innerWidth - 0.5;
    const ny = e.clientY / window.innerHeight - 0.5;
    targetRotY = nx * 2 * 14; // left/right rotates around Y
    targetRotX = -ny * 2 * 10; // up/down rotates around X
  }

  function onTouchMove(e) {
    if (!hasBloomed || !e.touches[0]) return;
    const t = e.touches[0];
    const nx = t.clientX / window.innerWidth - 0.5;
    const ny = t.clientY / window.innerHeight - 0.5;
    targetRotY = nx * 2 * 14;
    targetRotX = -ny * 2 * 10;
  }

  function startTiltLoop() {
    function step() {
      currentRotX += (targetRotX - currentRotX) * 0.07;
      currentRotY += (targetRotY - currentRotY) * 0.07;

      if (roseTilt) {
        roseTilt.style.transform = `rotateX(${currentRotX.toFixed(2)}deg) rotateY(${currentRotY.toFixed(2)}deg)`;
      }

      requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // -------------------- Run --------------------
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
