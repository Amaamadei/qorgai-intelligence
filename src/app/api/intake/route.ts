import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase/server';

const categories = new Set(['water', 'lighting', 'roads', 'waste', 'infrastructure', 'other']);

function clean(value: unknown, max: number) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    // Lightweight honeypot: normal users never see or fill this field.
    if (clean(body.website, 200)) return NextResponse.json({ ok: true });

    const title = clean(body.title, 140);
    const description = clean(body.description, 3000);
    const category = clean(body.category, 40);
    const district = clean(body.district, 100);
    const address = clean(body.address, 200);
    const phone = clean(body.phone, 30);
    const normalizedPhone = phone.replace(/[\s()-]/g, '');
    if (title.length < 5 || description.length < 10 || address.length < 3 || district.length < 2 || !categories.has(category)) {
      return NextResponse.json({ error: 'Проверьте обязательные поля и длину текста.' }, { status: 400 });
    }
    if (!/^\+?\d{10,15}$/.test(normalizedPhone)) {
      return NextResponse.json({ error: 'Введите номер телефона в международном формате, например +77001234567.' }, { status: 400 });
    }

    const { data, error } = await supabaseAdmin.from('intake_requests').insert({
      title, description, category, district, address, phone: normalizedPhone, phone_verified: false,
    }).select('reference').single();
    if (error) {
      console.error('Intake insert failed', error.code);
      return NextResponse.json({ error: 'Не удалось сохранить обращение. Попробуйте позже.' }, { status: 503 });
    }
    return NextResponse.json({ ok: true, reference: data.reference }, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Некорректный запрос.' }, { status: 400 });
  }
}

