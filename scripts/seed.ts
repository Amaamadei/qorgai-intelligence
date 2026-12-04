import dotenv from 'dotenv';
import path from 'node:path';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });

import { demoCases } from '@/data/cases';

let supabaseAdmin: (typeof import('@/lib/supabase/server'))['supabaseAdmin'];
const caseDatabaseIds = new Map<string, string>();

async function seedCases() {
  console.log('Seeding cases...');
  
  const casesToInsert = demoCases.map(c => ({
    external_id: c.id,
    title: c.title,
    description: c.description,
    category: c.category,
    status: c.status,
    priority: c.priority,
    district: c.district,
    latitude: c.latitude,
    longitude: c.longitude,
    created_at: c.created_at,
    source: c.source,
    is_demo: c.is_demo,
    similar_case_ids: c.similar_cases || [],
    cluster_id: c.cluster_id || null,
  }));

  const { data, error } = await supabaseAdmin
    .from('cases')
    .upsert(casesToInsert, { onConflict: 'external_id' })
    .select('id, external_id');

  if (error) {
    throw new Error(`Не удалось загрузить обращения: ${error.message}`);
  }
  data?.forEach(row => caseDatabaseIds.set(row.external_id, row.id));
  
  console.log(`Inserted/updated ${data?.length || 0} cases`);
}

async function seedClusters() {
  console.log('Seeding clusters...');
  
  // Group cases by category + district to create clusters
  const clustersMap = new Map<string, { cases: typeof demoCases; category: string; district: string }>();
  
  demoCases.forEach(c => {
    const key = `${c.category}-${c.district}`;
    if (!clustersMap.has(key)) {
      clustersMap.set(key, { cases: [], category: c.category, district: c.district });
    }
    clustersMap.get(key)!.cases.push(c);
  });

  const clustersToInsert = Array.from(clustersMap.entries())
    .filter(([, v]) => v.cases.length >= 3)
    .map(([key, v]) => {
      const lats = v.cases.map(c => c.latitude);
      const lngs = v.cases.map(c => c.longitude);
      const centerLat = lats.reduce((a, b) => a + b, 0) / lats.length;
      const centerLng = lngs.reduce((a, b) => a + b, 0) / lngs.length;
      const priorities = v.cases.map(c => c.priority);
      const priorityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
      const maxPriority = priorities.reduce((a, b) => 
        priorityOrder[a as keyof typeof priorityOrder] > priorityOrder[b as keyof typeof priorityOrder] ? a : b
      );

      return {
        case_ids: v.cases.map(c => caseDatabaseIds.get(c.id)).filter((id): id is string => Boolean(id)),
        category: v.category,
        district: v.district,
        center_lat: centerLat,
        center_lng: centerLng,
        count: v.cases.length,
        priority: maxPriority,
      };
    });

  const { data, error } = await supabaseAdmin
    .from('clusters')
    .upsert(clustersToInsert, { onConflict: 'category,district' })
    .select();

  if (error) {
    throw new Error(`Не удалось загрузить кластеры: ${error.message}`);
  }
  
  console.log(`Inserted/updated ${data?.length || 0} clusters`);
}

async function main() {
  try {
    ({ supabaseAdmin } = await import('@/lib/supabase/server'));
    await seedCases();
    await seedClusters();
    console.log('Seeding completed!');
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exitCode = 1;
  }
}

main();
