let scene,
  camera,
  renderer,
  hearts = [],
  heartGroup,
  starGroup;
const heartCount = 850;

function startExperience() {
  const name = document.getElementById("userName").value;
  const age = document.getElementById("userAge").value;

  if (!name || !age) {
    alert("Please enter details! 😊");
    return;
  }

  const music = document.getElementById("birthdayMusic");
  music
    .play()
    .catch((e) =>
      console.log("Music play blocked by browser. Click anywhere to play.")
    );

  const welcome = document.getElementById("welcome-screen");
  welcome.style.opacity = "0";

  setTimeout(() => {
    welcome.classList.add("hidden");
    initThreeJS();

    // BirthDay Wish
    const yourName = "Chamu...";
    const customWish = `A wish for ❤️ ${name} ❤️ on your birthday, whatever you ask may you receive, whatever you seek may you find, whatever you wish may it be fulfilled on your ${age}th birthday and always.✨ Happy birthday!!! 🎂🎈🎊 \n All my love, \n ${yourName}! 💙`;

    setTimeout(() => {
      typeWriter(customWish);
    }, 2000);
  }, 1500);
}

// Galexy Stars
function createStarTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = 64;
  canvas.height = 64;
  const context = canvas.getContext("2d");
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.2, "rgba(255,255,255,0.8)");
  gradient.addColorStop(0.5, "rgba(255,255,255,0.2)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(canvas);
}

function initThreeJS() {
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );
  camera.position.z = 28;

  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setPixelRatio(window.devicePixelRatio);
  document.getElementById("container").appendChild(renderer.domElement);

  // --- STARS BACKGROUND (ROUND & GLOWING) ---
  starGroup = new THREE.Group();
  const starGeometry = new THREE.BufferGeometry();
  const starMaterial = new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.4,
    map: createStarTexture(),
    transparent: true,
    blending: THREE.AdditiveBlending, // Stars Glow
    depthWrite: false,
  });

  const starVertices = [];
  for (let i = 0; i < 2000; i++) {
    const x = (Math.random() - 0.5) * 200;
    const y = (Math.random() - 0.5) * 200;
    const z = (Math.random() - 0.5) * 200;
    starVertices.push(x, y, z);
  }
  starGeometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(starVertices, 3)
  );
  const stars = new THREE.Points(starGeometry, starMaterial);
  starGroup.add(stars);
  scene.add(starGroup);

  // --- HEART FORMATION ---
  heartGroup = new THREE.Group();
  const heartShape = new THREE.Shape();
  heartShape.moveTo(0, 0);
  heartShape.bezierCurveTo(0, 0, -2, 5, -5, 5);
  heartShape.bezierCurveTo(-11, 5, -11, -2, -11, -2);
  heartShape.bezierCurveTo(-11, -7, -8, -10, 0, -15);
  heartShape.bezierCurveTo(8, -10, 11, -7, 11, -2);
  heartShape.bezierCurveTo(11, -2, 11, 5, 5, 5);
  heartShape.bezierCurveTo(2, 5, 0, 0, 0, 0);

  const geometry = new THREE.ShapeGeometry(heartShape);

  for (let i = 0; i < heartCount; i++) {
    const isPink = Math.random() > 0.5;
    const colorHex = isPink ? 0xff0077 : 0x00ccff;

    const material = new THREE.MeshBasicMaterial({
      color: colorHex,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.75,
    });

    const heart = new THREE.Mesh(geometry, material);
    heart.scale.set(0.02, 0.02, 0.02);

    const t = Math.random() * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(t), 3);
    const y =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);

    heart.position.set(x * 1.0, y * 1.0, (Math.random() - 0.5) * 8);
    heart.rotation.z = Math.PI;

    heartGroup.add(heart);
    hearts.push({
      mesh: heart,
      speed: 0.01 + Math.random() * 0.02,
      offset: Math.random() * Math.PI * 2,
    });
  }

  scene.add(heartGroup);
  animate();
}

function animate() {
  requestAnimationFrame(animate);

  hearts.forEach((h) => {
    h.mesh.rotation.y += h.speed;
    h.mesh.position.y += Math.sin(Date.now() * 0.0015 + h.offset) * 0.007;
  });

  if (starGroup) {
    starGroup.rotation.y += 0.0005;
    starGroup.rotation.x += 0.0002;
  }

  heartGroup.rotation.y += 0.004;
  const pulse = 1 + Math.sin(Date.now() * 0.001) * 0.04;
  heartGroup.scale.set(pulse, pulse, pulse);

  renderer.render(scene, camera);
}

function typeWriter(text) {
  const container = document.getElementById("wish-container");
  container.classList.remove("hidden");
  const element = document.getElementById("wish-text");
  element.innerHTML = "";
  let i = 0;

  function type() {
    if (i < text.length) {
      element.innerHTML += text.charAt(i);
      i++;
      setTimeout(type, 45);
    } else {
      triggerConfetti();
    }
  }
  type();
}

function triggerConfetti() {
  const end = Date.now() + 3 * 1000;
  const colors = ["#ff0077", "#00ccff", "#ffffff", "#ffeb3b"];

  (function frame() {
    confetti({
      particleCount: 3,
      angle: 60,
      spread: 55,
      origin: { x: 0 },
      colors: colors,
    });
    confetti({
      particleCount: 3,
      angle: 120,
      spread: 55,
      origin: { x: 1 },
      colors: colors,
    });

    if (Date.now() < end) {
      requestAnimationFrame(frame);
    }
  })();
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});
