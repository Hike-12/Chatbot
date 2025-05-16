export async function POST(req) {
  const { message, personality } = await req.json();

  const systemPrompt = personality || "You are a helpful assistant.";

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer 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',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama3-8b-8192',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: message },
      ],
    }),
  });

  const data = await res.json();
  console.log('Response from Groq:', data);
  const reply = data.choices?.[0]?.message?.content || 'Sorry, no response.';

  return Response.json({ reply });
}
