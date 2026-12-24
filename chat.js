
(() => {
  "use strict";

  const API_URL = "COLOQUE_A_URL_DO_BACKEND_AQUI/api/chat";

  const $ = (selector) => document.querySelector(selector);

  const messagesElement = $("#messages");
  const form = $("#chatForm");
  const input = $("#messageInput");
  const sendButton = $("#sendButton");
  const typingIndicator = $("#typingIndicator");
  const clearButton = $("#clearChat");
  const connectionStatus = $("#connectionStatus");
  const machineStatus = $(".machine-status");
  const characterStatus = $("#characterStatus");
  const characterCounter = $("#characterCounter");

  const memory = window.RabugentMemory;

  const welcomeMessage =
    "Ah, ótimo... mais alguém querendo conversar comigo.\n\n" +
    "Bem, já que você apareceu, pode falar. Mas não espere que eu seja simpático o tempo todo. Meus circuitos têm uma reputação a zelar!";

  let conversation = memory.load();
  let sending = false;

  /* ==========================================
     INICIALIZAÇÃO
     ========================================== */

  if (!conversation.length) {
    conversation = [
      {
        role: "assistant",
        content: welcomeMessage
      }
    ];

    memory.save(conversation);
  }

  renderConversation();
  updateConnectionStatus(false);

  /* ==========================================
     HORÁRIO
     ========================================== */

  function getTime() {
    return new Date().toLocaleTimeString("pt-BR", {
      hour: "2-digit",
      minute: "2-digit"
    });
  }

  /* ==========================================
     STATUS
     ========================================== */

  function updateConnectionStatus(connected, error = false) {
    machineStatus.classList.remove("connected", "error");

    if (connected) {
      machineStatus.classList.add("connected");
      connectionStatus.textContent = "CONEXÃO ATIVA";
      characterStatus.textContent = "Pronto para reclamar...";
      return;
    }

    if (error) {
      machineStatus.classList.add("error");
      connectionStatus.textContent = "FALHA NA COMUNICAÇÃO";
      characterStatus.textContent = "Meus circuitos estão confusos.";
      return;
    }

    connectionStatus.textContent = "AGUARDANDO CONEXÃO";
  }

  /* ==========================================
     CRIAR MENSAGEM
     ========================================== */

  function appendMessage(role, content, time = getTime()) {
    const wrapper = document.createElement("div");

    wrapper.className =
      role === "user"
        ? "message user-message"
        : "message assistant-message";

    const avatar = document.createElement("div");
    avatar.className = "message-avatar";
    avatar.textContent = role === "user" ? "👤" : "🤖";

    const messageContent = document.createElement("div");
    messageContent.className = "message-content";

    const author = document.createElement("span");
    author.className = "message-author";
    author.textContent =
      role === "user" ? "VOCÊ" : "RABUGENTOS";

    const bubble = document.createElement("div");
    bubble.className = "message-bubble";

    // textContent impede que mensagens sejam interpretadas como HTML.
    bubble.textContent = content;

    const timestamp = document.createElement("time");
    timestamp.className = "message-time";
    timestamp.textContent = time;

    messageContent.append(
      author,
      bubble,
      timestamp
    );

    wrapper.append(
      avatar,
      messageContent
    );

    messagesElement.appendChild(wrapper);

    messagesElement.scrollTop = messagesElement.scrollHeight;
  }

  function renderConversation() {
    messagesElement.innerHTML = "";

    conversation.forEach((message) => {
      appendMessage(message.role, message.content);
    });
  }

  /* ==========================================
     INDICADOR DE DIGITAÇÃO
     ========================================== */

  function showTyping(show) {
    typingIndicator.hidden = !show;

    characterStatus.textContent = show
      ? "Estou pensando... não me apresse."
      : "Pronto para reclamar...";
  }

  /* ==========================================
     CONTROLE DO CAMPO
     ========================================== */

  function updateCounter() {
    characterCounter.textContent =
      `${input.value.length} / 2000`;
  }

  function resizeInput() {
    input.style.height = "auto";

    input.style.height =
      Math.min(input.scrollHeight, 130) + "px";
  }

  input.addEventListener("input", () => {
    updateCounter();
    resizeInput();
  });

  input.addEventListener("keydown", (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.isComposing
    ) {
      event.preventDefault();
      form.requestSubmit();
    }
  });

  /* ==========================================
     ENVIAR MENSAGEM
     ========================================== */

  async function sendMessage(message) {
    if (sending) return;

    const text = message.trim();

    if (!text) return;

    if (text.length > 2000) {
      alert("Sua mensagem é muito longa.");
      return;
    }

    sending = true;

    input.value = "";
    updateCounter();
    resizeInput();

    conversation.push({
      role: "user",
      content: text
    });

    memory.save(conversation);

    appendMessage("user", text);

    sendButton.disabled = true;
    input.disabled = true;

    showTyping(true);

    try {
      if (
        !API_URL ||
        API_URL.includes("COLOQUE_A_URL")
      ) {
        throw new Error(
          "O endereço do servidor ainda não foi configurado."
        );
      }

      const response = await fetch(API_URL, {
        method: "POST",

        headers: {
          "Content-Type": "application/json"
        },

        body: JSON.stringify({
          messages: conversation.slice(-16)
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.error || "O servidor não conseguiu responder."
        );
      }

      if (
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error("O computador não enviou uma resposta.");
      }

      conversation.push({
        role: "assistant",
        content: data.reply
      });

      conversation = conversation.slice(-100);

      memory.save(conversation);

      appendMessage("assistant", data.reply);

      updateConnectionStatus(true);

    } catch (error) {
      console.error("Erro no chat:", error);

      const errorMessage =
        "Pelos meus circuitos! Não consegui estabelecer comunicação com o servidor. " +
        "Verifique a conexão e a configuração do sistema. (" +
        error.message +
        ")";

      conversation.push({
        role: "assistant",
        content: errorMessage
      });

      memory.save(conversation);

      appendMessage("assistant", errorMessage);

      updateConnectionStatus(false, true);

    } finally {
      sending = false;

      showTyping(false);

      sendButton.disabled = false;
      input.disabled = false;

      input.focus();
    }
  }

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(input.value);
  });

  /* ==========================================
     LIMPAR CONVERSA
     ========================================== */

  clearButton.addEventListener("click", () => {
    if (sending) return;

    const confirmed = window.confirm(
      "Deseja apagar o histórico desta conversa?"
    );

    if (!confirmed) return;

    memory.clear();

    conversation = [
      {
        role: "assistant",
        content: welcomeMessage
      }
    ];

    memory.save(conversation);

    renderConversation();

    updateConnectionStatus(false);
    input.focus();
  });

  updateCounter();

})();
