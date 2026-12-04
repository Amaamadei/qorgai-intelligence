import type { Case, CaseCategory, CasePriority, AIAnalysisResult, AIChatRequest, AIChatResponse } from '@/types/case';

const DEMO_AI_RESPONSES: Record<string, AIAnalysisResult> = {
  'water': {
    summary: 'Multiple water-related incidents reported in the area. Pattern suggests possible main line issue or pressure problem affecting several properties.',
    category: 'water',
    keywords: ['pipe', 'leak', 'pressure', 'basement', 'water quality', 'main break'],
    priority: 'high',
    similar_cases: [],
    reasoning: 'Category determined by keyword matching: pipe, leak, pressure, water main. Priority elevated due to multiple reports in same district suggesting systemic issue.',
    confidence: 0.87,
  },
  'lighting': {
    summary: 'Street lighting outages clustered in specific corridors. Indicates possible circuit failure or delayed maintenance cycle.',
    category: 'lighting',
    keywords: ['streetlight', 'dark', 'flicker', 'lamp post', 'intersection', 'visibility'],
    priority: 'medium',
    similar_cases: [],
    reasoning: 'Category determined by keyword matching: streetlight, dark, flicker, lamp. Priority medium as safety issue but not immediate hazard.',
    confidence: 0.91,
  },
  'roads': {
    summary: 'Road surface deterioration reported across multiple locations. Potholes and cracking suggest seasonal damage or deferred maintenance.',
    category: 'roads',
    keywords: ['pothole', 'crack', 'pavement', 'asphalt', 'crosswalk', 'speed bump'],
    priority: 'high',
    similar_cases: [],
    reasoning: 'Category determined by keyword matching: pothole, crack, pavement, crosswalk. Priority high due to vehicle damage and safety risk.',
    confidence: 0.89,
  },
  'waste': {
    summary: 'Waste collection and disposal issues reported. Includes missed pickups, overflowing containers, and illegal dumping.',
    category: 'waste',
    keywords: ['garbage', 'dumpster', 'trash', 'recycling', 'hazardous', 'collection', 'dumping'],
    priority: 'medium',
    similar_cases: [],
    reasoning: 'Category determined by keyword matching: garbage, dumpster, trash, recycling. Priority medium - sanitation issue but not immediate danger.',
    confidence: 0.85,
  },
  'infrastructure': {
    summary: 'Public infrastructure defects affecting accessibility and safety. Includes damaged facilities, missing accessibility features, and equipment failures.',
    category: 'infrastructure',
    keywords: ['bench', 'playground', 'ramp', 'shelter', 'HVAC', 'fountain', 'bike rack', 'meter'],
    priority: 'medium',
    similar_cases: [],
    reasoning: 'Category determined by keyword matching: bench, playground, ramp, shelter, HVAC. Priority varies by specific issue.',
    confidence: 0.83,
  },
  'other': {
    summary: 'Miscellaneous municipal issues not fitting standard categories. Includes noise, abandoned property, vegetation, and service outages.',
    category: 'other',
    keywords: ['noise', 'abandoned', 'graffiti', 'stray', 'permit', 'tree', 'WiFi', 'snow'],
    priority: 'low',
    similar_cases: [],
    reasoning: 'Category assigned when no primary category keywords match. Priority generally low unless specific hazard identified.',
    confidence: 0.75,
  },
};

export async function analyzeCaseWithAI(caseData: Case): Promise<AIAnalysisResult> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    return getDemoAnalysis(caseData);
  }

  try {
    const prompt = buildAnalysisPrompt(caseData);
    const response = await callAIModel(prompt);
    return parseAIResponse(response, caseData);
  } catch (error) {
    console.error('AI analysis failed:', error);
    return getDemoAnalysis(caseData);
  }
}

function getDemoAnalysis(caseData: Case): AIAnalysisResult {
  const baseResponse = DEMO_AI_RESPONSES[caseData.category] || DEMO_AI_RESPONSES.other;
  return {
    ...baseResponse,
    similar_cases: caseData.similar_cases || [],
    summary: `${baseResponse.summary} [Demo mode - using pre-computed analysis for ${caseData.category} category]`,
  };
}

function buildAnalysisPrompt(caseData: Case): string {
  return `Analyze this municipal service request and return a JSON response:

Title: ${caseData.title}
Description: ${caseData.description}
Category: ${caseData.category}
District: ${caseData.district}
Priority: ${caseData.priority}

Return JSON with:
- summary: 2-3 sentence summary
- category: one of [water, lighting, roads, waste, infrastructure, other]
- keywords: array of 5-7 relevant keywords
- priority: one of [low, medium, high, critical]
- similar_cases: array of case IDs (empty for now)
- reasoning: explanation of classification logic
- confidence: number 0-1`;
}

async function callAIModel(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.3,
            maxOutputTokens: 500,
            responseMimeType: 'application/json',
          },
        }),
      }
    );
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
  }
  
  throw new Error('No AI API key configured');
}

function parseAIResponse(response: string, caseData: Case): AIAnalysisResult {
  try {
    const parsed = JSON.parse(response);
    return {
      summary: parsed.summary || 'Analysis unavailable',
      category: parsed.category || caseData.category,
      keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [],
      priority: parsed.priority || caseData.priority,
      similar_cases: Array.isArray(parsed.similar_cases) ? parsed.similar_cases : [],
      reasoning: parsed.reasoning || 'AI classification',
      confidence: typeof parsed.confidence === 'number' ? parsed.confidence : 0.5,
    };
  } catch {
    return getDemoAnalysis(caseData);
  }
}

export async function chatWithAIAnalyst(request: AIChatRequest): Promise<AIChatResponse> {
  const apiKey = process.env.GEMINI_API_KEY || process.env.OPENAI_API_KEY;
  
  if (!apiKey) {
    return getDemoChatResponse(request);
  }

  try {
    const prompt = buildChatPrompt(request);
    const response = await callChatModel(prompt);
    return parseChatResponse(response, request.context_cases);
  } catch (error) {
    console.error('AI chat failed:', error);
    return getDemoChatResponse(request);
  }
}

function getDemoChatResponse(request: AIChatRequest): AIChatResponse {
  const cases = request.context_cases;
  const categories = [...new Set(cases.map(c => c.category))];
  const districts = [...new Set(cases.map(c => c.district))];
  const priorities = [...new Set(cases.map(c => c.priority))];
  
  const lastMessage = request.messages[request.messages.length - 1]?.content.toLowerCase() || '';
  
  let response = '';
  let referenced: string[] = [];
  
  if (lastMessage.includes('summary') || lastMessage.includes('overview')) {
    response = `Based on ${cases.length} cases in context: ${categories.join(', ')} issues across ${districts.join(', ')} districts. Priority distribution: ${priorities.join(', ')}.`;
    referenced = cases.slice(0, 5).map(c => c.id);
  } else if (lastMessage.includes('cluster') || lastMessage.includes('group') || lastMessage.includes('pattern')) {
    response = `Found potential clusters: ${categories.length} categories with geographic overlap in ${districts[0] || 'multiple'} districts. Water and roads issues show highest co-occurrence.`;
    referenced = cases.filter(c => c.category === 'water' || c.category === 'roads').slice(0, 5).map(c => c.id);
  } else if (lastMessage.includes('priority') || lastMessage.includes('urgent')) {
    const critical = cases.filter(c => c.priority === 'critical').length;
    const high = cases.filter(c => c.priority === 'high').length;
    response = `Priority analysis: ${critical} critical, ${high} high priority cases. Recommend immediate attention to water main breaks and road hazards.`;
    referenced = cases.filter(c => c.priority === 'critical' || c.priority === 'high').slice(0, 5).map(c => c.id);
  } else {
    response = `I can analyze the ${cases.length} cases in context. Ask me about: summaries, clusters, priorities, categories, districts, or specific case details. [Demo mode - limited responses]`;
    referenced = cases.slice(0, 3).map(c => c.id);
  }
  
  return { message: response, referenced_cases: referenced };
}

function buildChatPrompt(request: AIChatRequest): string {
  const casesSummary = request.context_cases.map(c => 
    `${c.id}: [${c.category}] ${c.title} - ${c.district} - ${c.priority}`
  ).join('\n');
  
  const messages = request.messages.map(m => `${m.role}: ${m.content}`).join('\n');
  
  return `You are an AI analyst for a municipal intelligence platform. Answer questions about these cases:

${casesSummary}

Conversation:
${messages}

Provide a concise, structured response. Reference specific case IDs when relevant.`;
}

async function callChatModel(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey) {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            temperature: 0.4,
            maxOutputTokens: 800,
          },
        }),
      }
    );
    const data = await response.json();
    return data.candidates?.[0]?.content?.parts?.[0]?.text || '';
  }
  throw new Error('No AI API key configured');
}

function parseChatResponse(response: string, cases: Case[]): AIChatResponse {
  const referenced = cases.slice(0, 5).map(c => c.id);
  return { message: response, referenced_cases: referenced };
}