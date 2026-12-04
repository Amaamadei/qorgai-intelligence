import type { Case, CaseCategory, CaseStatus, CasePriority } from '@/types/case';

const categories: CaseCategory[] = ['water', 'lighting', 'roads', 'waste', 'infrastructure', 'other'];
const statuses: CaseStatus[] = ['new', 'in_progress', 'resolved', 'closed', 'rejected'];
const priorities: CasePriority[] = ['low', 'medium', 'high', 'critical'];
const districts = ['Central', 'North', 'South', 'East', 'West', 'Old Town', 'Industrial', 'University'];
const sources = ['mobile_app', 'website', 'phone', 'email', 'walk_in'];

const baseLat = 55.7558;
const baseLng = 37.6176;

const caseTemplates = [
  {
    category: 'water' as CaseCategory,
    titles: [
      'Leaking water pipe on Main Street',
      'No water pressure in apartment building',
      'Burst pipe flooding basement',
      'Discolored tap water reported',
      'Water meter reading error',
      'Fire hydrant leaking',
      'Sewage backup in kitchen',
      'Water main break on Oak Avenue',
    ],
    descriptions: [
      'Resident reports water leaking from underground pipe near building entrance. Water pooling on sidewalk creating hazard.',
      'Multiple apartments experiencing low water pressure since morning. Unable to shower or wash dishes.',
      'Pipe burst in basement of residential building. Water damage to stored items and electrical panels.',
      'Brown water coming from taps in several units. Residents concerned about water quality.',
      'Water meter shows incorrect readings leading to overbilling. Requesting inspection and correction.',
      'Fire hydrant at corner of 5th and Main has been dripping for 3 days. Wasting water and creating ice hazard.',
      'Sewage backing up into ground floor apartment kitchen. Strong odor and health hazard.',
      'Major water main break causing flooding on Oak Avenue. Road closed, multiple properties affected.',
    ],
  },
  {
    category: 'lighting' as CaseCategory,
    titles: [
      'Streetlight out on residential block',
      'Flickering lights in park pathway',
      'Broken lamp post after accident',
      'Dark intersection causing safety concerns',
      'LED upgrade request for neighborhood',
      'Motion sensor light not working',
      'Holiday lights not removed',
      'Stadium lights too bright for residents',
    ],
    descriptions: [
      'Three consecutive streetlights out on Maple Street between 10th and 12th Ave. Very dark at night.',
      'Pathway lights in Central Park flickering intermittently. Creates unsafe conditions for evening walkers.',
      'Lamp post knocked down by vehicle at intersection of 1st and Broadway. Exposed wires visible.',
      'Intersection of Pine and 5th completely dark. Several near-miss accidents reported by drivers.',
      'Residents requesting LED streetlight upgrade on Elm Street for better visibility and energy savings.',
      'Motion-activated security light at community center entrance not triggering. Area remains dark.',
      'Holiday decorations still up on municipal buildings in March. Requesting removal.',
      'New stadium floodlights shining directly into bedroom windows of nearby apartments. Sleep disruption.',
    ],
  },
  {
    category: 'roads' as CaseCategory,
    titles: [
      'Large pothole damaging vehicles',
      'Cracked pavement on bike lane',
      'Faded crosswalk markings',
      'Missing speed limit signs',
      'Drainage grate sunken causing hazard',
      'Asphalt crumbling at bus stop',
      'Construction debris on roadway',
      'Speed bump too aggressive',
    ],
    descriptions: [
      'Deep pothole in right lane of Highway 101 near exit 12. Multiple flat tires reported today.',
      'Bike lane on Riverside Drive has extensive cracking. Cyclists forced into traffic lane.',
      'Crosswalk at School Zone completely worn away. Children crossing unsafe.',
      'Speed limit signs missing on 3-mile stretch of County Road 44. Drivers exceeding safe speeds.',
      'Storm drain grate sunk 3 inches below pavement level. Motorcycle and bicycle hazard.',
      'Bus stop waiting area pavement deteriorating. Wheelchair access compromised.',
      'Gravel and construction materials spilled on lanes near downtown development site.',
      'New speed bump on residential street too high. Damaging car suspensions at posted speed.',
    ],
  },
  {
    category: 'waste' as CaseCategory,
    titles: [
      'Missed garbage collection',
      'Overflowing dumpster behind restaurant',
      'Illegal dumping in vacant lot',
      'Recycling not separated properly',
      'Hazardous waste left at curb',
      'Compost bin missing from building',
      'Trash scattered by wind/storms',
      'Construction waste in residential area',
    ],
    descriptions: [
      'Garbage truck missed entire block of Oak Street on Tuesday pickup. Bins overflowing since.',
      'Commercial dumpster behind downtown restaurant overflowing. Attracting rodents and creating odor.',
      'Large furniture, tires, and construction debris dumped in vacant lot at 3rd and Industrial.',
      'Recycling bins contaminated with food waste. Entire load rejected at facility.',
      'Paint cans, batteries, and chemicals left at curbside. Hazardous waste collection needed.',
      'Apartment complex missing organic waste bins. Residents unable to compost food scraps.',
      'After weekend storm, trash cans tipped over and contents scattered across neighborhood.',
      'Renovation debris from commercial project spilling into adjacent residential street.',
    ],
  },
  {
    category: 'infrastructure' as CaseCategory,
    titles: [
      'Broken bench in public park',
      'Damaged playground equipment',
      'Missing handicap ramp at library',
      'Bus shelter glass shattered',
      'Community center HVAC failure',
      'Public fountain not working',
      'Bike rack bent and unusable',
      'Parking meter not accepting payment',
    ],
    descriptions: [
      'Wooden bench in Riverside Park split and unstable. Safety hazard for elderly visitors.',
      'Swing set chain broken, slide cracked at neighborhood playground. Children at risk.',
      'Main library entrance lacks ADA-compliant ramp. Wheelchair users cannot access building.',
      'Bus shelter at transit center has shattered glass panels. Exposed to weather.',
      'Heating system failed at senior community center. Temperature below 60F during cold snap.',
      'Decorative fountain in plaza dry for 3 months. Pump system needs repair.',
      'Bike rack at train station bent by snow plow. Cyclists cannot secure bicycles.',
      'Digital parking meter on Commerce Street rejecting coins and cards. Revenue loss.',
    ],
  },
  {
    category: 'other' as CaseCategory,
    titles: [
      'Noise complaint from late venue',
      'Abandoned vehicle on street',
      'Graffiti on historic building',
      'Stray animals in neighborhood',
      'Permit violation for home business',
      'Tree branches near power lines',
      'Public WiFi not working in plaza',
      'Snow removal inadequate on sidewalks',
    ],
    descriptions: [
      'Music venue operating past permitted hours. Bass audible 3 blocks away until 2 AM.',
      'Vehicle with expired plates parked on residential street for 3 weeks. Tires flat.',
      'Spray paint vandalism on historic courthouse facade. Requires specialized cleaning.',
      'Pack of 5-6 stray dogs roaming neighborhood. Residents afraid to walk pets.',
      'Neighbor operating auto repair business from residential garage without permits.',
      'Large oak branches within 2 feet of high-voltage lines. Storm risk.',
      'Free municipal WiFi hotspot in town square offline for 2 weeks. Tourists affected.',
      'Sidewalks on Maple Avenue not cleared 48 hours after snowfall. Pedestrians in street.',
    ],
  },
];

function generateCases(): Case[] {
  const cases: Case[] = [];
  let id = 1;

  caseTemplates.forEach((template) => {
    template.titles.forEach((title, idx) => {
      const district = districts[Math.floor(Math.random() * districts.length)];
      const status = statuses[Math.floor(Math.random() * statuses.length)];
      const priority = priorities[Math.floor(Math.random() * priorities.length)];
      const source = sources[Math.floor(Math.random() * sources.length)];
      
      const latOffset = (Math.random() - 0.5) * 0.1;
      const lngOffset = (Math.random() - 0.5) * 0.1;
      
      const daysAgo = Math.floor(Math.random() * 60);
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
        latitude: baseLat + latOffset,
        longitude: baseLng + lngOffset,
        created_at: createdDate.toISOString(),
        source,
        is_demo: true,
      });
      id++;
    });
  });

  // Add some additional cases with relationships
  const extraCases: Partial<Case>[] = [
    { category: 'water', district: 'Central', title: 'Water leak at City Hall', description: 'Small leak detected in basement of City Hall building. Maintenance notified.' },
    { category: 'water', district: 'Central', title: 'Low pressure at Central Library', description: 'Library staff reports weak water flow in restrooms and drinking fountains.' },
    { category: 'roads', district: 'North', title: 'Pothole cluster on North Ave', description: 'Series of potholes forming along North Avenue between 1st and 5th Street.' },
    { category: 'roads', district: 'North', title: 'Cracked pavement North Ave', description: 'Longitudinal cracking observed on North Avenue near the pothole cluster.' },
    { category: 'lighting', district: 'South', title: 'Dark block on South Street', description: 'Four streetlights out on South Street between Elm and Oak.' },
    { category: 'lighting', district: 'South', title: 'Flickering South Street lights', description: 'Remaining lights on South Street flickering, may fail soon.' },
    { category: 'waste', district: 'East', title: 'Dumpster overflow East Plaza', description: 'Commercial dumpsters at East Plaza shopping center overflowing since Friday.' },
    { category: 'waste', district: 'East', title: 'Trash accumulation East Plaza', description: 'Wind-blown litter accumulating around East Plaza dumpsters and parking lot.' },
  ];

  extraCases.forEach((extra) => {
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    const priority = priorities[Math.floor(Math.random() * priorities.length)];
    const source = sources[Math.floor(Math.random() * sources.length)];
    
    const latOffset = (Math.random() - 0.5) * 0.05;
    const lngOffset = (Math.random() - 0.5) * 0.05;
    
    const daysAgo = Math.floor(Math.random() * 30);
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
      latitude: baseLat + latOffset,
      longitude: baseLng + lngOffset,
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