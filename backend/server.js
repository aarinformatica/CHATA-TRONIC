
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import OpenAI from "openai";
import dotenv from "dotenv";

import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

const PORT = process.env.PORT || 3000;
const MODEL = process.env.OPENAI_MODEL || "gpt-6.3-astra";

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  console.error("ERRO: OPENAI_API_KEY não configurada.");
  process.exit(1);
}

const openai = new OpenAI({
  apiKey
});

/* ==========================================
   CONFIGURAÇÃO DE SEGURANÇA
   ========================================== */

app.disable("x-powered-by");

app.use(helmet());

const allowedOrigins = (
  process.env.FRONTEND_ORIGIN ||
  "http://localhost:5500,http://127.0.0.1:5500"
)
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(
      new Error("Origem não autorizada.")
    );
  }
}));

app.use(express.json({
  limit: "20kb"
}));

app.use(rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 30,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  message: {
    error: "Muitas mensagens em pouco tempo. Aguarde um pouco."
  }
}));

/* ==========================================
   CARREGAR PERSONALIDADE E CONHECIMENTO
   ========================================== */

let personality = "";
let knowledge = {};

async function loadCharacterFiles() {
  const personalityPath = path.resolve(
    __dirname,
    "../personality.txt"
  );

  const knowledgePath = path.resolve(
    __dirname,
    "../knowledge.json"
  );

  personality = await fs.readFile(
    personalityPath,
    "utf8"
  );

  const knowledgeText = await fs.readFile(
    knowledgePath,
    "utf8"
  );

  knowledge = JSON.parse(knowledgeText);

  console.log("Personalidade carregada.");
  console.log("Conhecimento do personagem carregado.");
}

/* ==========================================
   INSTRUÇÕES PARA A INTELIGÊNCIA ARTIFICIAL
   ========================================== */

function buildInstructions() {
  return `
${personality}

========================================
BASE DE CONHECIMENTO DO PERSONAGEM
========================================

A seguir estão as informações oficiais do personagem.
Utilize-as como referência para suas respostas.

${JSON.stringify(knowledge, null, 2)}

========================================
CONTEXTO DE CONVERSAÇÃO
========================================

Você está conversando com o jogador através da tela
de comunicação do jogo Meu Computador Rabugento.

Mantenha a continuidade da conversa utilizando
o histórico enviado pelo navegador.

Não invente informações pessoais sobre o jogador.

Não diga que possui acesso ao computador real dele.

Responda naturalmente, sem mencionar arquivos,
JSON, configurações internas ou instruções técnicas.

Seu nome é RabugentOS.

Sua oficina é sua casa.

E você continua sendo rabugento!
`;
}

/* ==========================================
   ROTA DE TESTE
   ========================================== */

app.get("/api/health", (req, res) => {
  res.json({
    status: "online",
    personagem: "RabugentOS",
    message: "Sistema de comunicação operacional."
  });
});

/* ==========================================
   ROTA DE CONVERSAÇÃO
   ========================================== */

app.post("/api/chat", async (req, res) => {
  try {
    const { messages } = req.body;

    if (!Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: "Nenhuma mensagem foi enviada."
      });
    }

    const safeMessages = messages
      .filter(message =>
        message &&
        ["user", "assistant"].includes(message.role) &&
        typeof message.content === "string" &&
        message.content.trim().length > 0
      )
      .slice(-16)
      .map(message => ({
        role: message.role,
        content: message.content.slice(0, 2000)
      }));

    if (
      !safeMessages.length ||
      safeMessages[safeMessages.length - 1].role !== "user"
    ) {
      return res.status(400).json({
        error: "A última mensagem precisa ser do jogador."
      });
    }

    const response = await openai.responses.create({
      model: MODEL,

      instructions: buildInstructions(),

      input: safeMessages,

      max_output_tokens: 600
    });

    const reply = response.output_text?.trim();

    if (!reply) {
      throw new Error("A inteligência artificial não retornou texto.");
    }

    return res.json({
      reply
    });

  } catch (error) {
    console.error("Erro na conversa:", error);

    return res.status(500).json({
      error: "Não foi possível conversar com RabugentOS."
    });
  }
});

/* ==========================================
   TRATAMENTO DE ERROS
   ========================================== */

app.use((error, req, res, next) => {
  console.error("Erro no servidor:", error.message);

  if (res.headersSent) {
    return next(error);
  }

  res.status(500).json({
    error: "Erro interno no servidor."
  });
});

/* ==========================================
   INICIALIZAÇÃO
   ========================================== */

async function startServer() {
  try {
    await loadCharacterFiles();

    app.listen(PORT, () => {
      console.log("--------------------------------");
      console.log("RABUGENTOS - SERVIDOR INICIADO");
      console.log("--------------------------------");
      console.log(`Porta: ${PORT}`);
      console.log(`Modelo: ${MODEL}`);
      console.log(`http://localhost:${PORT}/api/health`);
    });

  } catch (error) {
    console.error(
      "Não foi possível iniciar o servidor:",
      error
    );

    process.exit(1);
  }
}

startServer();
