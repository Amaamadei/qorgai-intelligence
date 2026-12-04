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
    const latestMessage = request.messages[request.messages.length - 1]?.content.toLocaleLowerCase('ru') || '';
    const categoryFocus = detectCategoryFocus(latestMessage);
    const focusedCases = categoryFocus
      ? request.context_cases.filter(item => item.category === categoryFocus.category)
      : request.context_cases;
    const scopedRequest = { ...request, context_cases: focusedCases };
    const scopeNote = categoryFocus
      ? `Фокус ответа: ${categoryFocus.label}. Передано ${focusedCases.length} обращений этой категории из ${request.context_cases.length} записей исходного контекста. Счёт относится только к этой категории.`
      : `Передано ${request.context_cases.length} записей в текущем контексте.`;
    const prompt = buildChatPrompt(scopedRequest, scopeNote);
    const response = await callChatModel(prompt);
    return parseChatResponse(response, focusedCases);
  } catch (error) {
    console.error('AI chat failed:', error);
    throw error;
  }
}

function detectCategoryFocus(message: string): { category: CaseCategory; label: string } | null {
  const matches: Array<{ category: CaseCategory; label: string; pattern: RegExp }> = [
    { category: 'roads', label: 'дороги', pattern: /дорог|выбоин|ям[ауые]|асфальт|разметк|покрыти/ },
    { category: 'water', label: 'водоснабжение и канализация', pattern: /вод|канализ|труб|напор/ },
    { category: 'lighting', label: 'уличное освещение', pattern: /освещ|фонар|светильник|света/ },
    { category: 'waste', label: 'вывоз отходов', pattern: /мусор|отход|контейнер|свалк/ },
    { category: 'infrastructure', label: 'городская инфраструктура', pattern: /инфраструкт|останов|пандус|площадк|скамейк/ },
  ];
  return matches.find(item => item.pattern.test(message)) ?? null;
}

function getDemoChatResponse(request: AIChatRequest): AIChatResponse {
  const cases = request.context_cases;
  const categories = [...new Set(cases.map(c => c.category))];
  const districts = [...new Set(cases.map(c => c.district))];
  const priorities = [...new Set(cases.map(c => c.priority))];
  
  const lastMessage = request.messages[request.messages.length - 1]?.content.toLowerCase() || '';
  
  let response = '';
  let referenced: string[] = [];
  
  if (/дорог|выбоин|асфальт|дорожн/.test(lastMessage)) {
    const roadCases = cases.filter(item => item.category === 'roads');
    const districtCounts = roadCases.reduce<Record<string, number>>((counts, item) => {
      counts[item.district] = (counts[item.district] || 0) + 1;
      return counts;
    }, {});
    response = `В переданной демонстрационной выборке ${roadCases.length} обращений о дорогах. По районам: ${Object.entries(districtCounts).map(([district, count]) => `${district} — ${count}`).join('; ') || 'обращений нет'}. Данные синтетические; это не подтверждённые сообщения жителей.`;
    referenced = roadCases.slice(0, 5).map(item => item.id);
  } else if (lastMessage.includes('summary') || lastMessage.includes('overview') || /сводк|обзор|ситуац/.test(lastMessage)) {
    response = `В контексте ${cases.length} обращений: категории ${categories.join(', ')} по районам ${districts.join(', ')}. Встречаются уровни приоритета: ${priorities.join(', ')}.`;
    referenced = cases.slice(0, 5).map(c => c.id);
  } else if (lastMessage.includes('cluster') || lastMessage.includes('group') || lastMessage.includes('pattern') || /кластер|повтор|связ/.test(lastMessage)) {
    response = `В демонстрационных данных есть обращения ${categories.length} категорий в нескольких районах. Возможные совпадения нужно проверить по адресам и времени поступления.`;
    referenced = cases.filter(c => c.category === 'water' || c.category === 'roads').slice(0, 5).map(c => c.id);
  } else if (lastMessage.includes('priority') || lastMessage.includes('urgent') || /приорит|сроч/.test(lastMessage)) {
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

function buildChatPrompt(request: AIChatRequest, scopeNote: string): string {
  const casesSummary = request.context_cases.map(c => 
    `${c.id}: [${c.category}] ${c.title} — ${c.district} — ${c.priority}. ${c.description}`
  ).join('\n');
  
  const messages = request.messages.map(m => `${m.role}: ${m.content}`).join('\n');
  const countsByCategoryAndDistrict = request.context_cases.reduce<Record<string, number>>((counts, item) => {
    const key = `${item.category} / ${item.district}`;
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});
  const caseIndex = request.context_cases.map(item =>
    `${item.id} | ${item.category} | ${item.district} | ${item.priority} | ${item.title}`
  ).join('\n');
  
  const contextScope = request.context_cases.length >= 56
    ? `Передан весь демонстрационный набор: ${request.context_cases.length} записей.`
    : `Передан ограниченный контекст из ${request.context_cases.length} записей. Не называй эти числа итогом по всему городу; уточняй, что вывод относится к выбранному контексту.`;

  return `Ты — ИИ-аналитик платформы QORGAI. Отвечай по-русски и используй все предоставленные записи, а не только первые строки. ${contextScope} ${scopeNote} Для количества используй только проверенные сводки ниже. Цитируй только ID, которые присутствуют в индексе записей, и не меняй их категорию, район или приоритет. Не выдумывай обращения, районы, приоритеты или причины. Не предлагай гипотезы о причинах, если их нет в данных или пользователь их не спрашивал. Упомяни синтетический характер данных один раз и кратко. Пиши обычным текстом с короткими абзацами и строками, начинай пункты с «•». Не используй Markdown-заголовки (#), выделение звёздочками, обратные кавычки или отдельный список повторных ID в конце. Цитируй ID только рядом с соответствующим фактом.

Проверенные количества по категории и району:
${Object.entries(countsByCategoryAndDistrict).map(([key, count]) => `${key}: ${count}`).join('\n')}

Индекс предоставленных записей (ID | категория | район | приоритет | название):
${caseIndex}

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
  const models = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
  let lastError: Error = new Error('Не удалось получить ответ от Gemini. Попробуйте ещё раз.');

  for (const [index, model] of models.entries()) {
    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
        body: JSON.stringify(body),
        cache: 'no-store',
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const message = data?.error?.message || `ошибка HTTP ${response.status}`;
        lastError = new Error(`Gemini не ответил: ${message}`);
        const isTemporary = response.status === 429 || response.status >= 500;
        if (isTemporary && index < models.length - 1) continue;
        throw lastError;
      }
      const text = data?.candidates?.[0]?.content?.parts?.map((part: { text?: string }) => part.text || '').join('').trim();
      if (text) return text;
      lastError = new Error(`Модель ${model} вернула пустой ответ.`);
    } catch (error) {
      lastError = error instanceof Error ? error : lastError;
      if (index === models.length - 1) throw lastError;
    }
  }

  throw lastError;
}

function parseChatResponse(response: string, cases: Case[]): AIChatResponse {
  const availableIds = new Set(cases.map(c => c.id));
  const referenced = [...response.matchAll(/CASE-\d{5}/g)].map(match => match[0]).filter((id, index, all) => availableIds.has(id) && all.indexOf(id) === index);
  const message = response.replace(/CASE-\d{5}/g, id => availableIds.has(id) ? id : '');
  return { message: message.replace(/\s{2,}/g, ' ').trim(), referenced_cases: referenced };
}
