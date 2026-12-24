
(() => {
  "use strict";

  const GAME_KEY = "chataTronic_customization_v1";
  const computer = document.querySelector("#computer");
  const workshop = document.querySelector(".workshop");
  const originalFace = document.querySelector("#face");

  if (!computer || !workshop || !originalFace) return;

  const palettes = {
    classic: { name: "Bege clássico", shell: "#b6b9b4", edge: "#595d58", bezel: "#424641", screen: "#7399a8" },
    blue: { name: "Azul retrô", shell: "#79a9c5", edge: "#345b75", bezel: "#263f50", screen: "#7bb7cf" },
    pink: { name: "Rosa arcade", shell: "#d99bb5", edge: "#8f536e", bezel: "#543748", screen: "#b982a7" },
    green: { name: "Verde menta", shell: "#9fc4a5", edge: "#52795c", bezel: "#304a37", screen: "#78a99a" },
    red: { name: "Vermelho turbo", shell: "#c76e62", edge: "#793d38", bezel: "#482a28", screen: "#b87b72" },
    black: { name: "Preto noturno", shell: "#555b62", edge: "#252a30", bezel: "#171b20", screen: "#667d91" },
    purple: { name: "Roxo cósmico", shell: "#a99acb", edge: "#665681", bezel: "#3c3152", screen: "#8e83b8" },
    yellow: { name: "Amarelo solar", shell: "#dfc477", edge: "#927b3e", bezel: "#51452c", screen: "#8aa9a0" }
  };

  const defaults = {
    name: "Chata-Tronic",
    shell: "classic",
    eyes: "original",
    mouth: "original",
    accessory: "none",
    antennas: true
  };

  let saved = {};

  try {
    saved = JSON.parse(localStorage.getItem(GAME_KEY)) || {};
  } catch {}

  let config = { ...defaults, ...saved };

  const style = document.createElement("style");

  style.textContent = `
    body.customizer-open {
      overflow: hidden;
    }

    body.customizer-open .workshop {
      visibility: hidden;
    }

    .character-customizer {
      position: fixed;
      inset: 0;
      z-index: 99999;
      display: grid;
      place-items: center;
      padding: 22px;
      overflow-y: auto;
      background: radial-gradient(circle at 50% 20%, #53616a 0%, #252d34 58%, #11171d 100%);
      color: #f4ead8;
      font-family: "Courier New", monospace;
    }

    .customizer-shell {
      width: min(1050px, 100%);
      border: 3px solid #8c806b;
      border-radius: 14px;
      background: linear-gradient(145deg, #39352f, #1b1a18);
      box-shadow: 0 25px 80px #000b, inset 0 1px #ffffff24;
      overflow: hidden;
    }

    .customizer-header {
      padding: 19px 24px 15px;
      text-align: center;
      background: linear-gradient(180deg, #514638, #302a23);
      border-bottom: 2px solid #887657;
    }

    .customizer-header h1 {
      margin: 0;
      font-size: clamp(20px, 3vw, 30px);
      letter-spacing: 2px;
      color: #f6d994;
      text-shadow: 0 2px #382b1a;
    }

    .customizer-header p {
      margin: 8px 0 0;
      color: #d0c2a8;
      font-size: 12px;
    }

    .customizer-content {
      display: grid;
      grid-template-columns: minmax(300px, 1fr) minmax(320px, 1.1fr);
      gap: 22px;
      padding: 22px;
    }

    .customizer-preview-panel,
    .customizer-options {
      min-width: 0;
      border: 1px solid #70634f;
      border-radius: 10px;
      background: #171b1d;
      box-shadow: inset 0 0 25px #0008;
    }

    .customizer-section-title {
      padding: 12px 15px;
      border-bottom: 1px solid #554b3d;
      color: #f3d58e;
      font-weight: bold;
      font-size: 12px;
      letter-spacing: 1.5px;
    }

    .customizer-preview-stage {
      min-height: 390px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 42px 10px 10px;
      overflow: hidden;
      background: radial-gradient(ellipse at 50% 55%, #536a70 0%, #29383e 55%, #182126 100%);
    }

    .customizer-preview-monitor {
      width: 430px !important;
      max-width: none !important;
      margin: 0 !important;
      flex: 0 0 auto !important;
      transform: scale(.72);
      transform-origin: center center;
      pointer-events: none;
    }

    .customizer-preview-monitor .hanging-clothes-layer {
      display: none;
    }

    .customizer-preview-monitor .screen {
      height: 225px;
    }

    .customizer-preview-monitor .speech {
      display: none;
    }

    .customizer-preview-caption {
      padding: 0 14px 15px;
      text-align: center;
      color: #aebbb8;
      font-size: 10px;
    }

    .customizer-options {
      padding-bottom: 15px;
    }

    .customizer-group {
      padding: 13px 15px 2px;
    }

    .customizer-group label.group-label {
      display: block;
      margin-bottom: 9px;
      color: #e9d7b7;
      font-size: 11px;
      font-weight: bold;
      letter-spacing: 1px;
    }

    .customizer-swatches {
      display: flex;
      flex-wrap: wrap;
      gap: 9px;
    }

    .customizer-swatch {
      width: 34px;
      height: 34px;
      border: 2px solid #a99b83;
      border-radius: 50%;
      cursor: pointer;
      box-shadow: 0 2px 5px #0009;
      position: relative;
    }

    .customizer-swatch[aria-pressed="true"] {
      outline: 2px solid #f6d994;
      outline-offset: 3px;
    }

    .customizer-swatch[aria-pressed="true"]::after {
      content: "✓";
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      color: white;
      font-weight: bold;
      text-shadow: 0 1px 4px #000;
    }

    .customizer-choice-row {
      display: flex;
      flex-wrap: wrap;
      gap: 7px;
    }

    .customizer-choice {
      border: 1px solid #766b59;
      border-radius: 6px;
      padding: 8px 10px;
      background: linear-gradient(#49443c, #2c2924);
      color: #e8dfd0;
      font: 11px "Courier New", monospace;
      cursor: pointer;
    }

    .customizer-choice[aria-pressed="true"] {
      border-color: #f0ce82;
      background: linear-gradient(#75603b, #4c3c25);
      color: #fff2cf;
      box-shadow: 0 0 0 1px #d9b66b inset;
    }

    .customizer-name {
      width: 100%;
      border: 1px solid #756954;
      border-radius: 6px;
      padding: 10px 11px;
      background: #101416;
      color: #f6e9ce;
      font: 13px "Courier New", monospace;
      outline: none;
    }

    .customizer-name:focus {
      border-color: #e8c77f;
      box-shadow: 0 0 0 2px #e8c77f33;
    }

    .customizer-toggle {
      display: flex;
      align-items: center;
      gap: 9px;
      color: #e8dfd0;
      font-size: 11px;
      cursor: pointer;
    }

    .customizer-toggle input {
      accent-color: #d5ae61;
      width: 16px;
      height: 16px;
    }

    .customizer-actions {
      display: flex;
      flex-wrap: wrap;
      justify-content: center;
      gap: 10px;
      padding: 0 22px 22px;
    }

    .customizer-action {
      min-width: 145px;
      padding: 12px 17px;
      border: 2px solid #8c7957;
      border-radius: 7px;
      background: linear-gradient(#62543e, #3b3023);
      color: #f5e8ca;
      font: bold 12px "Courier New", monospace;
      cursor: pointer;
      box-shadow: 0 4px 0 #17130e;
      transition: transform .12s, filter .12s;
    }

    .customizer-action:hover {
      filter: brightness(1.2);
      transform: translateY(-2px);
    }

    .customizer-action:active {
      transform: translateY(2px);
      box-shadow: 0 1px 0 #17130e;
    }

    .customizer-action.primary {
      border-color: #e2c477;
      background: linear-gradient(#d9b86d, #98723b);
      color: #21190e;
      font-size: 14px;
    }

    .customizer-footer {
      padding: 0 15px 15px;
      text-align: center;
      color: #8e948f;
      font-size: 9px;
    }

    .customizer-accessory {
      position: absolute;
      z-index: 12;
      left: 50%;
      top: -12px;
      transform: translateX(-50%);
      font-size: 42px;
      line-height: 1;
      filter: drop-shadow(0 3px 2px #0009);
      pointer-events: none;
    }

    .face[data-custom-eyes="round"] .eye {
      border-radius: 50%;
      height: 56px;
      width: 56px;
    }

    .face[data-custom-eyes="sleepy"] .eyelid {
      height: 68%;
    }

    .face[data-custom-eyes="sleepy"] .eye {
      border-radius: 8px 8px 20px 20px;
    }

    .face[data-custom-eyes="pixel"] .eye {
      border-radius: 2px;
    }

    .face[data-custom-eyes="pixel"] .pupil {
      width: 22px;
      height: 22px;
      image-rendering: pixelated;
    }

    .face[data-custom-mouth="smile"] .mouth {
      height: 22px;
      border-top: 0;
      border-bottom: 6px solid #11181c;
      border-radius: 0 0 50% 50%;
    }

    .face[data-custom-mouth="grumpy"] .mouth {
      width: 58px;
      height: 12px;
      border-top: 0;
      border-bottom: 6px solid #11181c;
      border-radius: 0 0 50% 50%;
    }

    .face[data-custom-mouth="open"] .mouth {
      width: 30px;
      height: 28px;
      border: 5px solid #11181c;
      border-radius: 50%;
      background: #6b2630;
    }

    .monitor.customizer-no-antennas .antennas {
      display: none;
    }

    @media (max-width: 760px) {
      .customizer-content {
        grid-template-columns: 1fr;
        padding: 13px;
        gap: 13px;
      }

      .customizer-preview-stage {
        min-height: 330px;
      }

      .customizer-preview-monitor {
        transform: scale(.62);
      }

      .customizer-header {
        padding: 15px 12px;
      }

      .customizer-header p {
        font-size: 10px;
      }

      .customizer-actions {
        padding: 0 13px 17px;
      }
    }

    @media (max-width: 420px) {
      .character-customizer {
        padding: 8px;
      }

      .customizer-preview-stage {
        min-height: 285px;
      }

      .customizer-preview-monitor {
        transform: scale(.52);
      }

      .customizer-group {
        padding-left: 11px;
        padding-right: 11px;
      }

      .customizer-action {
        flex: 1 1 130px;
      }
    }
  `;

  document.head.appendChild(style);

  const overlay = document.createElement("section");

  overlay.className = "character-customizer";
  overlay.setAttribute("aria-label", "Personalização do personagem");

  overlay.innerHTML = `
    <div class="customizer-shell">
      <header class="customizer-header">
        <h1>MONTE SEU COMPUTADOR!</h1>
        <p>Personalize seu companheiro rabugento antes de entrar na oficina.</p>
      </header>

      <div class="customizer-content">
        <section class="customizer-preview-panel">
          <div class="customizer-section-title">
            PRÉ-VISUALIZAÇÃO AO VIVO
          </div>

          <div class="customizer-preview-stage" id="customizerPreview"></div>

          <div class="customizer-preview-caption" id="customizerCaption">
            Seu novo parceiro está esperando...
          </div>
        </section>

        <section class="customizer-options">
          <div class="customizer-section-title">
            PERSONALIZE A APARÊNCIA
          </div>

          <div class="customizer-group">
            <label class="group-label" for="customizerName">
              NOME DO COMPUTADOR
            </label>

            <input
              class="customizer-name"
              id="customizerName"
              maxlength="22"
              value="Chata-Tronic"
              placeholder="Dê um nome ao personagem"
            >
          </div>

          <div class="customizer-group">
            <span class="group-label">COR DO GABINETE</span>
            <div class="customizer-swatches" id="customizerColors"></div>
          </div>

          <div class="customizer-group">
            <span class="group-label">FORMATO DOS OLHOS</span>

            <div class="customizer-choice-row" data-setting="eyes">
              <button class="customizer-choice" data-value="original">Clássicos</button>
              <button class="customizer-choice" data-value="round">Redondos</button>
              <button class="customizer-choice" data-value="sleepy">Sonolentos</button>
              <button class="customizer-choice" data-value="pixel">Pixelados</button>
            </div>
          </div>

          <div class="customizer-group">
            <span class="group-label">EXPRESSÃO DA BOCA</span>

            <div class="customizer-choice-row" data-setting="mouth">
              <button class="customizer-choice" data-value="original">Rabugenta</button>
              <button class="customizer-choice" data-value="smile">Sorridente</button>
              <button class="customizer-choice" data-value="grumpy">Em bico</button>
              <button class="customizer-choice" data-value="open">Surpresa</button>
            </div>
          </div>

          <div class="customizer-group">
            <span class="group-label">ACESSÓRIO</span>

            <div class="customizer-choice-row" data-setting="accessory">
              <button class="customizer-choice" data-value="none">Nenhum</button>
              <button class="customizer-choice" data-value="glasses">🤓 Óculos</button>
              <button class="customizer-choice" data-value="cap">🧢 Boné</button>
              <button class="customizer-choice" data-value="crown">👑 Coroa</button>
              <button class="customizer-choice" data-value="party">🎉 Festa</button>
            </div>
          </div>

          <div class="customizer-group">
            <label class="customizer-toggle">
              <input type="checkbox" id="customizerAntennas" checked>
              Manter as antenas
            </label>
          </div>
        </section>
      </div>

      <div class="customizer-actions">
        <button class="customizer-action" id="customizerRandom">
          🎲 Aleatório
        </button>

        <button class="customizer-action" id="customizerReset">
          ↺ Restaurar original
        </button>

        <button class="customizer-action primary" id="customizerStart">
          COMEÇAR A JOGAR ▶
        </button>
      </div>

      <div class="customizer-footer">
        SUAS ESCOLHAS FICAM SALVAS NESTE NAVEGADOR
      </div>
    </div>
  `;

  document.body.appendChild(overlay);
  document.body.classList.add("customizer-open");

  const previewHost = overlay.querySelector("#customizerPreview");
  const preview = computer.cloneNode(true);

  preview.removeAttribute("id");
  preview.classList.add("customizer-preview-monitor");

  preview.querySelectorAll("[id]").forEach((node) => {
    node.removeAttribute("id");
  });

  preview.querySelectorAll("button").forEach((node) => {
    node.disabled = true;
  });

  previewHost.appendChild(preview);

  const previewFace = preview.querySelector(".face");
  const caption = overlay.querySelector("#customizerCaption");
  const colorHost = overlay.querySelector("#customizerColors");

  Object.entries(palettes).forEach(([key, palette]) => {
    const button = document.createElement("button");

    button.className = "customizer-swatch";
    button.type = "button";
    button.title = palette.name;
    button.setAttribute("aria-label", palette.name);
    button.dataset.value = key;
    button.style.background =
      `linear-gradient(135deg, ${palette.shell}, ${palette.edge})`;

    colorHost.appendChild(button);
  });

  function setAccessory(face, accessory) {
    face.querySelectorAll(".customizer-accessory").forEach((node) => {
      node.remove();
    });

    const symbols = {
      glasses: "🤓",
      cap: "🧢",
      crown: "👑",
      party: "🎉"
    };

    if (!symbols[accessory]) return;

    const item = document.createElement("span");

    item.className = "customizer-accessory";
    item.textContent = symbols[accessory];

    face.appendChild(item);
  }

  function paint(targetComputer, targetFace, data) {
    const palette = palettes[data.shell] || palettes.classic;

    targetComputer.style.background =
      `linear-gradient(160deg, ${palette.shell} 0%, ${palette.shell} 55%, ${palette.edge} 100%)`;

    targetComputer.style.borderColor = palette.edge;

    const bezel = targetComputer.querySelector(".screen-bezel");

    if (bezel) {
      bezel.style.background =
        `linear-gradient(145deg, ${palette.bezel}, #171b1d)`;
    }

    const display = targetComputer.querySelector(".screen");

    if (display) {
      display.style.background =
        `radial-gradient(circle at 50% 45%, ${palette.screen} 0%, ${palette.bezel} 100%)`;
    }

    targetComputer.classList.toggle(
      "customizer-no-antennas",
      !data.antennas
    );

    targetFace.dataset.customEyes = data.eyes;
    targetFace.dataset.customMouth = data.mouth;

    setAccessory(targetFace, data.accessory);
  }

  function save() {
    try {
      localStorage.setItem(GAME_KEY, JSON.stringify(config));
    } catch {}
  }

  function render() {
    paint(preview, previewFace, config);
    paint(computer, originalFace, config);

    overlay.querySelector("#customizerName").value = config.name;
    overlay.querySelector("#customizerAntennas").checked = config.antennas;

    colorHost.querySelectorAll("button").forEach((button) => {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.value === config.shell)
      );
    });

    overlay.querySelectorAll("[data-setting]").forEach((group) => {
      group.querySelectorAll("button").forEach((button) => {
        button.setAttribute(
          "aria-pressed",
          String(button.dataset.value === config[group.dataset.setting])
        );
      });
    });

    caption.textContent =
      `${config.name || "Computador sem nome"} • ${palettes[config.shell].name}`;

    save();
  }

  colorHost.addEventListener("click", (event) => {
    const button = event.target.closest("button[data-value]");

    if (!button) return;

    config.shell = button.dataset.value;
    render();
  });

  overlay.querySelectorAll("[data-setting]").forEach((group) => {
    group.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-value]");

      if (!button) return;

      config[group.dataset.setting] = button.dataset.value;
      render();
    });
  });

  overlay.querySelector("#customizerName").addEventListener("input", (event) => {
    config.name = event.target.value.trim().slice(0, 22) || "Chata-Tronic";
    render();
  });

  overlay.querySelector("#customizerAntennas").addEventListener("change", (event) => {
    config.antennas = event.target.checked;
    render();
  });

  overlay.querySelector("#customizerRandom").addEventListener("click", () => {
    const pick = (items) => items[Math.floor(Math.random() * items.length)];

    config = {
      name: pick([
        "Chata-Tronic",
        "Bit Rabugento",
        "Dona CPU",
        "Tico-Tec",
        "Mega Mau-Humor"
      ]),
      shell: pick(Object.keys(palettes)),
      eyes: pick(["original", "round", "sleepy", "pixel"]),
      mouth: pick(["original", "smile", "grumpy", "open"]),
      accessory: pick(["none", "glasses", "cap", "crown", "party"]),
      antennas: Math.random() > .2
    };

    render();
  });

  overlay.querySelector("#customizerReset").addEventListener("click", () => {
    config = { ...defaults };
    render();
  });

  overlay.querySelector("#customizerStart").addEventListener("click", () => {
    const brand = computer.querySelector(".monitor-brand");

    if (brand) {
      brand.textContent = config.name.toUpperCase();
    }

    save();

    overlay.remove();
    document.body.classList.remove("customizer-open");
    workshop.style.visibility = "visible";

    const speech = document.querySelector("#speech");

    if (speech) {
      speech.textContent =
        `Olá! Eu sou ${config.name}. Não encoste nas minhas coisas...`;

      speech.classList.add("show");

      setTimeout(() => {
        speech.classList.remove("show");
      }, 3200);
    }
  });

  render();
})();
