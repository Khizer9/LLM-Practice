import OpenAI from "openai";

const openai = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

export async function POST(req) {
  try {
    const { prompt } = await req.json();

    // Send request to OpenRouter
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo", // You can also try: "mistralai/mixtral-8x7b" or "nousresearch/hermes-2-pro"
      messages: [{ role: "user", content: prompt }],
    });

    const message = response.choices[0].message.content;
    return Response.json({ message });
  } catch (error) {
    console.error("Error:", error);

    return Response.json(
      {
        error:
          error?.error?.message ||
          error?.message ||
          "Something went wrong while connecting to OpenRouter.",
      },
      { status: 500 }
    );
  }
}
