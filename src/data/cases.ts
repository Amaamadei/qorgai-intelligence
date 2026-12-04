import type { Case, CaseCategory, CaseStatus, CasePriority } from '@/types/case';

const categories: CaseCategory[] = ['water', 'lighting', 'roads', 'waste', 'infrastructure', 'other'];
const statuses: CaseStatus[] = ['new', 'in_progress', 'resolved', 'closed', 'rejected'];
const priorities: CasePriority[] = ['low', 'medium', 'high', 'critical'];
const districts = ['Центральный район', 'Посёлок Тасбогет', 'Посёлок Белкөл', 'район КБИ', 'район Арай', 'район Акмешит', 'район Сырдарья', 'район Титова'];
const sources = ['мобильное приложение', 'сайт', 'телефон', 'электронная почта', 'личное обращение'];

const baseLat = 44.8488;
const baseLng = 65.4823;

// Кластеры вокруг центра Кызылорды: это синтетические точки для демонстрации, не реальные адреса.
const districtCenters: Record<string, [number, number]> = {
  'Центральный район': [44.8488, 65.4823],
  'Посёлок Тасбогет': [44.745, 65.552],
  'Посёлок Белкөл': [44.88, 65.58],
  'район КБИ': [44.862, 65.495],
  'район Арай': [44.84, 65.51],
  'район Акмешит': [44.858, 65.46],
  'район Сырдарья': [44.832, 65.45],
  'район Титова': [44.82, 65.49],
};

const caseTemplates = [
  {
    category: 'water' as CaseCategory,
    titles: [
      'Протекает водопровод на улице',
      'Слабый напор воды в жилом доме',
      'Прорыв трубы затопил подвал',
      'Жители сообщают о мутной воде',
      'Ошибка в показаниях водомера',
      'Протекает пожарный гидрант',
      'Обратный сток канализации в квартире',
      'Повреждён водопроводный участок',
    ],
    descriptions: [
      'Житель сообщает о протечке подземной трубы у входа в здание. Вода скапливается на тротуаре.',
      'В нескольких квартирах с утра слабый напор. Требуется проверить водоснабжение дома.',
      'В подвале жилого дома прорвало трубу. Сообщается о затоплении помещения.',
      'Из кранов в нескольких квартирах течёт мутная вода. Жители просят проверить качество.',
      'Житель сообщает о неверных показаниях водомера и просит провести проверку.',
      'Гидрант подтекает несколько дней. Вода расходуется и может создавать скользкий участок.',
      'Сообщается о канализационном стоке в квартиру на первом этаже и сильном запахе.',
      'Сообщается о повреждении водопровода и подтоплении дороги и ближайших участков.',
    ],
  },
  {
    category: 'lighting' as CaseCategory,
    titles: [
      'Не работают фонари на жилой улице',
      'Мигает освещение в парке',
      'Сломана опора освещения после ДТП',
      'На перекрёстке не работает свет',
      'Жители просят обновить уличное освещение',
      'Не срабатывает датчик освещения',
      'Не сняли праздничную подсветку',
      'Свет стадиона мешает жителям',
    ],
    descriptions: [
      'Три фонаря подряд не работают. Жители отмечают, что вечером участок плохо освещён.',
      'Фонари на дорожке периодически мигают. Нужна проверка оборудования.',
      'После ДТП опора освещения повреждена. Жители сообщают об открытых проводах.',
      'На перекрёстке отсутствует освещение. Водители сообщают о рискованных ситуациях.',
      'Жители просят заменить уличные фонари на более энергоэффективные.',
      'Светильник с датчиком движения у входа не включается.',
      'Жители просят убрать праздничную подсветку с городских зданий.',
      'Освещение стадиона попадает в окна ближайших домов и мешает жителям.',
    ],
  },
  {
    category: 'roads' as CaseCategory,
    titles: [
      'Большая выбоина повреждает автомобили',
      'Трещины на велосипедной дорожке',
      'Не видна разметка пешеходного перехода',
      'Отсутствуют знаки ограничения скорости',
      'Просела решётка водостока',
      'Разрушается покрытие у остановки',
      'Строительный мусор на проезжей части',
      'Слишком высокий лежачий полицейский',
    ],
    descriptions: [
      'На правой полосе обнаружена глубокая выбоина. Жители сообщают о повреждении колёс автомобилей.',
      'На велосипедной дорожке заметны протяжённые трещины, велосипедистам приходится выезжать на проезжую часть.',
      'Разметка перехода возле школы почти не видна. Жители просят обновить её.',
      'На участке дороги отсутствуют знаки ограничения скорости.',
      'Решётка ливневого стока просела ниже уровня покрытия и может быть опасна для транспорта.',
      'Покрытие площадки у остановки разрушается и затрудняет доступ маломобильным пассажирам.',
      'На полосах рядом со стройкой рассыпаны гравий и строительные материалы.',
      'Жители сообщают, что новый лежачий полицейский слишком высокий для безопасного проезда.',
    ],
  },
  {
    category: 'waste' as CaseCategory,
    titles: [
      'Не вывезли мусор по графику',
      'Переполнен контейнер возле кафе',
      'Стихийная свалка на пустыре',
      'В контейнере смешаны отходы',
      'Опасные отходы оставили у дороги',
      'У дома нет контейнера для органики',
      'Ветер разнёс мусор по улице',
      'Строительные отходы в жилом районе',
    ],
    descriptions: [
      'Во вторник мусоровоз не обслужил весь участок улицы. Контейнеры переполнены.',
      'Контейнер возле кафе переполнен. Жители просят проверить график вывоза.',
      'На пустыре оставили мебель, шины и строительный мусор. Нужна проверка территории.',
      'В контейнер для переработки выбросили пищевые отходы. Просьба проверить сортировку.',
      'У дороги оставили банки с краской, батарейки и химикаты. Нужен сбор опасных отходов.',
      'Жители дома сообщают об отсутствии контейнера для органических отходов.',
      'После ветра мусорные баки опрокинулись, отходы разнесло по улице.',
      'Отходы после ремонта попадают с территории стройки на соседнюю улицу.',
    ],
  },
  {
    category: 'infrastructure' as CaseCategory,
    titles: [
      'Сломана скамейка в городском парке',
      'Повреждено оборудование детской площадки',
      'У библиотеки нет пандуса',
      'Разбито стекло остановочного павильона',
      'Не работает отопление в общественном центре',
      'Не работает городской фонтан',
      'Повреждена велопарковка',
      'Паркомат не принимает оплату',
    ],
    descriptions: [
      'Скамейка расколота и неустойчива. Жители просят проверить её безопасность.',
      'На детской площадке повреждены качели и горка. Требуется осмотр оборудования.',
      'У главного входа в библиотеку нет пандуса для маломобильных посетителей.',
      'В остановочном павильоне разбиты стеклянные панели.',
      'В общественном центре не работает система отопления. Нужна проверка.',
      'Городской фонтан не работает несколько месяцев. Возможно, нужна проверка насоса.',
      'Велопарковка погнута, велосипеды нельзя надёжно закрепить.',
      'Паркомат отклоняет монеты и карты. Жители просят провести проверку.',
    ],
  },
  {
    category: 'other' as CaseCategory,
    titles: [
      'Жители жалуются на шум от заведения',
      'Брошенный автомобиль на улице',
      'Граффити на историческом здании',
      'Безнадзорные животные в районе',
      'Возможное нарушение правил работы бизнеса',
      'Ветки деревьев рядом с электропроводами',
      'Не работает городской Wi-Fi',
      'Не убран снег на тротуарах',
    ],
    descriptions: [
      'Жители сообщают о громкой музыке поздно вечером и просят проверить соблюдение правил.',
      'Автомобиль долго стоит на жилой улице без движения. Жители просят проверить.',
      'На фасаде исторического здания появилась краска. Требуется осмотр и подходящая очистка.',
      'Жители сообщают о безнадзорных собаках и просят проверить ситуацию.',
      'Поступило сообщение о возможном нарушении правил ведения бизнеса в жилом доме.',
      'Ветки дерева близко подходят к электропроводам. Нужна проверка специалистами.',
      'Городская точка Wi-Fi не работает. Жители просят проверить оборудование.',
      'Тротуары после снегопада остаются неочищенными, пешеходам приходится идти по дороге.',
    ],
  },
];

function generateCases(): Case[] {
  const cases: Case[] = [];
  let id = 1;

  caseTemplates.forEach((template) => {
    template.titles.forEach((title, idx) => {
      const district = districts[Math.floor(idx / 2)];
      const status = statuses[(id * 7) % statuses.length];
      const priority = priorities[(id * 5) % priorities.length];
      const source = sources[id % sources.length];
      
      const [districtLat, districtLng] = districtCenters[district];
      const latOffset = (((id * 17) % 21) - 10) * 0.0008;
      const lngOffset = (((id * 13) % 21) - 10) * 0.0008;
      
      const daysAgo = (id * 11) % 60;
      const createdDate = new Date();
      createdDate.setDate(createdDate.getDate() - daysAgo);
      
      cases.push({
        id: `CASE-${String(id).padStart(5, '0')}`,
        title,
        description: template.descriptions[idx],
        category: template.category,
        status,
        priority,
        district,
        latitude: districtLat + latOffset,
        longitude: districtLng + lngOffset,
        created_at: createdDate.toISOString(),
        source,
        is_demo: true,
      });
      id++;
    });
  });

  // Add some additional cases with relationships
  const extraCases: Partial<Case>[] = [
    { category: 'water', district: 'Центральный район', title: 'Протечка водопровода у общественного здания', description: 'Вода скапливается у входа в здание. Точку обращения нужно проверить на месте.' },
    { category: 'water', district: 'Центральный район', title: 'Слабый напор воды в общественном здании', description: 'Поступило сообщение о слабом напоре в санитарных помещениях. Требуется проверка сети.' },
    { category: 'roads', district: 'Посёлок Тасбогет', title: 'Несколько выбоин на участке дороги', description: 'На одном участке отмечено несколько выбоин. Возможно совпадение с соседними обращениями.' },
    { category: 'roads', district: 'Посёлок Тасбогет', title: 'Трещины покрытия рядом с выбоинами', description: 'Сообщается о трещинах дорожного покрытия рядом с участком, где ранее отмечались выбоины.' },
    { category: 'lighting', district: 'Посёлок Белкөл', title: 'Не работает освещение на улице', description: 'Жители сообщают о нескольких неработающих фонарях на одном участке улицы.' },
    { category: 'lighting', district: 'Посёлок Белкөл', title: 'Мигают уличные фонари', description: 'Оставшиеся фонари мигают. Нужна проверка электросети и оборудования.' },
    { category: 'waste', district: 'район КБИ', title: 'Переполнены контейнеры для отходов', description: 'Поступило сообщение о переполненных контейнерах. Требуется проверить график вывоза.' },
    { category: 'waste', district: 'район КБИ', title: 'Мусор скопился возле контейнерной площадки', description: 'Вокруг контейнерной площадки скопился мусор. Возможна связь с обращением о переполнении.' },
  ];

  extraCases.forEach((extra) => {
    const status = statuses[(id * 7) % statuses.length];
    const priority = priorities[(id * 5) % priorities.length];
    const source = sources[id % sources.length];
    
    const latOffset = (((id * 17) % 11) - 5) * 0.0007;
    const lngOffset = (((id * 13) % 11) - 5) * 0.0007;
    
    const daysAgo = (id * 7) % 30;
    const createdDate = new Date();
    createdDate.setDate(createdDate.getDate() - daysAgo);
    
    cases.push({
      id: `CASE-${String(id).padStart(5, '0')}`,
      title: extra.title!,
      description: extra.description!,
      category: extra.category!,
      status,
      priority,
      district: extra.district!,
      latitude: districtCenters[extra.district!]?.[0] ?? baseLat + latOffset,
      longitude: districtCenters[extra.district!]?.[1] ?? baseLng + lngOffset,
      created_at: createdDate.toISOString(),
      source,
      is_demo: true,
    });
    id++;
  });

  return cases;
}

export const demoCases: Case[] = generateCases();

export function getCases(): Case[] {
  return demoCases;
}

export function getCaseById(id: string): Case | undefined {
  return demoCases.find(c => c.id === id);
}

export function getCasesByCategory(category: CaseCategory): Case[] {
  return demoCases.filter(c => c.category === category);
}

export function getCasesByDistrict(district: string): Case[] {
  return demoCases.filter(c => c.district === district);
}

export function getSimilarCases(caseId: string, limit = 5): Case[] {
  const targetCase = getCaseById(caseId);
  if (!targetCase) return [];
  
  return demoCases
    .filter(c => c.id !== caseId)
    .map(c => ({
      case: c,
      score: calculateSimilarity(targetCase, c)
    }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map(({ case: c }) => c);
}

function calculateSimilarity(c1: Case, c2: Case): number {
  let score = 0;
  if (c1.category === c2.category) score += 3;
  if (c1.district === c2.district) score += 2;
  if (c1.priority === c2.priority) score += 1;
  
  const words1 = new Set(c1.description.toLowerCase().split(/\s+/).filter(w => w.length > 3));
  const words2 = new Set(c2.description.toLowerCase().split(/\s+/).filter(w => w.length > 3));
  const intersection = [...words1].filter(w => words2.has(w));
  score += intersection.length * 0.5;
  
  return score;
}

export function getClusters(): Case[] {
  const clusters: Case[] = [];
  const processed = new Set<string>();
  
  demoCases.forEach(c => {
    if (processed.has(c.id)) return;
    
    const similar = getSimilarCases(c.id, 10);
    const clusterCases = [c, ...similar];
    
    if (clusterCases.length >= 3) {
      clusterCases.forEach(cc => processed.add(cc.id));
      clusters.push({
        ...c,
        cluster_id: `CLUSTER-${clusters.length + 1}`,
        similar_cases: similar.map(s => s.id),
      });
    }
  });
  
  return clusters;
}
