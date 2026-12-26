// Eğitimlerim girişi: adres klasik erişim listesindeyse oturum açabileceği bir hesap hazırlar.
// Kod göndermez; sayfa ardından signInWithOtp çağırır. Adres listede olsun olmasın cevap aynıdır,
// kimin alıcı olduğu buradan anlaşılmaz. Hesaba akademi profili açılmaz.
import { createClient } from 'npm:@supabase/supabase-js@2';

const SITES = [
  'https://bariskilicarslanakademi.com',
  'https://www.bariskilicarslanakademi.com',
  'https://baris-kilicarslan-akademi.vercel.app',
  'https://bariskilicarslan.com',
  'https://www.bariskilicarslan.com',
];
const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  const headers = {
    'Access-Control-Allow-Origin': origin && SITES.includes(origin) ? origin : SITES[0],
    'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
    'Content-Type': 'application/json',
  };
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  if (req.method !== 'POST') return reply(405, { error: 'yontem' });

  let email = '';
  try {
    email = String((await req.json())?.email ?? '').trim().toLowerCase();
  } catch { /* aşağıda reddedilir */ }
  if (!MAIL.test(email) || email.length > 320) return reply(400, { error: 'istek' });

  const secrets = JSON.parse(Deno.env.get('SUPABASE_SECRET_KEYS') ?? '{}');
  const admin = createClient(Deno.env.get('SUPABASE_URL')!, secrets.default ?? Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // legacy_import adresleri küçük harfle yazar
  const { data, error } = await admin.from('legacy_access').select('products').eq('email', email).maybeSingle();
  if (error) {
    console.error('klasik-giris okuma', error.code);
    return reply(500, { error: 'sunucu' });
  }
  if (data?.products?.length) {
    const { error: e } = await admin.auth.admin.createUser({ email, email_confirm: true });
    const code = (e as { code?: string } | null)?.code ?? '';
    if (e && code !== 'email_exists' && !/already been registered/i.test(e.message)) {
      console.error('klasik-giris hesap', code);
      return reply(500, { error: 'sunucu' });
    }
  }
  return reply(200, { ok: true });
});
