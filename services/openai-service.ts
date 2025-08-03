export class OpenAIService {
  private apiKey: string

  constructor() {
    this.apiKey = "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"
  }

  async generateResponse(userMessage: string): Promise<string> {
    try {
      const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          "HTTP-Referer": window.location.origin,
          "X-Title": "Voice Assistant PWA",
        },
        body: JSON.stringify({
          model: "openai/gpt-4o",
          messages: [
            {
              role: "system",
              content:
                "You are a helpful voice assistant. Keep responses concise and conversational, suitable for speech synthesis. Limit responses to 2-3 sentences.",
            },
            {
              role: "user",
              content: userMessage,
            },
          ],
          max_tokens: 150,
          temperature: 0.7,
        }),
      })

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`)
      }

      const data = await response.json()
      return data.choices[0]?.message?.content || "I apologize, but I could not generate a response."
    } catch (error) {
      console.error("OpenAI API error:", error)
      return "I apologize, but I encountered an error while processing your request."
    }
  }
}
