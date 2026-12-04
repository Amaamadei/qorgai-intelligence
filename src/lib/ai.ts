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
    throw error;
  }
}

function getDemoAnalysis(caseData: Case): AIAnalysisResult {
  const baseResponse = DEMO_AI_RESPONSES[caseData.category] || DEMO_AI_RESPONSES.other;
  return {
    ...baseResponse,
    similar_cases: caseData.similar_cases || [],
    summary: `Демонстрационная оценка: ${baseResponse.summary}`,
  };
}

function buildAnalysisPrompt(caseData: Case): string {
  return `Ты — аналитик городских обращений Кызылорды. Проанализируй синтетическое обращение и верни только корректный JSON на русском языке:

Заголовок: ${caseData.title}
Описание: ${caseData.description}
Категория: ${caseData.category}
Район: ${caseData.district}
Приоритет: ${caseData.priority}

Return JSON with:
- summary: краткое резюме на русском
- category: одно из [water, lighting, roads, waste, infrastructure, other]
- keywords: 3-6 ключевых слов на русском
- priority: одно из [low, medium, high, critical]
- similar_cases: массив идентификаторов похожих обращений
- reasoning: короткое объяснение на русском
- confidence: число от 0 до 1. Не выдавай предположения о причине за установленный факт.`;
}

async function callAIModel(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('На сервере не задан GEMINI_API_KEY. Добавьте его в переменные окружения Vercel.');
  const response = await fetchGemini(apiKey, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.3, maxOutputTokens: 700, responseMimeType: 'application/json' },
  });
  return response;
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
  } catch (error) {
    console.error('Не удалось разобрать ответ Gemini:', error);
    throw new Error('ИИ вернул ответ в неожиданном формате. Попробуйте ещё раз.');
  }
}

export async function chatWithAIAnalyst(request: AIChatRequest): Promise<AIChatResponse> {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey) {
    return getDemoChatResponse(request);
  }

  try {
    const prompt = buildChatPrompt(request);
    const response = await callChatModel(prompt);
    return parseChatResponse(response, request.context_cases);
  } catch (error) {
    console.error('AI chat failed:', error);
    throw error;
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
    response = `В контексте ${cases.length} обращений: категории ${categories.join(', ')} по районам ${districts.join(', ')}. Встречаются уровни приоритета: ${priorities.join(', ')}.`;
    referenced = cases.slice(0, 5).map(c => c.id);
  } else if (lastMessage.includes('cluster') || lastMessage.includes('group') || lastMessage.includes('pattern')) {
    response = `В демонстрационных данных есть обращения ${categories.length} категорий в нескольких районах. Возможные совпадения нужно проверить по адресам и времени поступления.`;
    referenced = cases.filter(c => c.category === 'water' || c.category === 'roads').slice(0, 5).map(c => c.id);
  } else if (lastMessage.includes('priority') || lastMessage.includes('urgent')) {
    const critical = cases.filter(c => c.priority === 'critical').length;
    const high = cases.filter(c => c.priority === 'high').length;
    response = `По текущей выборке: критических обращений — ${critical}, с высоким приоритетом — ${high}. Это синтетические данные; оценку нужно проверить перед принятием решений.`;
    referenced = cases.filter(c => c.priority === 'critical' || c.priority === 'high').slice(0, 5).map(c => c.id);
  } else {
    response = `Я могу проанализировать ${cases.length} обращений в контексте. Спросите о повторяющихся проблемах, районах, приоритетах или конкретных обращениях. Сейчас используется демонстрационный ответ.`;
    referenced = cases.slice(0, 3).map(c => c.id);
  }
  
  return { message: response, referenced_cases: referenced };
}

function buildChatPrompt(request: AIChatRequest): string {
  const casesSummary = request.context_cases.map(c => 
    `${c.id}: [${c.category}] ${c.title} — ${c.district} — ${c.priority}. ${c.description}`
  ).join('\n');
  
  const messages = request.messages.map(m => `${m.role}: ${m.content}`).join('\n');
  
  return `Ты — ИИ-аналитик платформы QORGAI для анализа городских обращений Кызылорды. Отвечай на русском языке, опирайся только на предоставленную выборку. Явно отмечай, что записи синтетические, не придумывай адреса, причины и факты. Разделяй наблюдение и гипотезу. Если данных недостаточно — скажи об этом. Указывай ID обращений, на которые опирается вывод.

Демонстрационные обращения:
${casesSummary}

Диалог:
${messages}
`;
}

async function callChatModel(prompt: string): Promise<string> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('На сервере не задан GEMINI_API_KEY. Добавьте его в переменные окружения Vercel.');
  return fetchGemini(apiKey, {
    contents: [{ role: 'user', parts: [{ text: prompt }] }],
    generationConfig: { temperature: 0.4, maxOutputTokens: 1000 },
  });
}

async function fetchGemini(apiKey: string, body: Record<string, unknown>): Promise<string> {
  const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || `ошибка HTTP ${response.status}`;
    throw new Error(`Gemini не ответил: ${message}`);
  }
  const text = data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('').trim();
  if (!text) throw new Error('Gemini вернул пустой ответ. Попробуйте ещё раз.');
  return text;
}

function parseChatResponse(response: string, cases: Case[]): AIChatResponse {
  const availableIds = new Set(cases.map(c => c.id));
  const referenced = [...response.matchAll(/CASE-\d{5}/g)].map(match => match[0]).filter((id, index, all) => availableIds.has(id) && all.indexOf(id) === index);
  return { message: response, referenced_cases: referenced };
}
