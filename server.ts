import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Server-side lazy initialization helper for Gemini
let aiClient: GoogleGenAI | null = null;
function getAiClient() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// Helper function to generate content with multiple retries and model fallback
async function generateContentWithFallback(
  ai: GoogleGenAI,
  systemPrompt: string,
  prompt: string,
  schema: any
) {
  const models = ["gemini-3.5-flash", "gemini-3.1-flash-lite"];
  let lastError: any = null;

  for (const model of models) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        console.log(`[AI] Intentando generar contenido con modelo: ${model} (intento ${attempt}/3)...`);
        const response = await ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            systemInstruction: systemPrompt,
            responseMimeType: "application/json",
            responseSchema: schema,
          },
        });

        if (response && response.text) {
          console.log(`[AI] Éxito con el modelo ${model} en el intento ${attempt}.`);
          return response;
        }
      } catch (error: any) {
        lastError = error;
        console.error(`[AI] Error con modelo ${model} (intento ${attempt}/3):`, error.message || error);
        
        // Wait before retrying
        if (attempt < 3) {
          const delay = attempt * 1000; // 1s, 2s delay
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }
    console.log(`[AI] El modelo ${model} ha fallado todos los intentos. Cambiando de modelo fallback si está disponible...`);
  }

  throw lastError || new Error("No se pudo conectar con el servicio de Inteligencia Artificial.");
}

// API Route for AI calculation via Gemini
app.post("/api/yarn/calculate-ai", async (req, res) => {
  try {
    const { prompt } = req.body;
    if (!prompt || typeof prompt !== "string") {
      return res.status(400).json({ error: "El campo prompt es requerido y debe ser texto." });
    }

    const ai = getAiClient();
    const systemPrompt = `Eres una tejedora experta con mucha paciencia y amor. Tu tarea es analizar la descripción en español de un proyecto de tejido (prenda, bufanda, gorro, manta, etc.) proporcionada por el usuario y recomendar un plan de tejido estructurado en formato JSON.
Considera el tipo de lana sugerido o infiérelo si no lo describe (lana gruesa, fina, clásica semi-gorda), sugiriendo la medida aproximada razonable del proyecto (ancho/alto en cm), la muestra de tensión recomendada promedio para ese tipo de lana (puntos y vueltas por cada 10x10 cm), la aguja recomendada y consejos amigables para tejer.

Calcula con precisión matemática básica:
calculatedStitches = Math.round((targetWidth * gaugeStitches) / 10)
calculatedRows = Math.round((targetHeight * gaugeRows) / 10)

Rigorosamente devuelve el siguiente esquema JSON:
{
  "projectName": "Nombre corto y coqueto para el proyecto (ej: 'Saquito de Bebé de Algodón')",
  "targetWidth": número entero (ancho del proyecto en cm),
  "targetHeight": número entero (alto o largo del proyecto en cm),
  "gaugeStitches": número entero (puntos en 10cm de muestra sugerido para ese hilado, entre 10 y 40),
  "gaugeRows": número entero (vueltas en 10cm de muestra sugerido para ese hilado, entre 14 y 50),
  "recommendedNeedles": "Aguja recomendada con número de manera explícita (ej: 'Dos Agujas Nº 5 (5 mm)')",
  "recommendedYarn": "Sugerencia de lana o hilado idóneo",
  "recommendedTechnique": "Técnica, punto o diseño aconsejado (ej: 'Punto Santa Clara / Bobo')",
  "creativeAdvice": "Un consejo de tejedora cariñosa explicando cómo medir o iniciar la labor.",
  "calculatedStitches": número entero calculado para montar,
  "calculatedRows": número entero calculado para tejer
}`;

    const responseSchema = {
      type: Type.OBJECT,
      required: [
        "projectName",
        "targetWidth",
        "targetHeight",
        "gaugeStitches",
        "gaugeRows",
        "recommendedNeedles",
        "recommendedYarn",
        "recommendedTechnique",
        "creativeAdvice",
        "calculatedStitches",
        "calculatedRows"
      ],
      properties: {
        projectName: { type: Type.STRING },
        targetWidth: { type: Type.INTEGER },
        targetHeight: { type: Type.INTEGER },
        gaugeStitches: { type: Type.INTEGER },
        gaugeRows: { type: Type.INTEGER },
        recommendedNeedles: { type: Type.STRING },
        recommendedYarn: { type: Type.STRING },
        recommendedTechnique: { type: Type.STRING },
        creativeAdvice: { type: Type.STRING },
        calculatedStitches: { type: Type.INTEGER },
        calculatedRows: { type: Type.INTEGER }
      }
    };

    const response = await generateContentWithFallback(ai, systemPrompt, prompt, responseSchema);

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("No se recibió respuesta del modelo Gemini");
    }

    const resultData = JSON.parse(textResponse.trim());
    res.json(resultData);
  } catch (error: any) {
    console.error("Error en calculate-ai route:", error);
    res.status(500).json({ error: error.message || "Error al procesar con IA" });
  }
});

// health endpoint
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Setup Vite Dev server or static files
async function setupServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server fully operational on port ${PORT}`);
  });
}

setupServer();
