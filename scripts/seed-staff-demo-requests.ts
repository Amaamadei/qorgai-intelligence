import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: '.env.local' });
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) throw new Error('Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local');

const admin = createClient(url, key, { auth: { autoRefreshToken: false, persistSession: false } });
const examples = [
  { reference: 'DEMO-STAFF-01', title: 'ТЕСТОВОЕ · Яма на проезжей части', description: 'Демонстрационное обращение. На дороге появилась яма, автомобили объезжают её по встречной полосе.', category: 'roads', district: 'Посёлок Тасбогет', address: 'Тасбогет, у остановки «Центральная»', phone: '+70000000001' },
  { reference: 'DEMO-STAFF-02', title: 'ТЕСТОВОЕ · Не горят фонари', description: 'Демонстрационное обращение. На нескольких опорах у пешеходной дорожки не работает освещение.', category: 'lighting', district: 'Посёлок Тасбогет', address: 'Тасбогет, улица Абая', phone: '+70000000002' },
  { reference: 'DEMO-STAFF-03', title: 'ТЕСТОВОЕ · Протекает водопровод', description: 'Демонстрационное обращение. На тротуаре заметна утечка воды, участок становится скользким.', category: 'water', district: 'Посёлок Тасбогет', address: 'Тасбогет, рядом со школой', phone: '+70000000003' },
  { reference: 'DEMO-STAFF-04', title: 'ТЕСТОВОЕ · Переполнены контейнеры', description: 'Демонстрационное обращение. Контейнеры заполнены, часть отходов лежит рядом.', category: 'waste', district: 'Центральный район', address: 'Центральный район, двор жилого дома', phone: '+70000000004' },
  { reference: 'DEMO-STAFF-05', title: 'ТЕСТОВОЕ · Повреждён тротуар', description: 'Демонстрационное обращение. Разбитое покрытие мешает пройти с коляской и может стать причиной падения.', category: 'infrastructure', district: 'Район КБИ', address: 'Район КБИ, пешеходная дорожка у остановки', phone: '+70000000005' },
];

async function main() {
  for (const example of examples) {
    const { data: found, error: lookupError } = await admin.from('intake_requests').select('id').eq('reference', example.reference).maybeSingle();
    if (lookupError) throw lookupError;
    if (found) continue; // Preserve any status changes made while demonstrating the buttons.
    const { error } = await admin.from('intake_requests').insert({ ...example, phone_verified: false, status: 'new' });
    if (error) throw error;
  }
  console.log('Five demo requests are present. Existing statuses were preserved.');
}

main().catch(error => {
  console.error('Demo request seeding failed:', error instanceof Error ? error.message : 'unknown error');
  process.exitCode = 1;
});

