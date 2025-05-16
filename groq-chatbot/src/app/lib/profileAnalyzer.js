export function analyzeUserProfile(conversationHistory) {
  // Skip if no history
  if (!conversationHistory || conversationHistory.length < 2) {
    return null;
  }

  // Get only user messages
  const userMessages = conversationHistory.filter(msg => msg.role === 'user');
  
  // Initialize profile data
  const profile = {
    topics: [],
    sentiment: "neutral",
    verbosity: "medium",
    questionFrequency: 0,
    interests: [],
    personalDetails: {}
  };
  
  // Topic detection categories
  const topicKeywords = {
    "technology": ["computer", "software", "tech", "code", "programming", "app", "device", "phone", "laptop"],
    "health": ["health", "exercise", "workout", "diet", "sick", "doctor", "medicine", "fitness"],
    "entertainment": ["movie", "show", "music", "game", "play", "watch", "song", "artist", "book", "read"],
    "food": ["food", "eat", "restaurant", "recipe", "cook", "meal", "dinner", "lunch", "breakfast"],
    "travel": ["travel", "trip", "visit", "vacation", "country", "city", "place", "hotel", "flight"],
    "work": ["work", "job", "career", "office", "meeting", "boss", "colleague", "project"],
    "education": ["school", "study", "learn", "class", "teacher", "student", "course", "college", "university"],
    "relationships": ["friend", "family", "boyfriend", "girlfriend", "husband", "wife", "dating", "partner"]
  };

  // Count properties
  let totalWords = 0;
  let totalQuestions = 0;
  let totalPositiveWords = 0;
  let totalNegativeWords = 0;
  const topicCounts = {};
  
  // Sentiment word lists (simplified)
  const positiveWords = ["happy", "great", "excellent", "amazing", "good", "love", "like", "awesome", "fantastic", "wonderful", "enjoy"];
  const negativeWords = ["sad", "bad", "terrible", "awful", "hate", "dislike", "annoyed", "angry", "upset", "disappointed", "frustrated"];
  
  // Personal information patterns
  const namePattern = /my name is (\w+)/i;
  const agePattern = /i am (\d+)(?:\s+years old)?/i;
  const locationPattern = /i(?:'m| am) (?:from|in) ([A-Za-z\s]+)/i;
  const occupationPattern = /i (?:work as|am) an? ([A-Za-z\s]+)/i;

  // Analyze each message
  userMessages.forEach(msg => {
    const content = msg.content.toLowerCase();
    const words = content.split(/\s+/);
    
    // Count words for verbosity
    totalWords += words.length;
    
    // Count questions
    totalQuestions += (content.match(/\?/g) || []).length;
    
    // Count sentiment words
    words.forEach(word => {
      if (positiveWords.includes(word)) totalPositiveWords++;
      if (negativeWords.includes(word)) totalNegativeWords++;
      
      // Count topics
      Object.entries(topicKeywords).forEach(([topic, keywords]) => {
        if (keywords.some(keyword => word.includes(keyword))) {
          topicCounts[topic] = (topicCounts[topic] || 0) + 1;
        }
      });
    });
    
    // Extract personal details
    const nameMatch = content.match(namePattern);
    const ageMatch = content.match(agePattern);
    const locationMatch = content.match(locationPattern);
    const occupationMatch = content.match(occupationPattern);
    
    if (nameMatch && nameMatch[1]) profile.personalDetails.name = nameMatch[1];
    if (ageMatch && ageMatch[1]) profile.personalDetails.age = ageMatch[1];
    if (locationMatch && locationMatch[1]) profile.personalDetails.location = locationMatch[1].trim();
    if (occupationMatch && occupationMatch[1]) profile.personalDetails.occupation = occupationMatch[1].trim();
  });
  
  // Calculate derived metrics
  profile.verbosity = totalWords / userMessages.length < 10 ? "concise" : 
                      totalWords / userMessages.length > 30 ? "verbose" : "moderate";
  
  profile.questionFrequency = totalQuestions / userMessages.length;
  
  profile.sentiment = totalPositiveWords > totalNegativeWords ? "positive" : 
                     totalNegativeWords > totalPositiveWords ? "negative" : "neutral";
  
  // Get top topics
  profile.topics = Object.entries(topicCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(entry => entry[0]);
  
  return profile;
}