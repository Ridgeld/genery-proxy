// Проверка
import { GoogleGenerativeAI, HarmCategory, HarmBlockThreshold } from "@google/generative-ai";

export default async function handler(req, res) {
  try {
    const { userInput, images } = req.body;
    const storedCensor = false; // фронт может позже передавать true/false, если хочешь

    const safetySettings = storedCensor
      ? [
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
          { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
          { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_LOW_AND_ABOVE },
        ]
      : [
          { category: HarmCategory.HARM_CATEGORY_HARASSMENT, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_HATE_SPEECH, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT, threshold: HarmBlockThreshold.BLOCK_NONE },
          { category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT, threshold: HarmBlockThreshold.BLOCK_NONE },
        ];

    const MODEL_NAME = "gemini-2.5-flash";
    const API_KEY = process.env.GOOGLE_GENAI_API_KEY;

    if (!API_KEY) {
      return res.status(500).json({ text: "Ошибка: API_KEY не найден на сервере" });
    }

    const genAI = new GoogleGenerativeAI(API_KEY);
    const model = genAI.getGenerativeModel({ model: MODEL_NAME });

    const generationConfig = {
      temperature: 0.5,
      topK: 1,
      topP: 1,
      maxOutputTokens: 2048,
    };

    const systemInstruction = `Ты дагестанская нейросеть разработанная компанией Genery. Тебя зовут Genery AI. Отвечай всегда по-кайфу...`;

    const parts = [
      { role: "user", parts: [{ text: "Заебал" }] },
      { role: "model", parts: [{ text: "Эу, братишка, проще общайся" }] },
      { role: "user", parts: [{ text: `input: ${userInput}` }] },
    ];

    let result;
    if (images?.length > 0) {
      const textPart = { role: "user", parts: [{ text: userInput }] };
      result = await model.generateContent([textPart, ...images]);
    } else {
      result = await model.generateContent({
        contents: parts,
        generationConfig,
        systemInstruction,
        safetySettings,
      });
    }

    const responseText = result.response.text();
    res.status(200).json({ text: responseText });
  } catch (error) {
    console.error("Ошибка в API:", error);
    res.status(500).json({ text: "Ошибка при генерации ответа" });
  }
}
