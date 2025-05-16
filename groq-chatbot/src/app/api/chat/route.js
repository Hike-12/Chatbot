import { analyzeUserProfile } from '@/app/lib/profileAnalyzer';

export async function POST(req) {
  const { message, personality, history } = await req.json();
  
  // Analyze the user's profile based on conversation history
  const userProfile = analyzeUserProfile(history);
  
  // Create enhanced system prompt with user insights
  let enhancedPrompt = personality || "You are a helpful assistant.";
  
  if (userProfile) {
    enhancedPrompt += `\n\nUser profile insights:
- Communication style: ${userProfile.verbosity}, asks questions ${userProfile.questionFrequency > 0.3 ? "frequently" : "occasionally"}
- Current sentiment: ${userProfile.sentiment}
- Interests: ${userProfile.topics.join(', ') || "varied"}
${Object.keys(userProfile.personalDetails).length > 0 ? "- Personal details: " + 
  Object.entries(userProfile.personalDetails)
    .map(([key, value]) => `${key}: ${value}`)
    .join(', ') : ""}

IMPORTANT: Format your responses using proper markdown syntax:
- Use ## for headings
- Use **bold** and *italic* for emphasis
- Use \`code\` for inline code and triple backticks for code blocks with language specification
- Use > for blockquotes
- For bullet points, use hyphens with a PROPER LINE BREAK after each point:
  - Like
  - This
  - With each point on a new line
- For numbered lists, use numbers with PROPER LINE BREAKS
-Keep the conversation engaging and relevant to the user's interests.
-Keep the replies short unless the user asks for more details.

Adapt your responses to match their communication style, interests, and emotional state while maintaining the personality characteristics above.`;
  }

  // Get the last few messages for context (limit to avoid token issues)
  const recentMessages = history
    ? history.slice(-6) // Take last 6 messages (3 exchanges)
    : [];
  
  // Format messages for Groq API
  const apiMessages = [
    { role: 'system', content: enhancedPrompt },
    ...recentMessages.map(msg => ({
      role: msg.role,
      content: msg.content
    }))
  ];

  // If the current message isn't in history, add it
  if (!recentMessages.some(msg => 
    msg.role === 'user' && msg.content === message)) {
    apiMessages.push({ role: 'user', content: message });
  }

  const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Authorization': 'Bearer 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',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: 'llama3-8b-8192',
      messages: apiMessages,
    }),
  });

  const data = await res.json();
  const reply = data.choices?.[0]?.message?.content || 'Sorry, no response.';

  return Response.json({ reply });
}