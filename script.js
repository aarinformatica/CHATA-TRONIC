(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];

  const computer = $("#computer");
  const screen = $("#screen");
  const face = $("#face");
  const desk = $("#desk");
  const workshop = $(".workshop");
  const speech = $("#speech");
  const toast = $("#toast");
  const eventLog = $("#eventLog");
  const powerSwitch = $("#powerSwitch");
  const damageLayer = $("#damageLayer");
  const eventOverlay = $("#eventOverlay");
  const hangingClothesLayer = $("#hangingClothesLayer");

  if (!computer || !screen || !face || !desk) return;

  /* ==========================================
     ESTADO PRINCIPAL
     ========================================== */

  const state = {
    energy: 78,
    humor: 55,
    anger: 20,
    power: true,
    sleeping: false,
    dragging: null
  };

  const STORAGE_KEY = "chataTronic_memory_v1";

  const defaultMemory = {
    interactions: 0,
    kindness: 0,
    aggression: 0,
    coffee: 0,
    repairs: 0,
    damage: [],
    relationship: "Desconhecido",
    firstVisit: Date.now(),
    lastVisit: Date.now()
  };

  function loadMemory() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

      if (!saved || typeof saved !== "object") {
        return { ...defaultMemory };
      }

      return {
        ...defaultMemory,
        ...saved,
        damage: Array.isArray(saved.damage) ? saved.damage : []
      };
    } catch {
      return { ...defaultMemory };
    }
  }

  const memory = loadMemory();

  function saveMemory() {
    memory.lastVisit = Date.now();

    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(memory));
    } catch (error) {
      console.warn("Não foi possível salvar a memória local.", error);
    }
  }

  const clamp = (value) => Math.max(0, Math.min(100, value));

  /* ==========================================
     ESTATÍSTICAS
     ========================================== */

  function updateStats() {
    $("#energyValue").textContent = `${Math.round(state.energy)}%`;
    $("#humorValue").textContent = `${Math.round(state.humor)}%`;
    $("#angerValue").textContent = `${Math.round(state.anger)}%`;

    $("#energyBar").style.width = `${state.energy}%`;
    $("#humorBar").style.width = `${state.humor}%`;
    $("#angerBar").style.width = `${state.anger}%`;

    $("#cpuNeedle").style.transform =
      `rotate(${-45 + state.anger * 0.9}deg)`;

    $("#tempNeedle").style.transform =
      `rotate(${-40 + (100 - state.energy) * 0.8}deg)`;
  }

  function changeStats(energy, humor, anger) {
    state.energy = clamp(state.energy + energy);
    state.humor = clamp(state.humor + humor);
    state.anger = clamp(state.anger + anger);

    updateStats();
    updateMood();
  }

  function updateMood() {
    if (!state.power || state.sleeping) return;

    let mood = "normal";

    if (state.anger > 65) {
      mood = "angry";
    } else if (state.humor > 75) {
      mood = "happy";
    } else if (state.energy < 20) {
      mood = "sleepy";
    }

    face.dataset.mood = mood;
  }

  /* ==========================================
     PERSONALIDADE E RELACIONAMENTO
     ========================================== */

  function relationshipLevel() {
    const score =
      memory.kindness * 2 +
      memory.coffee * 3 +
      memory.repairs * 2 -
      memory.aggression * 2;

    if (score >= 80) return "Parceiro de oficina";
    if (score >= 45) return "Melhor amigo";
    if (score >= 20) return "Amigo";
    if (score >= 5) return "Conhecido";

    return "Desconhecido";
  }

  function recordInteraction(type) {
    memory.interactions++;

    if (type === "kindness") memory.kindness++;
    if (type === "aggression") memory.aggression++;
    if (type === "coffee") memory.coffee++;
    if (type === "repair") memory.repairs++;

    const previous = memory.relationship;

    memory.relationship = relationshipLevel();

    saveMemory();

    if (previous !== memory.relationship && state.power) {
      speak(
        `Acho que estamos ficando mais próximos... ${memory.relationship}!`
      );

      logEvent(`Relacionamento evoluiu: ${memory.relationship}.`);
    }
  }

  /* ==========================================
     FALAS E REGISTROS
     ========================================== */

  let speechTimer;
  let toastTimer;

  function speak(message, duration = 3000) {
    speech.textContent = message;
    speech.classList.add("show");

    clearTimeout(speechTimer);

    speechTimer = setTimeout(() => {
      speech.classList.remove("show");
    }, duration);
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      toast.classList.remove("show");
    }, 2200);
  }

  function logEvent(message) {
    const paragraph = document.createElement("p");

    paragraph.textContent =
      `${new Date().toLocaleTimeString("pt-BR")} — ${message}`;

    eventLog.appendChild(paragraph);

    while (eventLog.children.length > 5) {
      eventLog.removeChild(eventLog.children[1]);
    }
  }

  function ensurePower() {
    if (state.power) return true;

    showToast("O computador está desligado.");
    return false;
  }

  /* ==========================================
     ÁUDIO
     ========================================== */

  let audioContext;

  function beep(frequency = 220, duration = 0.08, type = "square") {
    try {
      audioContext ||= new (
        window.AudioContext || window.webkitAudioContext
      )();

      if (audioContext.state === "suspended") {
        audioContext.resume();
      }

      const oscillator = audioContext.createOscillator();
      const gain = audioContext.createGain();

      oscillator.type = type;
      oscillator.frequency.value = frequency;

      gain.gain.setValueAtTime(0.07, audioContext.currentTime);

      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + duration
      );

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      oscillator.start();
      oscillator.stop(audioContext.currentTime + duration);
    } catch (error) {
      // Áudio opcional.
    }
  }

  /* ==========================================
     EFEITOS VISUAIS
     ========================================== */

  function createParticles(x, y, quantity = 9, color = "#ffe36a") {
    const layer = $("#characterEffects");

    for (let i = 0; i < quantity; i++) {
      const particle = document.createElement("span");

      particle.className = "particle";
      particle.style.left = `${x}px`;
      particle.style.top = `${y}px`;
      particle.style.background = color;

      const angle = Math.random() * Math.PI * 2;
      const distance = 20 + Math.random() * 45;

      particle.style.setProperty(
        "--dx",
        `${Math.cos(angle) * distance}px`
      );

      particle.style.setProperty(
        "--dy",
        `${Math.sin(angle) * distance}px`
      );

      layer.appendChild(particle);

      setTimeout(() => particle.remove(), 750);
    }
  }

  function createImpactRing(x, y) {
    const ring = document.createElement("span");

    ring.className = "impact-ring";
    ring.style.left = `${x - 12}px`;
    ring.style.top = `${y - 12}px`;

    $("#characterEffects").appendChild(ring);

    setTimeout(() => ring.remove(), 550);
  }

  function createSparks(x, y) {
    const layer = $("#characterEffects");

    for (let i = 0; i < 7; i++) {
      const spark = document.createElement("span");

      spark.className = "spark";
      spark.style.left = `${x}px`;
      spark.style.top = `${y}px`;

      spark.style.setProperty(
        "--dx",
        `${Math.random() * 90 - 45}px`
      );

      spark.style.setProperty(
        "--dy",
        `${Math.random() * 70 - 35}px`
      );

      layer.appendChild(spark);

      setTimeout(() => spark.remove(), 500);
    }
  }

  function createBubbles() {
    const layer = $("#characterEffects");

    for (let i = 0; i < 8; i++) {
      const bubble = document.createElement("span");

      bubble.className = "soap-bubble";
      bubble.style.left = `${20 + Math.random() * 80}%`;
      bubble.style.top = `${30 + Math.random() * 100}px`;

      layer.appendChild(bubble);

      setTimeout(() => bubble.remove(), 900);
    }
  }

  function addDirt() {
    const mark = document.createElement("span");

    mark.className = "dirt-mark";
    mark.style.left = `${10 + Math.random() * 75}%`;
    mark.style.top = `${15 + Math.random() * 65}%`;

    $("#characterEffects").appendChild(mark);

    setTimeout(() => mark.remove(), 12000);
  }

  function animateImpact(effect) {
    computer.classList.remove(
      "hit-light",
      "hit-heavy",
      "hit-soft",
      "hit-clean",
      "hit-coffee"
    );

    void computer.offsetWidth;

    computer.classList.add(effect);

    setTimeout(() => {
      computer.classList.remove(effect);
    }, 650);

    computer.classList.add("antenna-rattle");

    setTimeout(() => {
      computer.classList.remove("antenna-rattle");
    }, 600);
  }

  /* ==========================================
     DANOS PERSISTENTES NA TELA
     ========================================== */

  function createDamage(type, x, y) {
    if (!damageLayer) return;

    const mark = document.createElement("div");

    mark.className = type;
    mark.style.left = `${x}%`;
    mark.style.top = `${y}%`;

    if (type === "damage-crack" || type === "damage-scratch") {
      mark.style.setProperty(
        "--rotation",
        `${Math.random() * 90 - 45}deg`
      );
    }

    damageLayer.appendChild(mark);

    return mark;
  }

  function saveDamage(type, x, y) {
    const damage = {
      type,
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10
    };

    memory.damage.push(damage);

    if (memory.damage.length > 12) {
      memory.damage.shift();
    }

    createDamage(type, x, y);
    saveMemory();

    updateDamageState();
  }

  function restoreDamage() {
    if (!damageLayer) return;

    damageLayer.innerHTML = "";

    memory.damage.forEach((damage) => {
      createDamage(damage.type, damage.x, damage.y);
    });

    updateDamageState();
  }

  function updateDamageState() {
    const cracks = memory.damage.filter(
      (damage) => damage.type === "damage-crack"
    ).length;

    computer.classList.toggle("overheated", cracks >= 5);
  }

  function clearStains() {
    if (!damageLayer) return;

    memory.damage = memory.damage.filter(
      (damage) => damage.type !== "damage-stain"
    );

    damageLayer.innerHTML = "";

    memory.damage.forEach((damage) => {
      createDamage(damage.type, damage.x, damage.y);
    });

    saveMemory();
    updateDamageState();
  }

  restoreDamage();

  /* ==========================================
     POSIÇÃO DO IMPACTO
     ========================================== */

  function screenPosition(clientX, clientY) {
    const rect = screen.getBoundingClientRect();

    return {
      x: Math.max(
        0,
        Math.min(100, ((clientX - rect.left) / rect.width) * 100)
      ),
      y: Math.max(
        0,
        Math.min(100, ((clientY - rect.top) / rect.height) * 100)
      ),
      localX: clientX - rect.left,
      localY: clientY - rect.top
    };
  }

  function pointInside(rect, x, y) {
    return (
      x >= rect.left &&
      x <= rect.right &&
      y >= rect.top &&
      y <= rect.bottom
    );
  }

  /* ==========================================
     AÇÕES ORIGINAIS DO PERSONAGEM
     ========================================== */

  const actions = {
    talk() {
      speak("Você veio conversar ou atrapalhar meu trabalho?");
      changeStats(0, 5, -3);
      recordInteraction("kindness");
      beep(330, 0.1);
      logEvent("Interação verbal.");
    },

    poke() {
      speak("EI! TIRA ESSE DEDO DAÍ!");
      face.dataset.mood = "angry";

      changeStats(-2, -8, 18);
      recordInteraction("aggression");

      animateImpact("hit-light");
      createParticles(110, 110, 5, "#ff7777");

      beep(120, 0.12);
      logEvent("O computador foi cutucado.");
    },

    pet() {
      speak("Humm... isso foi inesperadamente agradável.");

      changeStats(2, 12, -12);
      recordInteraction("kindness");

      face.dataset.mood = "happy";

      createParticles(110, 100, 6, "#a7e5ff");
      beep(480, 0.16, "sine");

      logEvent("Carinho recebido.");
    },

    coffee() {
      speak("CAFÉ?! Finalmente alguém com bom senso!");

      changeStats(22, 15, -8);
      recordInteraction("coffee");

      face.dataset.mood = "happy";

      createParticles(110, 110, 10, "#c58b53");
      beep(540, 0.16, "sine");

      logEvent("Dose de café recebida.");
    },

    music() {
      speak("Essa música não é tão ruim assim...");

      changeStats(0, 10, -5);
      recordInteraction("kindness");

      beep(392, 0.12, "sine");
      setTimeout(() => beep(494, 0.12, "sine"), 140);
      setTimeout(() => beep(587, 0.18, "sine"), 280);

      logEvent("Música reproduzida.");
    },

    sleep() {
      speak("Finalmente... cinco minutinhos...");

      state.sleeping = true;
      face.dataset.mood = "sleepy";

      changeStats(0, 5, -8);

      logEvent("Modo descanso ativado.");

      setTimeout(() => {
        state.sleeping = false;

        if (state.power) {
          speak("Já acabou o descanso? Que absurdo!");
          updateMood();
        }
      }, 8000);
    }
  };

  $$(".icon-action").forEach((button) => {
    button.addEventListener("click", () => {
      if (!ensurePower()) return;

      const action = button.dataset.action;

      if (actions[action]) {
        actions[action]();
      }
    });
  });

  /* ==========================================
     OBJETOS ORIGINAIS, ADICIONAIS E ROUPAS
     ========================================== */

  const toys = {
    paper: {
      effect: "hit-soft",
      energy: -1,
      humor: -3,
      anger: 5,
      message: "Um papel? Você está brincando comigo?",
      log: "Papel atingiu o monitor.",
      particles: "#e8dfca",
      sound: 240,
      damage: null
    },

    wrench: {
      effect: "hit-heavy",
      energy: -10,
      humor: -15,
      anger: 25,
      message: "AI! ISSO É UMA CHAVE INGLESA!",
      log: "Impacto forte de ferramenta.",
      particles: "#ffc45c",
      sound: 90,
      sparks: true,
      damage: "damage-crack"
    },

    bolt: {
      effect: "hit-light",
      energy: -3,
      humor: -5,
      anger: 9,
      message: "Você está tentando desmontar minha tela?!",
      log: "Parafuso atingiu o monitor.",
      particles: "#e3e3e3",
      sound: 180,
      sparks: true,
      damage: "damage-scratch"
    },

    ball: {
      effect: "hit-heavy",
      energy: -5,
      humor: -8,
      anger: 15,
      message: "EU NÃO SOU UMA CESTA DE BASQUETE!",
      log: "Bola arremessada contra o monitor.",
      particles: "#ff9d4d",
      sound: 130,
      damage: "damage-scratch"
    },

    sponge: {
      effect: "hit-clean",
      energy: 1,
      humor: 12,
      anger: -12,
      message: "Olha só... até que ficou limpinho!",
      log: "Monitor limpo com uma esponja.",
      particles: "#a8f2ef",
      sound: 360,
      bubbles: true,
      clean: true
    },

    mug: {
      effect: "hit-coffee",
      energy: 18,
      humor: 15,
      anger: -10,
      message: "CAFÉ! AGORA ESTAMOS CONVERSANDO!",
      log: "Café entregue ao computador.",
      particles: "#c58b53",
      sound: 520,
      kindness: true
    },

    apple: {
      effect: "hit-soft",
      energy: 4,
      humor: 10,
      anger: -5,
      message: "Uma maçã! Finalmente uma alimentação decente!",
      log: "O computador recebeu uma maçã.",
      particles: "#8fce66",
      sound: 360,
      kindness: true
    },

    floppy: {
      effect: "hit-soft",
      energy: 1,
      humor: 15,
      anger: -8,
      message: "UM DISQUETE! Isso me lembra os bons tempos!",
      log: "Um disquete antigo foi apresentado.",
      particles: "#a9c7e8",
      sound: 420,
      kindness: true
    },

    duck: {
      effect: "hit-soft",
      energy: 0,
      humor: 20,
      anger: -12,
      message: "QUACK?! HAHAHA! O que é isso?!",
      log: "O patinho divertiu o computador.",
      particles: "#f9e76c",
      sound: 500,
      kindness: true
    },

    hammer: {
      effect: "hit-heavy",
      energy: -12,
      humor: -18,
      anger: 28,
      message: "VOCÊ ESTÁ TENTANDO ME DESMONTAR?!",
      log: "Martelinho atingiu o computador.",
      particles: "#ffc45c",
      sound: 85,
      sparks: true,
      damage: "damage-crack"
    },

    spray: {
      effect: "hit-clean",
      energy: 1,
      humor: 14,
      anger: -12,
      message: "Ahhh! Finalmente uma limpeza!",
      log: "O computador recebeu uma limpeza.",
      particles: "#a8f2ef",
      sound: 390,
      bubbles: true,
      clean: true
    },

    battery: {
      effect: "hit-coffee",
      energy: 20,
      humor: 10,
      anger: -8,
      message: "ENERGIA! EU ESTAVA PRECISANDO DISSO!",
      log: "Bateria nova recebida.",
      particles: "#a9e7a2",
      sound: 520,
      kindness: true,
      repair: true
    },

    boxerBlue: {
      effect: "hit-soft",
      energy: 0,
      humor: -2,
      anger: 5,
      message: "UMA CUECA AZUL?! O QUE VOCÊ ESTÁ FAZENDO?!",
      log: "Cueca boxer azul foi pendurada no computador.",
      particles: "#72baff",
      sound: 260,
      surprise: true
    },

    boxerRed: {
      effect: "hit-soft",
      energy: 0,
      humor: -3,
      anger: 7,
      message: "OUTRA CUECA?! EU NÃO TENHO LAVANDERIA!",
      log: "Cueca boxer vermelha foi pendurada no computador.",
      particles: "#ff7777",
      sound: 220,
      surprise: true
    },

    pantyPink: {
      effect: "hit-soft",
      energy: 0,
      humor: -1,
      anger: 6,
      message: "UMA CALCINHA ROSA?! ISSO É ALGUMA BRINCADEIRA?!",
      log: "Calcinha rosa foi pendurada no computador.",
      particles: "#ff9bc8",
      sound: 290,
      surprise: true
    },

    pantyPurple: {
      effect: "hit-soft",
      energy: 0,
      humor: -2,
      anger: 7,
      message: "E AGORA UMA LILÁS?! TIRE ISSO DA MINHA TELA!",
      log: "Calcinha lilás foi pendurada no computador.",
      particles: "#b995ef",
      sound: 310,
      surprise: true
    },

    braLilac: {
      effect: "hit-soft",
      energy: 0,
      humor: -2,
      anger: 6,
      message: "UM SUTIÃ?! VOCÊ PERDEU COMPLETAMENTE O JUÍZO?!",
      log: "Sutiã lilás foi pendurado no computador.",
      particles: "#c5a0ed",
      sound: 280,
      surprise: true
    },

    braTeal: {
      effect: "hit-soft",
      energy: 0,
      humor: -1,
      anger: 5,
      message: "MAIS UMA PEÇA DE ROUPA?! EU SOU UM COMPUTADOR!",
      log: "Sutiã verde-água foi pendurado no computador.",
      particles: "#6ed4c9",
      sound: 300,
      surprise: true
    }
  };

  /* ==========================================
     PENDURAR ROUPAS NO COMPUTADOR
     ========================================== */

  function hangClothing(item) {
    if (!hangingClothesLayer) {
      returnItemHome(item);
      return;
    }

    const alreadyHanging =
      hangingClothesLayer.querySelectorAll(".hanging-clothing").length;

    const column = alreadyHanging % 3;
    const row = Math.floor(alreadyHanging / 3);

    const positions = [5, 36, 67];

    const left = positions[column];
    const top = -24 + row * 27;

    item.classList.add("hanging-clothing");

    item.style.position = "absolute";
    item.style.left = `${left}%`;
    item.style.top = `${top}px`;
    item.style.right = "auto";
    item.style.bottom = "auto";
    item.style.width = "";
    item.style.height = "";
    item.style.zIndex = "35";

    item.style.transform = "";

    hangingClothesLayer.appendChild(item);

    showToast("A roupa ficou pendurada! Clique nela para retirar.");

    logEvent(`${item.title} ficou pendurada no computador.`);
  }

  function removeHangingClothing(item) {
    if (!item.classList.contains("hanging-clothing")) return;

    item.classList.remove("hanging-clothing");

    desk.appendChild(item);

    restoreItemPosition(item);

    showToast("Roupa retirada do computador.");

    logEvent(`${item.title} foi retirada do monitor.`);
  }

  /* ==========================================
     REAÇÃO AOS OBJETOS
     ========================================== */

  function handleCollision(toyName, point) {
    if (!state.power) {
      showToast("O computador está desligado.");
      return;
    }

    const toy = toys[toyName];

    if (!toy) return;

    speak(toy.message);

    changeStats(toy.energy, toy.humor, toy.anger);

    animateImpact(toy.effect);

    const position = screenPosition(point.x, point.y);

    createImpactRing(position.localX, position.localY);

    createParticles(
      position.localX,
      position.localY,
      12,
      toy.particles
    );

    if (toy.sparks) {
      createSparks(position.localX, position.localY);
    }

    if (toy.bubbles) {
      createBubbles();
    }

    /* REAÇÃO DE SURPRESA DAS ROUPAS */

    if (toy.surprise) {
      face.classList.remove("surprised-reaction");

      face.dataset.mood = "surprised";

      void face.offsetWidth;

      face.classList.add("surprised-reaction");

      setTimeout(() => {
        face.classList.remove("surprised-reaction");

        if (state.power) {
          updateMood();
        }
      }, 1500);
    }

    if (toy.damage) {
      saveDamage(toy.damage, position.x, position.y);
    }

    if (toy.clean) {
      clearStains();
      recordInteraction("repair");
    }

    if (toy.kindness) {
      recordInteraction("kindness");
    }

    if (toy.repair) {
      recordInteraction("repair");
    }

    if (toyName === "wrench" || toyName === "bolt") {
      addDirt();
    }

    beep(toy.sound, 0.13);
    logEvent(toy.log);
  }

  /* ==========================================
     ARRASTAR E SOLTAR OBJETOS
     ========================================== */

  function startDrag(event) {
    if (event.button !== 0 && event.pointerType === "mouse") return;

    const item = event.currentTarget;

    /*
      Se a peça já estiver pendurada, o primeiro
      clique a retira e devolve à mesa.
    */

    if (item.classList.contains("hanging-clothing")) {
      event.preventDefault();
      removeHangingClothing(item);
      return;
    }

    const deskRect = desk.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();

    state.dragging = {
      item,
      toy: item.dataset.toy,
      startX: event.clientX,
      startY: event.clientY,
      offsetX: event.clientX - itemRect.left,
      offsetY: event.clientY - itemRect.top,
      deskRect
    };

    item.classList.add("dragging");
    item.style.zIndex = "20";
    item.style.transform = "scale(1.15)";

    item.setPointerCapture(event.pointerId);

    event.preventDefault();
  }

  function moveDrag(event) {
    if (!state.dragging) return;

    const data = state.dragging;
    const item = data.item;

    const x = event.clientX - data.deskRect.left - data.offsetX;
    const y = event.clientY - data.deskRect.top - data.offsetY;

    item.style.left = `${x}px`;
    item.style.top = `${y}px`;
    item.style.right = "auto";
    item.style.bottom = "auto";
  }

  function endDrag(event) {
    if (!state.dragging) return;

    const data = state.dragging;
    const item = data.item;

    const isClothing = item.classList.contains("clothing-item");

    /*
      Para roupas, a área de acerto é o monitor inteiro.
      Para os demais objetos, continua sendo apenas a tela.
    */

    const targetRect = isClothing
      ? computer.getBoundingClientRect()
      : screen.getBoundingClientRect();

    const hit = pointInside(
      targetRect,
      event.clientX,
      event.clientY
    );

    const distance = Math.hypot(
      event.clientX - data.startX,
      event.clientY - data.startY
    );

    item.classList.remove("dragging");
    item.style.zIndex = "5";
    item.style.transform = "";

    if (hit && distance > 8) {
      handleCollision(data.toy, {
        x: event.clientX,
        y: event.clientY
      });

      /*
        Libera o estado antes de qualquer transferência
        ou devolução do objeto.
      */

      state.dragging = null;

      if (isClothing) {
        hangClothing(item);
      } else {
        returnItemHome(item);
      }

      return;
    } else if (distance < 8) {
      item.animate(
        [
          { rotate: "0deg" },
          { rotate: "-12deg" },
          { rotate: "10deg" },
          { rotate: "0deg" }
        ],
        { duration: 250 }
      );

      restoreItemPosition(item);
    } else {
      const deskRect = desk.getBoundingClientRect();

      const maxLeft = deskRect.width - item.offsetWidth;
      const maxTop = deskRect.height - item.offsetHeight;

      const left = Math.max(0, Math.min(maxLeft, item.offsetLeft));
      const top = Math.max(0, Math.min(maxTop, item.offsetTop));

      item.style.left = `${left}px`;
      item.style.top = `${top}px`;
      item.style.right = "auto";
      item.style.bottom = "auto";
    }

    state.dragging = null;
  }

  function restoreItemPosition(item) {
    item.style.left = "";
    item.style.top = "";
    item.style.right = "";
    item.style.bottom = "";
    item.style.transform = "";
    item.style.zIndex = "5";
    item.style.position = "";
    item.style.width = "";
    item.style.height = "";
  }

  function returnItemHome(item) {
    item.animate(
      [
        { transform: "scale(1.15)" },
        { transform: "scale(.8)" },
        { transform: "scale(1)" }
      ],
      { duration: 300 }
    );

    setTimeout(() => restoreItemPosition(item), 320);
  }

  $$(".loose-item").forEach((item) => {
    item.addEventListener("pointerdown", startDrag);
    item.addEventListener("pointermove", moveDrag);
    item.addEventListener("pointerup", endDrag);

    item.addEventListener("pointercancel", () => {
      if (state.dragging?.item === item) {
        state.dragging = null;
      }

      if (!item.classList.contains("hanging-clothing")) {
        restoreItemPosition(item);
      }
    });
  });

  /* ==========================================
     LIGAR E DESLIGAR
     ========================================== */

  powerSwitch.addEventListener("click", () => {
    state.power = !state.power;

    screen.classList.toggle("off", !state.power);
    computer.classList.toggle("computer-off", !state.power);
    powerSwitch.classList.toggle("off", !state.power);

    if (state.power) {
      $("#systemStatus").textContent = "SISTEMA OPERACIONAL";

      speak("Ah, voltou a energia. Onde estávamos?");

      updateMood();
      beep(420, 0.2, "sine");

      logEvent("Sistema ligado.");
    } else {
      $("#systemStatus").textContent = "SISTEMA DESLIGADO";

      speech.classList.remove("show");
      face.dataset.mood = "normal";

      beep(100, 0.3);

      logEvent("Sistema desligado.");
    }
  });

  /* ==========================================
     OLHOS ACOMPANHAM O CURSOR
     ========================================== */

  document.addEventListener("pointermove", (event) => {
    if (!state.power || state.dragging) return;

    $$(".eye").forEach((eye) => {
      const rect = eye.getBoundingClientRect();

      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;

      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;

      const angle = Math.atan2(dy, dx);

      const distance = Math.min(
        5,
        Math.hypot(dx, dy) / 65
      );

      const pupil = eye.querySelector(".pupil");

      pupil.style.transform =
        `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance}px)`;
    });
  });

  /* ==========================================
     PISCADAS
     ========================================== */

  function blink() {
    if (!state.power || state.sleeping) return;

    $$(".eyelid").forEach((lid) => {
      lid.style.height = "100%";
    });

    setTimeout(() => {
      $$(".eyelid").forEach((lid) => {
        lid.style.height = "";
      });
    }, 150);
  }

  setInterval(() => {
    if (Math.random() > 0.25) blink();
  }, 3200);

  /* ==========================================
     RELÓGIO
     ========================================== */

  function updateClock() {
    $("#clock").textContent =
      new Date().toLocaleTimeString("pt-BR");
  }

  updateClock();
  setInterval(updateClock, 1000);

  /* ==========================================
     COMENTÁRIOS ESPONTÂNEOS
     ========================================== */

  setInterval(() => {
    if (!state.power || state.sleeping) return;

    if (Math.random() > 0.75) {
      const comments = [
        "Está olhando o quê?",
        "Meu processador está trabalhando...",
        "Alguém poderia me trazer um café?",
        "Essa oficina precisa de uma limpeza.",
        "Não toque nos meus cabos.",
        "Eu vi isso que você fez."
      ];

      speak(comments[Math.floor(Math.random() * comments.length)], 2200);
    }

    if (Math.random() > 0.8) {
      changeStats(-1, 0, 1);
    }
  }, 11000);

  /* ==========================================
     RECUPERAÇÃO GRADUAL
     ========================================== */

  setInterval(() => {
    if (!state.power) return;

    if (state.sleeping) {
      changeStats(2, 1, -2);
    } else {
      changeStats(0.3, 0.2, -0.4);
    }
  }, 5000);

  /* ==========================================
     APARECIMENTO DOS OBJETOS ADICIONAIS
     ========================================== */

  function showNewObject() {
    if (!state.power) return;

    const hidden = $$(".extra-item:not(.available)");

    if (!hidden.length) return;

    const item = hidden[Math.floor(Math.random() * hidden.length)];

    item.classList.add("available");

    speak("Ei! O que é aquilo na mesa? Parece interessante...");

    logEvent(`Novo objeto apareceu: ${item.title}.`);
  }

  setTimeout(showNewObject, 18000);

  setInterval(() => {
    if (Math.random() < 0.55) {
      showNewObject();
    }
  }, 35000);

  /* ==========================================
     EVENTOS ALEATÓRIOS
     ========================================== */

  let eventRunning = false;

  function startEvent() {
    if (!state.power || eventRunning) return;

    eventRunning = true;

    const events = [
      powerGlitch,
      lightningEvent,
      mysteriousMessage,
      mouseVisitor,
      strangeSignal
    ];

    const event = events[Math.floor(Math.random() * events.length)];

    event();

    setTimeout(() => {
      eventRunning = false;
    }, 12000);
  }

  function powerGlitch() {
    if (!eventOverlay) return;

    speak("Opa... acho que a energia está falhando!", 2500);

    eventOverlay.classList.add("blackout");
    screen.classList.add("off");

    setTimeout(() => {
      screen.classList.remove("off");
      eventOverlay.classList.remove("blackout");

      speak("Ufa! Foi só uma oscilação.");
      logEvent("Oscilação elétrica detectada.");
    }, 1800);
  }

  function lightningEvent() {
    if (workshop) {
      workshop.classList.add("lightning-event");

      setTimeout(() => {
        workshop.classList.remove("lightning-event");
      }, 900);
    }

    speak("AAAAH! QUE TROVÃO FOI ESSE?!", 2500);

    logEvent("Tempestade detectada na oficina.");
  }

  function mysteriousMessage() {
    const messages = [
      "Tem alguém aí além de nós dois?",
      "Recebi um sinal estranho...",
      "Você também ouviu esse barulho?",
      "Acho que alguém está tentando acessar meu sistema.",
      "Não gostei desse ruído..."
    ];

    speak(messages[Math.floor(Math.random() * messages.length)]);

    logEvent("Mensagem misteriosa recebida.");
  }

  function mouseVisitor() {
    const mouse = document.createElement("div");

    mouse.textContent = "🐭";

    Object.assign(mouse.style, {
      position: "absolute",
      left: "-50px",
      bottom: "100px",
      zIndex: "15",
      fontSize: "28px",
      pointerEvents: "none",
      transition: "left 4s linear"
    });

    desk.appendChild(mouse);

    requestAnimationFrame(() => {
      mouse.style.left = "calc(100% + 50px)";
    });

    speak("UM RATO! TIRE ESSE BICHO DA MINHA MESA!", 3000);

    setTimeout(() => mouse.remove(), 4500);

    logEvent("Um visitante inesperado apareceu.");
  }

  function strangeSignal() {
    speak("SINAL DESCONHECIDO DETECTADO...", 3000);

    const status = $("#systemStatus");

    if (status) {
      const previous = status.textContent;

      status.textContent = "SIGNAL ERROR 0x1987";

      setTimeout(() => {
        status.textContent = previous;
      }, 3500);
    }

    logEvent("Sinal desconhecido detectado.");
  }

  setInterval(() => {
    if (Math.random() < 0.28) {
      startEvent();
    }
  }, 45000);

  /* ==========================================
     COMPORTAMENTO QUANDO VOCÊ SE AUSENTA
     ========================================== */

  let idleTimer = Date.now();

  function resetIdleTimer() {
    idleTimer = Date.now();
  }

  document.addEventListener("pointerdown", resetIdleTimer);
  document.addEventListener("keydown", resetIdleTimer);

  setInterval(() => {
    if (!state.power || state.sleeping) return;

    const idleSeconds = (Date.now() - idleTimer) / 1000;

    if (idleSeconds > 50 && Math.random() < 0.35) {
      const comments = [
        "Você ainda está aí?",
        "Está muito quieto por aqui...",
        "Ei! Não me abandone!",
        "Será que você foi buscar café?",
        "Estou começando a ficar entediado."
      ];

      speak(comments[Math.floor(Math.random() * comments.length)]);

      idleTimer = Date.now();
    }
  }, 12000);

  /* ==========================================
     AQUECIMENTO POR DANOS
     ========================================== */

  const damageObserver = new MutationObserver(() => {
    const cracks = $$(".damage-crack").length;

    computer.classList.toggle("overheated", cracks >= 5);
  });

  if (damageLayer) {
    damageObserver.observe(damageLayer, {
      childList: true
    });
  }

  /* ==========================================
     RETORNO DO VISITANTE
     ========================================== */

  const previousVisit = memory.lastVisit;
  const visitDuration = Date.now() - previousVisit;

  if (memory.interactions > 0) {
    setTimeout(() => {
      if (!state.power) return;

      if (visitDuration > 3600000) {
        speak("Você voltou! Já estava sentindo sua falta.");
      } else {
        speak("Ah, você voltou. Vamos continuar?");
      }
    }, 2500);
  }

  memory.lastVisit = Date.now();
  saveMemory();

  /* ==========================================
     CONSULTA DO RELACIONAMENTO
     ========================================== */

  window.getComputerRelationship = () => ({
    level: memory.relationship,
    interactions: memory.interactions,
    kindness: memory.kindness,
    aggression: memory.aggression,
    coffee: memory.coffee,
    repairs: memory.repairs,
    damageCount: memory.damage.length
  });

  /* ==========================================
     INICIALIZAÇÃO
     ========================================== */

  updateStats();
  updateMood();

  setTimeout(() => {
    if (memory.interactions === 0) {
      speak("Olá! Seja bem-vindo à minha oficina.");
    }
  }, 1000);

  logEvent("Sistema inicializado.");
  logEvent(`Relacionamento atual: ${memory.relationship}.`);

  /* ==========================================
     REAÇÕES INTERATIVAS — ESTILO ARCADE
     ========================================== */

  let faceReactionTimer = null;
  let faceGestureStart = null;

  const faceReactions = {
    nose: {
      mood: "surprised",
      className: "reaction-nose",
      message: "ATCHIM!! EI! NÃO CUTUCA MEU NARIZ!",
      energy: -1, humor: -3, anger: 8,
      sound: 180, effect: "💨"
    },
    eyes: {
      mood: "surprised",
      className: "reaction-eyes",
      message: "AAAAH! NÃO FIQUE MEXENDO NOS MEUS OLHOS!",
      energy: -1, humor: -5, anger: 12,
      sound: 420, effect: "😵"
    },
    forehead: {
      mood: "angry",
      className: "reaction-forehead",
      message: "VOCÊ ACERTOU MEU PROCESSADOR!",
      energy: -2, humor: -8, anger: 16,
      sound: 100, effect: "💢"
    },
    cheek: {
      mood: "angry",
      className: "reaction-cheek",
      message: "SOLTA MINHAS BOCHECHAS, SEU MALUCO!",
      energy: -1, humor: -5, anger: 10,
      sound: 150, effect: "😡"
    },
    mouth: {
      mood: "surprised",
      className: "reaction-mouth",
      message: "EI! MINHA BOCA NÃO É BOTÃO!",
      energy: -1, humor: -4, anger: 9,
      sound: 260, effect: "😝"
    },
    pullLeft: {
      mood: "angry",
      className: "reaction-pull-left",
      message: "AI! NÃO PUXA MINHA CARCAÇA! EU NÃO SOU SANFONA!",
      energy: -2, humor: -8, anger: 17,
      sound: 110, effect: "💥"
    },
    pullRight: {
      mood: "angry",
      className: "reaction-pull-right",
      message: "PARE DE ME PUXAR! VOU FICAR TODO TORTO!",
      energy: -2, humor: -8, anger: 17,
      sound: 110, effect: "💥"
    }
  };

  const faceReactionClasses = Object.values(faceReactions)
    .map((reaction) => reaction.className);

  function getFaceRegion(clientX, clientY) {
    const rect = face.getBoundingClientRect();
    const x = (clientX - rect.left) / Math.max(rect.width, 1);
    const y = (clientY - rect.top) / Math.max(rect.height, 1);

    if (y < 0.25) return "forehead";
    if (y < 0.56) return "eyes";
    if (y < 0.72 && x > 0.32 && x < 0.68) return "nose";
    if (y > 0.70) return "mouth";
    return "cheek";
  }

  function triggerFaceReaction(type) {
    if (!ensurePower() || state.sleeping) return;

    const reaction = faceReactions[type];
    if (!reaction) return;

    face.classList.remove(...faceReactionClasses, "surprised-reaction");
    void face.offsetWidth;
    face.classList.add(reaction.className);
    face.dataset.mood = reaction.mood;

    speak(reaction.message, 2600);
    changeStats(reaction.energy, reaction.humor, reaction.anger);
    face.dataset.mood = reaction.mood;

    const faceRect = face.getBoundingClientRect();
    const screenRect = screen.getBoundingClientRect();
    const effectX = faceRect.left - screenRect.left + faceRect.width / 2;
    const effectY = faceRect.top - screenRect.top + faceRect.height / 2;

    createParticles(
      effectX,
      effectY,
      8,
      type === "nose" ? "#b8edff" : "#ff7777"
    );

    createImpactRing(effectX, effectY);
    beep(reaction.sound, 0.16);
    recordInteraction("aggression");
    logEvent(`O rosto foi provocado: ${type}.`);

    clearTimeout(faceReactionTimer);

    faceReactionTimer = setTimeout(() => {
      face.classList.remove(reaction.className);
      updateMood();
    }, 1200);
  }

  face.addEventListener("pointerdown", (event) => {
    if (!state.power || state.sleeping) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;

    faceGestureStart = {
      x: event.clientX,
      y: event.clientY,
      time: Date.now()
    };
  });

  face.addEventListener("pointerup", (event) => {
    if (!faceGestureStart) return;

    const dx = event.clientX - faceGestureStart.x;
    const dy = event.clientY - faceGestureStart.y;
    const distance = Math.hypot(dx, dy);
    const elapsed = Date.now() - faceGestureStart.time;
    const start = faceGestureStart;

    faceGestureStart = null;

    if (!state.power || state.sleeping) return;

    if (distance > 28 && Math.abs(dx) > Math.abs(dy)) {
      triggerFaceReaction(dx < 0 ? "pullLeft" : "pullRight");
    } else if (distance < 22 && elapsed < 900) {
      triggerFaceReaction(getFaceRegion(start.x, start.y));
    }
  });

  face.addEventListener("pointercancel", () => {
    faceGestureStart = null;
  });

  /* ==========================================
     EDIÇÃO NATALINA — neve e comentários sazonais
     ========================================== */

  const snowLayer = $("#snowLayer");
  const reducedMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function createSnowflake() {
    if (!snowLayer || reducedMotion) return;

    const flake = document.createElement("span");
    const symbols = ["❄", "❅", "❆", "·", "✦"];
    const size = 7 + Math.random() * 13;
    const duration = 7 + Math.random() * 8;

    flake.className = "snowflake";
    flake.textContent = symbols[Math.floor(Math.random() * symbols.length)];
    flake.style.left = `${Math.random() * 100}%`;
    flake.style.fontSize = `${size}px`;
    flake.style.setProperty("--fall-duration", `${duration}s`);
    flake.style.setProperty("--drift", `${Math.random() * 110 - 55}px`);
    flake.style.setProperty("--flake-opacity", `${0.35 + Math.random() * 0.55}`);

    snowLayer.appendChild(flake);
    setTimeout(() => flake.remove(), duration * 1000 + 300);
  }

  if (snowLayer && !reducedMotion) {
    for (let i = 0; i < 18; i++) {
      setTimeout(createSnowflake, i * 180);
    }

    setInterval(createSnowflake, 420);
  }

  const christmasComments = [
    "Ho ho... não, não vou fazer essa risada. Sou um computador sério!",
    "Você trouxe meu presente? Aceito café, de preferência.",
    "Essas luzinhas estão consumindo minha pouca energia... mas ficaram bonitas.",
    "Feliz Natal! E não embrulhe meus cabos de novo!",
    "Será que o Papai Noel também trabalha com manutenção de computadores?",
    "Eu pedi uma placa de vídeo nova. Vamos ver se o bom velhinho entende de hardware.",
    "A árvore está bonita. Só não coloque enfeites nas minhas antenas!",
    "Natal, café e uma oficina sem clientes barulhentos. Quase perfeito."
  ];

  setInterval(() => {
    if (!state.power || state.sleeping) return;

    if (Math.random() < 0.38) {
      speak(
        christmasComments[
          Math.floor(Math.random() * christmasComments.length)
        ],
        2800
      );
    }
  }, 26000);

  logEvent("Decoração natalina ativada. Boas festas!");

})();
