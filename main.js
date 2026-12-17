import "./style.css";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const canvas = document.querySelector("#birthday-scene");
const openCardButton = document.querySelector("#open-card-button");
const modal = document.querySelector("#wish-modal");
const closeModalButton = document.querySelector("#close-modal-button");
const typedTitle = document.querySelector("#typed-title-text");
const typedMessage = document.querySelector("#typed-message");
const typedSignoff = document.querySelector("#typed-signoff");
const sceneToast = document.querySelector("#scene-toast");
const motionButton = document.querySelector("#motion-button");
const motionLabel = document.querySelector("#motion-label");
const wishKicker = document.querySelector("#wish-kicker");
const recipient = "Lý Đăng Khoa";
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const renderer = new THREE.WebGLRenderer({
  canvas,
  alpha: true,
  antialias: window.innerWidth >= 700,
  powerPreference: "high-performance",
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 700 ? 1.35 : 1.75));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.22;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(38, window.innerWidth / window.innerHeight, 0.1, 80);
camera.position.set(0, 1.3, 10.5);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.075;
controls.enablePan = false;
controls.enableZoom = false;
controls.minPolarAngle = Math.PI * 0.27;
controls.maxPolarAngle = Math.PI * 0.68;
controls.target.set(0, 0.25, 0);
controls.autoRotate = false;

scene.add(new THREE.HemisphereLight("#f7d8ff", "#25203a", 2));
const keyLight = new THREE.DirectionalLight("#ffe8c8", 3.1);
keyLight.position.set(-3, 6, 5);
scene.add(keyLight);
const pinkLight = new THREE.PointLight("#f27eac", 24, 14);
pinkLight.position.set(3.2, 1.8, 2.5);
scene.add(pinkLight);
const blueLight = new THREE.PointLight("#8aa7ff", 16, 13);
blueLight.position.set(-4, 0, 2);
scene.add(blueLight);

const interactiveMeshes = [];
const balloons = [];
const flames = [];
const confettiBursts = [];
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
const birthdayCake = new THREE.Group();
birthdayCake.position.set(0, -1.08, 0);
scene.add(birthdayCake);

function registerInteractive(mesh) {
  mesh.userData.baseScale = mesh.scale.clone();
  mesh.userData.targetScale = mesh.scale.clone();
  mesh.userData.hovered = false;
  interactiveMeshes.push(mesh);
}

function material(color, roughness = 0.42, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, ...extra });
}

function addCakeTier(radiusTop, radiusBottom, height, y, color) {
  const tier = new THREE.Mesh(
    new THREE.CylinderGeometry(radiusTop, radiusBottom, height, 48, 1),
    material(color),
  );
  tier.position.y = y;
  tier.castShadow = true;
  tier.receiveShadow = true;
  tier.userData.kind = "cake";
  birthdayCake.add(tier);
  registerInteractive(tier);

  const icing = new THREE.Mesh(
    new THREE.TorusGeometry(radiusTop * 0.98, 0.045, 10, 48),
    material("#fff0df", 0.3),
  );
  icing.rotation.x = Math.PI / 2;
  icing.position.y = y + height * 0.48;
  birthdayCake.add(icing);
}

const stand = new THREE.Mesh(
  new THREE.CylinderGeometry(1.7, 1.82, 0.15, 48),
  material("#d6b3d2", 0.3, { metalness: 0.12 }),
);
stand.position.y = -0.76;
birthdayCake.add(stand);

addCakeTier(1.45, 1.58, 0.58, -0.38, "#e789a8");
addCakeTier(1.05, 1.2, 0.52, 0.17, "#f5c29f");
addCakeTier(0.66, 0.78, 0.43, 0.64, "#e9a1bd");

for (let index = 0; index < 18; index += 1) {
  const angle = (index / 18) * Math.PI * 2;
  const bead = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 10),
    material(index % 2 ? "#fff0df" : "#f5d274", 0.25),
  );
  bead.position.set(Math.cos(angle) * 0.65, 0.87, Math.sin(angle) * 0.65);
  birthdayCake.add(bead);
}

for (let index = 0; index < 5; index += 1) {
  const x = (index - 2) * 0.23;
  const candle = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.052, 0.43, 12),
    material(["#f8e5a5", "#c5e1d0", "#f2bac8", "#cad3f4", "#f8e5a5"][index], 0.28),
  );
  candle.position.set(x, 1.05, index % 2 === 0 ? 0.08 : -0.08);
  candle.userData.kind = "cake";
  birthdayCake.add(candle);
  registerInteractive(candle);

  const wick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.012, 0.014, 0.075, 6),
    material("#483044", 0.9),
  );
  wick.position.set(x, 1.3, candle.position.z);
  birthdayCake.add(wick);

  const flame = new THREE.Group();
  flame.position.set(x, 1.34, candle.position.z);
  flame.userData.phase = index * 0.8;
  const flameProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.035, 0.025),
    new THREE.Vector2(0.07, 0.1),
    new THREE.Vector2(0.064, 0.18),
    new THREE.Vector2(0.045, 0.27),
    new THREE.Vector2(0.022, 0.35),
    new THREE.Vector2(0, 0.4),
  ];
  const outerFlame = new THREE.Mesh(
    new THREE.LatheGeometry(flameProfile, 16),
    new THREE.MeshStandardMaterial({
      color: "#ffad4f",
      emissive: "#ff691f",
      emissiveIntensity: 1.8,
      roughness: 0.24,
    }),
  );
  flame.add(outerFlame);

  const innerFlame = new THREE.Mesh(
    new THREE.LatheGeometry(
      flameProfile.map((point) => new THREE.Vector2(point.x * 0.48, point.y * 0.62)),
      12,
    ),
    new THREE.MeshBasicMaterial({ color: "#fff2ad" }),
  );
  innerFlame.position.y = 0.015;
  flame.add(innerFlame);

  const flameHalo = new THREE.Mesh(
    new THREE.SphereGeometry(0.13, 12, 10),
    new THREE.MeshBasicMaterial({
      color: "#ff9a42",
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    }),
  );
  flameHalo.scale.set(0.85, 1.35, 0.85);
  flameHalo.position.y = 0.12;
  flame.add(flameHalo);
  birthdayCake.add(flame);
  flames.push(flame);
}

const cakeGlow = new THREE.PointLight("#ffb76d", 14, 5);
cakeGlow.position.set(0, 0.42, 0.7);
birthdayCake.add(cakeGlow);

function addBalloon(x, y, color, size, phase, anchorX, anchorY) {
  const group = new THREE.Group();
  group.position.set(x, y, -0.8);
  group.userData.baseY = y;
  group.userData.phase = phase;
  group.userData.kind = "balloon";
  group.userData.size = size;
  group.userData.anchorX = anchorX;
  group.userData.anchorY = anchorY;

  const balloonMaterial = material(color, 0.22, {
    metalness: 0.04,
    emissive: color,
    emissiveIntensity: 0.08,
  });
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 28, 22), balloonMaterial);
  orb.scale.set(0.78 * size, 1.05 * size, 0.72 * size);
  orb.userData.kind = "balloon";
  group.add(orb);
  registerInteractive(orb);

  const knot = new THREE.Mesh(
    new THREE.ConeGeometry(0.07 * size, 0.14 * size, 5),
    balloonMaterial,
  );
  knot.position.y = -0.39 * size;
  knot.rotation.x = Math.PI;
  group.add(knot);

  const string = new THREE.Line(
    new THREE.BufferGeometry(),
    new THREE.LineBasicMaterial({ color: "#f7e6db", transparent: true, opacity: 0.64 }),
  );
  group.add(string);
  group.userData.string = string;
  updateBalloonString(group);
  group.userData.orb = orb;
  group.userData.material = balloonMaterial;
  scene.add(group);
  balloons.push(group);
}

function updateBalloonString(group) {
  const offsetX = group.userData.anchorX - group.position.x;
  const offsetY = group.userData.anchorY - group.userData.baseY;
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(0, -0.43 * group.userData.size, 0),
    new THREE.Vector3(offsetX * 0.4, offsetY * 0.52, 0.015),
    new THREE.Vector3(offsetX, offsetY, 0),
  );
  const nextGeometry = new THREE.BufferGeometry().setFromPoints(curve.getPoints(12));
  group.userData.string.geometry.dispose();
  group.userData.string.geometry = nextGeometry;
}

const balloonColors = ["#f3a5bd", "#f6ca7b", "#9daddf", "#9dd5c4", "#d9a8e7", "#f18f91"];
const balloonLayout = [
  [-3.65, 0.75, 0.92, -3.4],
  [-4.05, 1.12, 0.82, -3.4],
  [-3.15, 1.38, 0.76, -3.4],
  [3.65, 0.75, 0.92, 3.4],
  [4.05, 1.12, 0.82, 3.4],
  [3.15, 1.38, 0.76, 3.4],
];
const mobileBalloonLayout = [
  [-1.28, 0.42, 0.92, -1],
  [-1.55, 0.72, 0.82, -1],
  [-1.13, 0.95, 0.76, -1],
  [1.28, 0.42, 0.92, 1],
  [1.55, 0.72, 0.82, 1],
  [1.13, 0.95, 0.76, 1],
];
balloonLayout.forEach(([x, y, size, anchorX], index) => {
  addBalloon(x, y, balloonColors[index], size, index * 0.32, anchorX, -1.45);
});

function addGift(x, color, phase, wishType) {
  const gift = new THREE.Group();
  gift.position.set(x, -1.74, 1.15);
  gift.userData.kind = "gift";
  gift.userData.phase = phase;
  gift.userData.wishType = wishType;

  const box = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.62, 0.58), material(color, 0.3));
  box.userData.kind = "gift";
  gift.add(box);
  registerInteractive(box);

  const ribbonMaterial = material("#ffe7a4", 0.25, { metalness: 0.08 });
  const ribbonFront = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.64, 0.6), ribbonMaterial);
  const ribbonTop = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.12, 0.6), ribbonMaterial);
  gift.add(ribbonFront, ribbonTop);

  const bowLeft = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.035, 8, 16, Math.PI), ribbonMaterial);
  bowLeft.position.set(-0.09, 0.36, 0);
  bowLeft.rotation.z = Math.PI / 4;
  const bowRight = bowLeft.clone();
  bowRight.position.x = 0.09;
  bowRight.rotation.z = -Math.PI / 4;
  gift.add(bowLeft, bowRight);

  scene.add(gift);
  return gift;
}

const gifts = [
  addGift(-2.2, "#8eaacb", 0, "success"),
  addGift(0, "#e79aaf", 1.1, "health"),
  addGift(2.2, "#a9c5a5", 2.2, "love"),
];
const balloonTies = [-1, 1].map((x) => {
  const tie = new THREE.Mesh(
    new THREE.SphereGeometry(0.055, 12, 10),
    material("#f5d274", 0.32),
  );
  tie.position.set(x * 3.4, -1.45, -0.8);
  scene.add(tie);
  return tie;
});

const starPositions = new Float32Array(420 * 3);
for (let index = 0; index < starPositions.length; index += 3) {
  starPositions[index] = (Math.random() - 0.5) * 18;
  starPositions[index + 1] = (Math.random() - 0.5) * 11;
  starPositions[index + 2] = -3 - Math.random() * 8;
}
const starGeometry = new THREE.BufferGeometry();
starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
const starField = new THREE.Points(
  starGeometry,
  new THREE.PointsMaterial({ color: "#ffe8d1", size: 0.035, transparent: true, opacity: 0.8 }),
);
scene.add(starField);

function createConfetti(position = new THREE.Vector3(0, 0.4, 0), amount = 75) {
  const burst = new THREE.Group();
  const colors = ["#ff94b5", "#f5ce71", "#9ce0c7", "#a9b5ff", "#f9e3cb", "#d6a5ea"];
  for (let index = 0; index < amount; index += 1) {
    const piece = new THREE.Mesh(
      index % 3 === 0
        ? new THREE.SphereGeometry(0.045, 8, 6)
        : new THREE.BoxGeometry(0.06, 0.11, 0.025),
      new THREE.MeshBasicMaterial({ color: colors[index % colors.length], side: THREE.DoubleSide }),
    );
    piece.position.set(
      position.x + (Math.random() - 0.5) * 0.3,
      position.y + (Math.random() - 0.5) * 0.3,
      position.z + (Math.random() - 0.5) * 0.3,
    );
    piece.userData.velocity = new THREE.Vector3(
      (Math.random() - 0.5) * 0.075,
      0.035 + Math.random() * 0.09,
      (Math.random() - 0.5) * 0.04,
    );
    piece.userData.spin = (Math.random() - 0.5) * 0.2;
    burst.add(piece);
  }
  scene.add(burst);
  confettiBursts.push({ group: burst, age: 0 });
}

let toastTimer;
function showToast(message) {
  sceneToast.textContent = message;
  sceneToast.classList.add("is-visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => sceneToast.classList.remove("is-visible"), 2200);
}

const wishes = [
  "May the year ahead bring you laughter, kind people, brave new adventures, and dreams coming true.",
  "Wishing you a year filled with little joys, wonderful surprises, and all the happiness you deserve.",
  "May you keep shining, follow what makes your heart happy, and find something beautiful in every day.",
];

const giftWishes = {
  success: {
    title: "A wish for success",
    message: "May your hard work open exciting doors, your ideas take flight, and every goal bring you closer to the future you dream of.",
    signoff: "You have everything it takes. ♡",
  },
  health: {
    title: "A wish for good health",
    message: "Wishing you strong health, restful nights, a peaceful mind, and plenty of energy for all the adventures ahead.",
    signoff: "Take good care of yourself. ♡",
  },
  love: {
    title: "A wish for lasting love",
    message: "May you find a caring, joyful relationship built on trust, laughter, and the kind of love that helps both hearts grow.",
    signoff: "You deserve a love that feels like home. ♡",
  },
};

function handleSceneClick(object) {
  if (object.userData.kind === "balloon") {
    const balloon = balloons.find((item) => item.children.includes(object));
    if (balloon) {
      balloon.userData.released = true;
      balloon.userData.releaseVelocity = 0.1;
      createConfetti(balloon.position.clone(), 32);
    }
    showToast("Make a wish and watch it float away! ✨");
    return;
  }

  if (object.userData.kind === "cake") {
    const areLit = flames.some((flame) => flame.visible);
    flames.forEach((flame) => { flame.visible = !areLit; });
    createConfetti(new THREE.Vector3(0, 0.3, 0.4), 52);
    showToast(areLit ? "The candles are out. Make a wish! 🕯" : "The candles are glowing just for you! ✨");
    return;
  }

  if (object.userData.kind === "gift") {
    createConfetti(object.getWorldPosition(new THREE.Vector3()), 42);
    const gift = gifts.find((item) => item.children.includes(object));
    if (gift) {
      gift.userData.bounce = 1;
      openGiftWish(gift.userData.wishType);
    }
  }
}

let pointerDown = null;
let hoveredObject = null;
canvas.addEventListener("pointerdown", (event) => {
  pointerDown = { x: event.clientX, y: event.clientY };
});

function castPointer(event) {
  const bounds = canvas.getBoundingClientRect();
  pointer.set(
    ((event.clientX - bounds.left) / bounds.width) * 2 - 1,
    -((event.clientY - bounds.top) / bounds.height) * 2 + 1,
  );
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObjects(interactiveMeshes, false)[0]?.object;
}

canvas.addEventListener("pointerup", (event) => {
  if (!pointerDown) return;
  const moved = Math.hypot(event.clientX - pointerDown.x, event.clientY - pointerDown.y);
  pointerDown = null;
  if (moved < 7) {
    const hit = castPointer(event);
    if (hit) handleSceneClick(hit);
  }
});

canvas.addEventListener("pointermove", (event) => {
  if (pointerDown) return;
  const hit = castPointer(event);
  const next = hit || null;
  if (next !== hoveredObject) {
    if (hoveredObject) {
      hoveredObject.userData.hovered = false;
      hoveredObject.userData.targetScale.copy(hoveredObject.userData.baseScale);
    }
    hoveredObject = next;
    if (hoveredObject) {
      hoveredObject.userData.hovered = true;
      hoveredObject.userData.targetScale.copy(hoveredObject.userData.baseScale).multiplyScalar(1.12);
    }
    canvas.style.cursor = hoveredObject ? "pointer" : "grab";
  }
});
canvas.addEventListener("pointerleave", () => {
  pointerDown = null;
  if (hoveredObject) {
    hoveredObject.userData.hovered = false;
    hoveredObject.userData.targetScale.copy(hoveredObject.userData.baseScale);
  }
  hoveredObject = null;
  canvas.style.cursor = "grab";
});

let paused = reducedMotion.matches;
motionButton.setAttribute("aria-pressed", String(paused));
motionLabel.textContent = paused ? "Resume motion" : "Pause motion";
motionButton.addEventListener("click", () => {
  paused = !paused;
  motionButton.setAttribute("aria-pressed", String(paused));
  motionLabel.textContent = paused ? "Resume motion" : "Pause motion";
});

function resizeScene() {
  const width = window.innerWidth;
  const height = window.innerHeight;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 700 ? 1.35 : 1.75));
  renderer.setSize(width, height, false);
  camera.aspect = width / height;
  camera.position.z = width < 600 ? 12 : 10.5;
  camera.updateProjectionMatrix();
  const mobile = width < 600;
  birthdayCake.scale.setScalar(mobile ? 0.58 : 1);
  const balloonScale = mobile ? 0.78 : 1;
  const layout = mobile ? mobileBalloonLayout : balloonLayout;
  layout.forEach(([x, y, , anchorX], index) => {
    const balloon = balloons[index];
    balloon.position.set(x, y, -0.8);
    balloon.userData.baseY = y;
    balloon.userData.anchorX = anchorX;
    balloon.userData.anchorY = mobile ? -1.05 : -1.45;
    updateBalloonString(balloon);
    balloon.scale.setScalar(balloonScale);
  });
  const giftX = mobile ? [-1, 0, 1] : [-2.2, 0, 2.2];
  const giftY = mobile ? -1.25 : -1.74;
  gifts.forEach((gift, index) => {
    gift.position.set(giftX[index], giftY, 2.1);
    gift.userData.baseY = giftY;
    gift.scale.setScalar(mobile ? 0.72 : 1);
  });
  balloonTies.forEach((tie, index) => {
    tie.position.set((index === 0 ? -1 : 1) * (mobile ? 1 : 3.4), mobile ? -1.05 : -1.45, -0.8);
  });
}
window.addEventListener("resize", resizeScene);
resizeScene();

const cameraButton = document.querySelector("#camera-button");
const homeButton = document.querySelector("#home-button");
function resetCamera() {
  controls.reset();
  camera.position.set(0, 1.3, window.innerWidth < 600 ? 12 : 10.5);
  controls.target.set(0, 0.25, 0);
  controls.update();
}
cameraButton.addEventListener("click", resetCamera);
homeButton.addEventListener("click", resetCamera);

let previousTime = 0;
renderer.setAnimationLoop((time) => {
  const elapsed = time * 0.001;
  const delta = Math.min(elapsed - previousTime, 0.05);
  previousTime = elapsed;

  if (!paused) {
    birthdayCake.rotation.y = Math.sin(elapsed * 0.22) * 0.045;
    birthdayCake.position.y = -1.08 + Math.sin(elapsed * 0.9) * 0.035;
    balloons.forEach((balloon) => {
      if (balloon.userData.released) {
        balloon.userData.releaseVelocity += delta * 1.4;
        balloon.position.y += delta * balloon.userData.releaseVelocity;
        if (balloon.position.y > 4.7) {
          balloon.userData.released = false;
          balloon.position.y = balloon.userData.baseY + 0.7;
        }
      } else {
        const sway = Math.sin(elapsed * 0.72 + balloon.userData.phase) * 0.055;
        const drift = Math.sin(elapsed * 0.36 + balloon.userData.phase * 0.5) * 0.022;
        const targetY = balloon.userData.baseY + sway + drift;
        balloon.position.y += (targetY - balloon.position.y) * (1 - Math.exp(-delta * 5));
      }
      balloon.rotation.z = Math.sin(elapsed * 0.48 + balloon.userData.phase) * 0.025;
    });
    flames.forEach((flame) => {
      const phase = flame.userData.phase;
      const widthFlicker = 1 + Math.sin(elapsed * 8 + phase) * 0.045;
      const heightFlicker = 1 + Math.sin(elapsed * 11 + phase * 1.4) * 0.075;
      flame.scale.set(widthFlicker, heightFlicker, widthFlicker);
      flame.rotation.z = Math.sin(elapsed * 6 + phase) * 0.035;
    });
    cakeGlow.intensity = 13 + Math.sin(elapsed * 9) * 0.8 + Math.sin(elapsed * 14) * 0.35;
    gifts.forEach((gift) => {
      gift.rotation.y = Math.sin(elapsed * 0.55 + gift.userData.phase) * 0.12;
      if (gift.userData.bounce) {
        gift.userData.bounce = Math.max(0, gift.userData.bounce - delta * 2.1);
      }
      const bounce = gift.userData.bounce
        ? Math.sin((1 - gift.userData.bounce) * Math.PI) * 0.22
        : 0;
      gift.position.y = gift.userData.baseY + Math.sin(elapsed * 0.8 + gift.userData.phase) * 0.025 + bounce;
    });
    starField.rotation.y = elapsed * 0.006;
  }

  interactiveMeshes.forEach((mesh) => {
    mesh.scale.lerp(mesh.userData.targetScale, 1 - Math.exp(-delta * 14));
  });

  for (let index = confettiBursts.length - 1; index >= 0; index -= 1) {
    const burst = confettiBursts[index];
    burst.age += delta;
    burst.group.children.forEach((piece) => {
      piece.position.add(piece.userData.velocity);
      piece.userData.velocity.y -= 0.0022;
      piece.rotation.x += piece.userData.spin;
      piece.rotation.y += piece.userData.spin * 0.65;
    });
    if (burst.age > 3.4) {
      scene.remove(burst.group);
      burst.group.traverse((piece) => {
        if (piece.isMesh) piece.material.dispose();
      });
      confettiBursts.splice(index, 1);
    }
  }

  controls.update();
  renderer.render(scene, camera);
});

let typingToken = 0;
let typingTimer;
let activeWish;
function typeInto(element, text, delay, token) {
  return new Promise((resolve) => {
    let index = 0;
    element.textContent = "";
    const next = () => {
      if (token !== typingToken) {
        resolve();
        return;
      }
      element.textContent = text.slice(0, index + 1);
      index += 1;
      if (index >= text.length) {
        resolve();
        return;
      }
      typingTimer = window.setTimeout(next, delay);
    };
    next();
  });
}

async function playWish(wish = activeWish) {
  if (!wish) return;
  activeWish = wish;
  typingToken += 1;
  const token = typingToken;
  window.clearTimeout(typingTimer);
  typedTitle.textContent = "";
  typedMessage.textContent = "";
  typedSignoff.textContent = "";
  await typeInto(typedTitle, wish.title, 58, token);
  if (token !== typingToken) return;
  await typeInto(typedMessage, wish.message, 24, token);
  if (token !== typingToken) return;
  await typeInto(typedSignoff, wish.signoff, 36, token);
}

function openWishContent(wish) {
  activeWish = wish;
  wishKicker.textContent = wish.kicker;
  modal.hidden = false;
  document.body.classList.add("modal-open");
  closeModalButton.focus();
  createConfetti(new THREE.Vector3(0, 0.7, 0.5), 110);
  playWish(wish);
}

function openWish() {
  openWishContent({
    kicker: `17 / 12 / 2026 · A WISH FOR ${recipient.toLocaleUpperCase("en")}`,
    title: `Happy Birthday, ${recipient}!`,
    message: wishes[Math.floor(Math.random() * wishes.length)],
    signoff: "Wishing you a wonderful year ahead. ♡",
  });
}

function openGiftWish(type) {
  const wish = giftWishes[type];
  if (!wish) {
    throw new Error(`Unknown birthday gift wish: ${type}`);
  }
  openWishContent({
    kicker: `A LITTLE GIFT · 17 / 12 / 2026`,
    title: wish.title,
    message: wish.message,
    signoff: wish.signoff,
  });
}

function closeWish() {
  if (modal.hidden) return;
  modal.hidden = true;
  document.body.classList.remove("modal-open");
  typingToken += 1;
  window.clearTimeout(typingTimer);
  openCardButton.focus();
}

openCardButton.addEventListener("click", openWish);
closeModalButton.addEventListener("click", closeWish);
document.querySelector("#replay-button").addEventListener("click", playWish);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeWish();
});
document.addEventListener("keydown", (event) => {
  if (modal.hidden) return;
  if (event.key === "Escape") {
    closeWish();
    return;
  }
  if (event.key === "Tab") {
    const focusable = [...modal.querySelectorAll("button:not(:disabled)")];
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
});
document.querySelector("#surprise-button").addEventListener("click", () => {
  createConfetti(new THREE.Vector3(0, 0.9, 0.5), 130);
  showToast("A shower of sparkles, just for you! ✨");
});

window.addEventListener("beforeunload", () => {
  controls.dispose();
  renderer.dispose();
});
