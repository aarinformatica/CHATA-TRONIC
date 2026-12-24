
(() => {
  "use strict";

  const STORAGE_KEY = "rabugentos_chat_memory_v1";
  const MAX_MESSAGES = 100;

  function load() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);

      if (!saved) return [];

      const parsed = JSON.parse(saved);

      if (!Array.isArray(parsed)) return [];

      return parsed
        .filter((item) =>
          item &&
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
        )
        .slice(-MAX_MESSAGES);

    } catch (error) {
      console.warn("Não foi possível carregar a memória:", error);
      return [];
    }
  }

  function save(messages) {
    try {
      const safeMessages = messages
        .filter((item) =>
          item &&
          ["user", "assistant"].includes(item.role) &&
          typeof item.content === "string"
        )
        .slice(-MAX_MESSAGES);

      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(safeMessages)
      );

      return true;

    } catch (error) {
      console.warn("Não foi possível salvar a memória:", error);
      return false;
    }
  }

  function clear() {
    try {
      localStorage.removeItem(STORAGE_KEY);
      return true;

    } catch (error) {
      console.warn("Não foi possível limpar a memória:", error);
      return false;
    }
  }

  window.RabugentMemory = {
    load,
    save,
    clear
  };

})();
