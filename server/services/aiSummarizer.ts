import OpenAI from "openai";

function getOpenAIClient() {
  return new OpenAI({
    apiKey: process.env.OPENAI_API_KEY || "dummy-key",
    baseURL: "https://openai.replit.com/v1"
  });
}

export async function generateSummary(title: string, content: string): Promise<string> {
  const openai = getOpenAIClient();
  try {
    const prompt = `Genera un resumen conciso y profesional de esta noticia en español. El resumen debe ser de 2-3 oraciones y capturar los puntos clave.

Título: ${title}

Contenido: ${content}

Resumen:`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "Eres un asistente experto en resumir noticias de forma concisa y profesional en español."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 200,
      temperature: 0.7,
    });

    return completion.choices[0]?.message?.content?.trim() || "Resumen no disponible.";
  } catch (error) {
    console.error("Error generating AI summary:", error);
    return content.substring(0, 200) + "...";
  }
}

export async function generateMultipleSummaries(
  articles: { title: string; content: string }[]
): Promise<string[]> {
  if (!process.env.OPENAI_API_KEY) {
    console.warn("OPENAI_API_KEY not set, using fallback summaries");
    return articles.map(a => a.content.substring(0, 200) + "...");
  }

  const summaryPromises = articles.map(article => 
    generateSummary(article.title, article.content)
  );
  
  return await Promise.all(summaryPromises);
}
