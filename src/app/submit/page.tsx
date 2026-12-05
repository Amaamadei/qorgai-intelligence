'use client';

import Link from 'next/link';
import { FormEvent, useState } from 'react';

const fields = 'w-full border border-border bg-white px-3 py-2.5 text-sm outline-none focus:border-primary';

export default function SubmitPage() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form.entries());
    try {
      const response = await fetch('/api/intake', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Не удалось отправить обращение.');
      setMessage(`Обращение принято в очередь оператора. Номер: ${result.reference}. Сохраните его для связи.`);
      event.currentTarget.reset();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Не удалось отправить обращение.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="mx-auto min-h-screen max-w-3xl px-5 py-8 md:px-8">
    <Link className="text-sm text-primary underline" href="/">← На главную</Link>
    <p className="mt-8 text-xs uppercase tracking-wide text-muted-foreground">QORGAI · Кызылорда</p>
    <h1 className="mt-2 text-3xl font-semibold">Сообщить о городской проблеме</h1>
    <p className="mt-2 text-muted-foreground">Оставьте контакты и место, где возникла проблема. Обращение появится у оператора после отправки.</p>
    <form onSubmit={submit} className="mt-7 space-y-5 border border-border bg-white p-5 md:p-7">
      <label className="block text-sm font-medium">Кратко опишите проблему<input name="title" required minLength={5} maxLength={140} className={`${fields} mt-1`} placeholder="Например, не горит фонарь у школы" /></label>
      <label className="block text-sm font-medium">Подробности<textarea name="description" required minLength={10} maxLength={3000} rows={5} className={`${fields} mt-1`} /></label>
      <div className="grid gap-5 md:grid-cols-2">
        <label className="block text-sm font-medium">Категория<select name="category" className={`${fields} mt-1`}><option value="roads">Дороги</option><option value="water">Вода и канализация</option><option value="lighting">Освещение</option><option value="waste">Мусор</option><option value="infrastructure">Инфраструктура</option><option value="other">Другое</option></select></label>
        <label className="block text-sm font-medium">Район / населённый пункт<input name="district" required maxLength={100} className={`${fields} mt-1`} placeholder="Например, Посёлок Тасбогет" /></label>
      </div>
      <label className="block text-sm font-medium">Адрес или ориентир<input name="address" required minLength={3} maxLength={200} className={`${fields} mt-1`} placeholder="Улица, перекрёсток или ближайший объект" /></label>
      <label className="block text-sm font-medium">Номер телефона для обратной связи<input name="phone" required type="tel" autoComplete="tel" maxLength={30} pattern="[+0-9 ()-]{10,30}" className={`${fields} mt-1`} placeholder="+7 700 123 45 67" /><span className="mt-1 block text-xs font-normal text-muted-foreground">Телефон обязателен. SMS-подтверждения пока нет, номер будет отмечен как неподтверждённый и доступен только оператору.</span></label>
      <label className="hidden" aria-hidden="true">Сайт<input name="website" tabIndex={-1} autoComplete="off" /></label>
      <label className="flex gap-2 text-xs text-muted-foreground"><input required type="checkbox" className="mt-0.5" />Согласен(на) на использование номера телефона для ответа по этому обращению. Контакты видит только оператор.</label>
      <button disabled={busy} className="bg-primary px-5 py-3 font-semibold text-white disabled:opacity-60">{busy ? 'Отправляем…' : 'Отправить обращение'}</button>
      {message && <p role="status" className="border border-border bg-background p-3 text-sm">{message}</p>}
    </form>
  </main>;
}

