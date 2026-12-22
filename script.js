const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");
const navigationLinks = [...document.querySelectorAll(".taskbar a")];
const sections = [...document.querySelectorAll("main section[id]")];
const revealItems = document.querySelectorAll(".reveal");
const yearLabel = document.querySelector("#current-year");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const intro = document.querySelector("#cafe-intro");
const skipIntroButton = document.querySelector(".intro-skip");
const replayIntroButton = document.querySelector(".replay-intro");
const introStatus = document.querySelector("#intro-status");
const timeToggle = document.querySelector(".day-night-toggle");
const mascotButton = document.querySelector(".mascot-button");
const mascotMessage = document.querySelector("#mascot-message");
const coffeeCup = document.querySelector(".window-cup");
const cafeToast = document.querySelector("#cafe-toast");
const neonSign = document.querySelector(".neon-sign");
const starCountLabel = document.querySelector("#star-count");
const pixelCursor = document.querySelector("#pixel-cursor");
const brewStation = document.querySelector("#brew-station");
const machineOutput = document.querySelector("#machine-output");
const machineTerminal = document.querySelector(".machine-terminal");
const brewStatus = document.querySelector("#brew-status");
const brewProgress = document.querySelector(".brew-progress");
const cupCountLabel = document.querySelector("#cup-count");
const brewCup = document.querySelector(".brew-cup");
const brewTiger = document.querySelector(".brew-tiger");
const brewMenu = document.querySelector(".brew-menu");
const goldenRecipeButton = document.querySelector(".golden-recipe");
const goldenRecipeNote = document.querySelector("#golden-note");
const brewInvitation = document.querySelector("#brew-invitation");
const introMessages = [
  { at: 0, text: "Waking up the café..." },
  { at: 650, text: "Brewing creativity..." },
  { at: 1300, text: "Starting developer mode..." },
  { at: 2150, text: "Welcome, visitor!" }
];
let introTimers = [];
let introActive = false;
let introReturnFocusTarget = document.querySelector("#hero-title");
let toastTimer;
let mascotTimer;
let coffeeTimer;
let cupSteamTimer;
let cupCountTimer;
let brewTimers = [];
let mascotMessageIndex = 0;
let mascotClickCount = 0;
let collectedStars = 0;
let brewedCupCount = 0;
let cupTapCount = 0;
let brewRunId = 0;
let autoBrewStarted = false;
let brewSectionVisible = false;
let cursorFrame = 0;
let activeCursorPixels = 0;
let lastCursorX = 0;
let lastCursorY = 0;
let lastCursorMoveAt = 0;
let lastPixelAt = 0;
let cursorPointer = { x: -40, y: -40 };
let secretTigerShown = false;
const mascotMessages = [
  "Hey, welcome to the café!",
  "Coffee first, code later.",
  "Check out the arcade!",
  "New ideas brewing!",
  "Achievement unlocked: Curious Visitor."
];

document.documentElement.classList.add("js-enabled");
yearLabel.textContent = new Date().getFullYear();

function introWasPlayed() {
  try {
    return sessionStorage.getItem("divya-cafe-intro-played") === "yes";
  } catch (error) {
    if (error.name === "SecurityError") return false;
    throw error;
  }
}

function markIntroPlayed() {
  try {
    sessionStorage.setItem("divya-cafe-intro-played", "yes");
  } catch (error) {
    if (error.name !== "SecurityError") throw error;
  }
}

function finishIntro() {
  if (!introActive) return;
  introActive = false;
  introTimers.forEach(window.clearTimeout);
  introTimers = [];
  intro.classList.add("is-exiting");
  window.setTimeout(() => {
    intro.hidden = true;
    intro.setAttribute("aria-hidden", "true");
    document.body.classList.remove("intro-playing");
    document.documentElement.classList.remove("intro-playing");
    document.body.classList.add("cafe-active");
    maybeStartAutoBrew();
    introReturnFocusTarget.focus({ preventScroll: true });
  }, 320);
}

function playIntro(returnFocusTarget = document.querySelector("#hero-title")) {
  if (reduceMotion) return;
  introActive = true;
  introReturnFocusTarget = returnFocusTarget;
  introTimers.forEach(window.clearTimeout);
  introTimers = [];
  document.body.classList.remove("cafe-active");
  intro.hidden = false;
  intro.classList.remove("is-exiting");
  intro.setAttribute("aria-hidden", "false");
  document.body.classList.add("intro-playing");
  document.documentElement.classList.add("intro-playing");
  introStatus.textContent = introMessages[0].text;
  skipIntroButton.focus({ preventScroll: true });

  introMessages.slice(1).forEach(({ at, text }) => {
    introTimers.push(window.setTimeout(() => {
      introStatus.textContent = text;
    }, at));
  });
  introTimers.push(window.setTimeout(finishIntro, 3000));
}

if (reduceMotion) {
  replayIntroButton.hidden = true;
  document.body.classList.add("cafe-active");
} else if (!introWasPlayed()) {
  markIntroPlayed();
  playIntro();
} else {
  document.body.classList.add("cafe-active");
}

skipIntroButton.addEventListener("click", finishIntro);
replayIntroButton.addEventListener("click", () => playIntro(replayIntroButton));

function showCafeToast(message) {
  window.clearTimeout(toastTimer);
  cafeToast.textContent = message;
  cafeToast.classList.add("is-visible");
  toastTimer = window.setTimeout(() => {
    cafeToast.classList.remove("is-visible");
  }, 2400);
}

function updateBrewDisplay(message, progress) {
  machineOutput.textContent = message;
  machineTerminal.textContent = message;
  brewStatus.textContent = message;
  brewProgress.setAttribute("aria-valuenow", String(progress));
}

function finishBrew(runId) {
  if (runId !== brewRunId) return;
  const selectedDrink = brewMenu.querySelector('[aria-pressed="true"] b').textContent;
  brewStation.classList.remove("is-brewing");
  brewStation.classList.remove("is-pouring");
  brewStation.classList.add("is-complete", "has-cup");
  brewedCupCount += 1;
  cupCountLabel.textContent = String(brewedCupCount);
  window.clearTimeout(cupCountTimer);
  cupCountLabel.classList.remove("is-counting");
  void cupCountLabel.offsetWidth;
  cupCountLabel.classList.add("is-counting");
  cupCountTimer = window.setTimeout(() => cupCountLabel.classList.remove("is-counting"), 450);
  brewInvitation.hidden = false;
  brewInvitation.classList.add("is-visible");
  updateBrewDisplay(`Your next big idea is brewing. ${selectedDrink} is ready!`, 100);
}

function startBrew() {
  brewTimers.forEach(window.clearTimeout);
  brewTimers = [];
  brewRunId += 1;
  const runId = brewRunId;
  brewStation.classList.remove("is-complete", "is-brewing", "is-pouring", "has-cup");
  brewInvitation.hidden = true;
  brewInvitation.classList.remove("is-visible");
  void brewStation.offsetWidth;
  brewStation.classList.add("is-brewing", "has-cup");
  updateBrewDisplay("INITIALIZING BREWING SYSTEM...", 0);

  if (reduceMotion) {
    finishBrew(runId);
    return;
  }

  const stages = [
    { delay: 900, message: "Loading creativity...", progress: 15 },
    { delay: 1900, message: "Mixing technology...", progress: 32 },
    { delay: 2900, message: "Adding innovation...", progress: 50 },
    { delay: 3900, message: "Compiling ideas...", progress: 68 },
    { delay: 5100, message: "Brewing something extraordinary...", progress: 86 }
  ];

  brewTimers.push(window.setTimeout(() => {
    if (runId === brewRunId) brewStation.classList.add("has-cup", "is-pouring");
  }, 4500));
  stages.forEach(({ delay, message, progress }) => {
    brewTimers.push(window.setTimeout(() => {
      if (runId === brewRunId) updateBrewDisplay(message, progress);
    }, delay));
  });
  brewTimers.push(window.setTimeout(() => finishBrew(runId), 6700));
}

function maybeStartAutoBrew() {
  if (!brewSectionVisible || autoBrewStarted || !document.body.classList.contains("cafe-active")) return;
  autoBrewStarted = true;
  startBrew();
}

brewMenu.addEventListener("click", (event) => {
  const drinkButton = event.target.closest("button[data-drink]");
  if (!drinkButton) return;
  brewMenu.querySelectorAll("button[data-drink]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button === drinkButton));
  });
  brewStation.dataset.drink = drinkButton.dataset.drink;
  brewStation.classList.toggle("is-golden", drinkButton.dataset.drink === "golden-ratio");
  startBrew();
});

document.querySelector(".machine-start").addEventListener("click", startBrew);
document.querySelector(".brew-again").addEventListener("click", startBrew);

brewCup.addEventListener("click", () => {
  window.clearTimeout(cupSteamTimer);
  brewCup.classList.remove("is-steaming");
  void brewCup.offsetWidth;
  brewCup.classList.add("is-steaming");
  cupSteamTimer = window.setTimeout(() => brewCup.classList.remove("is-steaming"), 1200);
  cupTapCount += 1;

  if (cupTapCount >= 3 && goldenRecipeButton.hidden) {
    goldenRecipeButton.hidden = false;
    goldenRecipeNote.hidden = false;
    brewStatus.textContent = "Secret golden recipe unlocked!";
    showCafeToast("Golden café recipe unlocked!");
  }
});

brewTiger.addEventListener("click", () => {
  brewTiger.classList.remove("is-jumping");
  void brewTiger.offsetWidth;
  brewTiger.classList.add("is-jumping", "is-admiring");
  brewStatus.textContent = "The café tiger approves of this brew!";
  window.setTimeout(() => brewTiger.classList.remove("is-jumping"), 700);
});

if ("IntersectionObserver" in window) {
  const brewObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      brewStation.classList.toggle("is-on-screen", entry.isIntersecting);
      brewSectionVisible = entry.isIntersecting;
      maybeStartAutoBrew();
    });
  }, { threshold: .25 });
  brewObserver.observe(brewStation);
} else {
  brewStation.classList.add("is-on-screen");
  brewSectionVisible = true;
  maybeStartAutoBrew();
}

timeToggle.addEventListener("click", () => {
  const isNight = document.body.dataset.time !== "night";
  document.body.dataset.time = isNight ? "night" : "day";
  timeToggle.setAttribute("aria-pressed", String(isNight));
  timeToggle.setAttribute("aria-label", isNight ? "Switch to day café mode" : "Switch to night café mode");
  timeToggle.querySelector(".time-label").textContent = isNight ? "Night café" : "Day café";
});

coffeeCup.addEventListener("click", () => {
  window.clearTimeout(coffeeTimer);
  coffeeCup.classList.remove("is-brewing");
  void coffeeCup.offsetWidth;
  coffeeCup.classList.add("is-brewing");
  showCafeToast("Caffeine level increased!");
  coffeeTimer = window.setTimeout(() => coffeeCup.classList.remove("is-brewing"), 1250);
});

mascotButton.addEventListener("click", () => {
  mascotClickCount += 1;
  mascotMessage.hidden = false;
  mascotMessage.textContent = mascotMessages[mascotMessageIndex];
  mascotMessageIndex = (mascotMessageIndex + 1) % mascotMessages.length;
  mascotButton.classList.remove("is-happy");
  void mascotButton.offsetWidth;
  mascotButton.classList.add("is-happy");
  window.clearTimeout(mascotTimer);
  mascotTimer = window.setTimeout(() => {
    mascotMessage.hidden = true;
  }, 3600);

  if (mascotClickCount >= 5 && !secretTigerShown) {
    secretTigerShown = true;
    mascotButton.classList.add("is-secret");
    showCafeToast("Secret found: tiger dance unlocked!");
    window.setTimeout(() => mascotButton.classList.remove("is-secret"), 1800);
  }
});

neonSign.addEventListener("click", () => {
  const isNeonOn = neonSign.getAttribute("aria-pressed") !== "true";
  neonSign.setAttribute("aria-pressed", String(isNeonOn));
  neonSign.closest(".cafe-scene").classList.toggle("is-neon-shift", isNeonOn);
  showCafeToast(isNeonOn ? "Neon sign switched to party mode!" : "Café sign is back to normal.");
});

document.querySelectorAll(".arcade-power").forEach((button) => {
  button.addEventListener("click", () => {
    const isPowered = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(isPowered));
    button.closest(".project-card").classList.toggle("is-powered", isPowered);
    button.textContent = isPowered ? "Display awake" : "Wake display";
    showCafeToast(isPowered ? "Arcade display powered up!" : "Arcade display sleeping.");
  });
});

document.querySelectorAll(".arcade-coin").forEach((coin) => {
  coin.addEventListener("click", () => {
    if (coin.classList.contains("is-collected")) return;
    coin.classList.add("is-collected");
    coin.setAttribute("aria-label", "Café star collected");
    collectedStars += 1;
    starCountLabel.textContent = String(collectedStars);
    showCafeToast(collectedStars === 3 ? "Easter egg unlocked: all café stars found!" : "Café star collected!");
  });
});

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
  navigation.classList.remove("is-open");
}

menuButton.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
  navigation.classList.toggle("is-open", !isExpanded);
});

navigationLinks.forEach((link) => {
  link.addEventListener("click", closeMenu);
});

document.addEventListener("keydown", (event) => {
  if (introActive && event.key === "Escape") {
    finishIntro();
    return;
  }
  if (introActive && event.key === "Tab") {
    event.preventDefault();
    skipIntroButton.focus();
    return;
  }
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});

if (reduceMotion || !("IntersectionObserver" in window)) {
  revealItems.forEach((item) => item.classList.add("is-visible"));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  revealItems.forEach((item) => revealObserver.observe(item));
}

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navigationLinks.forEach((link) => {
        if (link.hash === `#${entry.target.id}`) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  }, { rootMargin: "-30% 0px -55% 0px" });

  sections.forEach((section) => sectionObserver.observe(section));
}

const ambientRooms = [...document.querySelectorAll("main section, .site-footer")];
ambientRooms.forEach((room) => room.classList.add("ambient-section"));

if (reduceMotion || !("IntersectionObserver" in window)) {
  ambientRooms.forEach((room) => room.classList.add("is-on-screen"));
} else {
  const ambientObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("is-on-screen", entry.isIntersecting);
    });
  }, { rootMargin: "100px" });
  ambientRooms.forEach((room) => ambientObserver.observe(room));
}

function createCursorPixel(x, y, energy, burst = false) {
  if (activeCursorPixels >= 22) return;
  const pixel = document.createElement("span");
  const colors = ["#73e5de", "#b981f3", "#f2cb68", "#f28a92", "#b1dfb9"];
  const direction = Math.random() * Math.PI * 2;
  const distance = (burst ? 18 : 5) + Math.random() * (burst ? 40 : 18) * energy;
  const size = 3 + Math.random() * (burst ? 5 : 3);
  pixel.className = burst ? "cursor-pixel burst-pixel" : "cursor-pixel";
  pixel.style.left = `${x}px`;
  pixel.style.top = `${y}px`;
  pixel.style.setProperty("--pixel-size", `${size}px`);
  pixel.style.setProperty("--pixel-color", colors[Math.floor(Math.random() * colors.length)]);
  pixel.style.setProperty("--pixel-dx", `${Math.cos(direction) * distance}px`);
  pixel.style.setProperty("--pixel-dy", `${Math.sin(direction) * distance - 8}px`);
  document.body.append(pixel);
  activeCursorPixels += 1;
  pixel.addEventListener("animationend", () => {
    pixel.remove();
    activeCursorPixels -= 1;
  }, { once: true });
}

function updateCursorMode() {
  const hoveredElement = document.elementFromPoint(cursorPointer.x, cursorPointer.y);
  if (!hoveredElement) {
    pixelCursor.dataset.mode = "default";
    return;
  }
  if (hoveredElement.closest(".mascot-button")) {
    pixelCursor.dataset.mode = "mascot";
  } else if (hoveredElement.closest(".project-card")) {
    pixelCursor.dataset.mode = "project";
  } else if (hoveredElement.closest(".skill-group")) {
    pixelCursor.dataset.mode = "skill";
  } else if (hoveredElement.closest("a, button")) {
    pixelCursor.dataset.mode = "action";
  } else {
    pixelCursor.dataset.mode = "default";
  }
}

function movePixelCursor() {
  cursorFrame = 0;
  pixelCursor.style.setProperty("--cursor-x", `${cursorPointer.x}px`);
  pixelCursor.style.setProperty("--cursor-y", `${cursorPointer.y}px`);
  pixelCursor.classList.add("is-visible");
  updateCursorMode();
}

if (!reduceMotion && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  document.documentElement.classList.add("pixel-cursor-on");
  document.addEventListener("pointermove", (event) => {
    const now = performance.now();
    const distance = Math.hypot(event.clientX - lastCursorX, event.clientY - lastCursorY);
    const elapsed = Math.max(now - lastCursorMoveAt, 1);
    const speed = distance / elapsed;
    cursorPointer = { x: event.clientX, y: event.clientY };

    if (!cursorFrame) cursorFrame = window.requestAnimationFrame(movePixelCursor);
    if (distance > 4 && now - lastPixelAt > (speed > .8 ? 22 : 55)) {
      createCursorPixel(event.clientX, event.clientY, Math.min(speed / 1.5, 1.4));
      lastPixelAt = now;
    }

    const cafeScene = event.target.closest(".cafe-scene");
    if (cafeScene) {
      const bounds = cafeScene.getBoundingClientRect();
      const x = ((event.clientX - bounds.left) / bounds.width) * 100;
      const y = ((event.clientY - bounds.top) / bounds.height) * 100;
      cafeScene.style.setProperty("--scene-x", `${x}%`);
      cafeScene.style.setProperty("--scene-y", `${y}%`);
      cafeScene.style.setProperty("--scene-dx", `${(x - 50) * .07}px`);
      cafeScene.style.setProperty("--scene-dy", `${(y - 50) * .05}px`);
    }

    lastCursorX = event.clientX;
    lastCursorY = event.clientY;
    lastCursorMoveAt = now;
  }, { passive: true });

  document.addEventListener("pointerleave", () => pixelCursor.classList.remove("is-visible"));
  document.addEventListener("pointerenter", () => pixelCursor.classList.add("is-visible"));
  document.addEventListener("click", (event) => {
    if (introActive || event.button !== 0) return;
    const ripple = document.createElement("span");
    ripple.className = "cursor-ripple";
    ripple.style.left = `${event.clientX}px`;
    ripple.style.top = `${event.clientY}px`;
    document.body.append(ripple);
    ripple.addEventListener("animationend", () => ripple.remove(), { once: true });
    for (let index = 0; index < 8; index += 1) {
      createCursorPixel(event.clientX, event.clientY, 1, true);
    }
  });
}
