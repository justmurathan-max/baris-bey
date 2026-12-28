// 7 Ocak buluşmasının kaydı (/7-ocak). Davet bağlantısındaki kişi kimliğiyle CRM'de "7ocak-kayitli"
// etiketini ekler; onay e-postası ve hatırlatmalar CRM'deki kayıt akışından gider.
// Bağlantısı olmayan ya da başkasının bağlantısıyla gelen kişiden e-posta istenir (yoksa ona ulaşılamaz);
// WhatsApp numarası isteğe bağlıdır, kişide numara yoksa eklenir.
// Kişinin nereden geldiği de "7ocak-geldi-..." etiketiyle ve notla yazılır: maillerin bağlantısında m=1..5 vardır,
// WhatsApp düğmelerinde yalnız k. İlk kayıttaki kaynak kalır, sonradan değişmez.
// Kendi bağlantısıyla gelip sayfaya bakan ama kayıt olmayan davetli "7ocak-ilgilendi" etiketini alır, kayıt olunca etiket kalkar.
// Zoom bağlantısı tek yerde durur: CRM'deki "Etkinlik Zoom bağlantısı" özel değeri. E-postalar da oradan okur.
// Sırlar: CRM_ANAHTAR (özel bağlantı anahtarı; yetkiler: kişi okuma, kişi yazma, özel değer okuma), CRM_KONUM.

const SITES = [
  'https://bariskilicarslanakademi.com',
  'https://www.bariskilicarslanakademi.com',
  'https://baris-kilicarslan-akademi.vercel.app',
  'https://bariskilicarslan.com',
  'https://www.bariskilicarslan.com',
];
const CRM = Deno.env.get('CRM_ADRES') ?? 'https://services.leadconnectorhq.com';
const ETIKET = '7ocak-kayitli';
const GELDI = '7ocak-geldi-';
const ILGI = '7ocak-ilgilendi';
const MAILLER = ['', '1. mail (davet)', '2. mail (kaydınızı göremedim)', '3. mail (ne konuşacağız)', '4. mail (son fırsat)', '5. mail (son çağrı)'];
const MAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const metin = (v: unknown, n: number) => String(v ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);
const sade = (s: string) =>
  s.replace(/İ/g, 'i').replace(/I/g, 'ı').toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/ı/g, 'i')
    .split(/[^a-z0-9]+/).filter((k) => k.length > 1);

// Cep ya da sabit numarayı +90... biçimine getirir; yurt dışı numarası + ya da 00 ile yazılır. Boşsa '', anlaşılmıyorsa null.
const numara = (v: unknown) => {
  const s = String(v ?? '').trim();
  if (!s) return '';
  if (/[^\d\s()+.\/-]/.test(s)) return null;
  const r = s.replace(/\D/g, '').replace(/^00/, ''), dis = /^\s*(\+|00)/.test(s);
  const tr = r.match(/^(?:90)?0?([2-5]\d{9})$/);
  if (tr && (!dis || r.startsWith('90'))) return '+90' + tr[1];
  return dis && !r.startsWith('90') && /^[1-9]\d{7,14}$/.test(r) ? '+' + r : null;
};

async function crm(yol: string, body?: unknown, method = body ? 'POST' : 'GET') {
  const r = await fetch(CRM + yol, {
    method,
    headers: {
      'Authorization': `Bearer ${Deno.env.get('CRM_ANAHTAR')}`,
      'Version': '2021-07-28',
      'Accept': 'application/json',
      ...(body ? { 'Content-Type': 'application/json' } : {}),
    },
    body: body ? JSON.stringify(body) : undefined,
    signal: AbortSignal.timeout(10_000),
  });
  const veri = await r.json().catch(() => null);
  return { ok: r.ok, durum: r.status, veri };
}

Deno.serve(async (req) => {
  const origin = req.headers.get('origin');
  const headers = {
    'Access-Control-Allow-Origin': origin && SITES.includes(origin) ? origin : SITES[0],
    'Access-Control-Allow-Headers': 'content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Vary': 'Origin',
    'Content-Type': 'application/json',
  };
  const reply = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers });
  if (req.method === 'OPTIONS') return new Response('ok', { headers });
  if (req.method !== 'POST') return reply(405, { error: 'yontem' });

  let g: Record<string, unknown> = {};
  try {
    g = (await req.json()) ?? {};
  } catch { /* aşağıda reddedilir */ }
  const ad = metin(g.ad, 120), ofis = metin(g.ofis, 120), eposta = metin(g.eposta, 320).toLowerCase();
  const telefon = numara(g.telefon);
  const k = /^[A-Za-z0-9]{12,40}$/.test(String(g.k ?? '')) ? String(g.k) : '';
  const m = /^[1-5]$/.test(String(g.m ?? '')) ? Number(g.m) : 0;
  const [kaynak, kaynakAdi] = m ? ['mail-' + m, MAILLER[m]] : k ? ['whatsapp', 'WhatsApp mesajı'] : ['dogrudan', 'davet bağlantısı olmadan'];
  if (g.site) return reply(200, { ok: true }); // gizli alanı yalnız otomatik gönderimler doldurur
  if (g.bakti) {
    // Yalnız işaret koyar. Cevap hep aynıdır: kişinin CRM'de olup olmadığı ya da kayıtlı olduğu dışarı söylenmez.
    try {
      const yer = Deno.env.get('CRM_KONUM');
      const kisi = k && yer && Deno.env.get('CRM_ANAHTAR') ? (await crm('/contacts/' + k)).veri?.contact : null;
      if (kisi && kisi.locationId === yer && ![ETIKET, ILGI].some((t) => kisi.tags?.includes(t))) {
        const e = await crm(`/contacts/${kisi.id}/tags`, { tags: [ILGI] });
        if (!e.ok) throw new Error('etiket ' + e.durum);
      }
    } catch (e) {
      console.error('bakti', (e as Error).message);
    }
    return reply(200, { ok: true });
  }
  if (sade(ad).length < 2) return reply(400, { error: 'ad' });
  if (eposta && !MAIL.test(eposta)) return reply(400, { error: 'eposta' });
  if (eposta && telefon === null) return reply(400, { error: 'telefon' });
  const konum = Deno.env.get('CRM_KONUM');
  if (!Deno.env.get('CRM_ANAHTAR') || !konum) return reply(503, { error: 'kapali' });

  try {
    let id = '', etiketler: string[] = [];
    if (eposta) {
      // Etiket gönderilmez: var olan kişide bütün etiketlerin yerine geçer.
      const [ilk, ...kalan] = ad.split(' ');
      const r = await crm('/contacts/upsert', {
        locationId: konum, firstName: ilk, lastName: kalan.join(' '), email: eposta,
        ...(ofis ? { companyName: ofis } : {}), source: '7 Ocak kayıt sayfası',
      });
      id = r.veri?.contact?.id ?? '';
      if (!r.ok || !id) throw new Error('kisi ' + r.durum);
      etiketler = r.veri.contact.tags ?? [];
      // Etiketten önce: kayıt akışı başladığında numara hazır olsun. Var olan numara değişmez; eklenemezse kayıt yine olur, numara notta durur.
      if (telefon && !r.veri.contact.phone) {
        const t = await crm('/contacts/' + id, { phone: telefon }, 'PUT').catch(() => null);
        if (!t?.ok) console.error('kayit', 'telefon ' + t?.durum);
      }
    } else {
      if (!k) return reply(200, { ok: false, gerek: 'eposta' });
      const r = await crm('/contacts/' + k);
      const kisi = r.veri?.contact;
      if (!r.ok && r.durum >= 500) throw new Error('okuma ' + r.durum);
      if (r.durum === 401 || r.durum === 403 || r.durum === 429) throw new Error('okuma ' + r.durum);
      if (!kisi || kisi.locationId !== konum) return reply(200, { ok: false, gerek: 'eposta' });
      // Bağlantı iletilmiş olabilir: yazılan adla davet edilen ad hiç tutmuyorsa davetliyi kaydetmeyiz.
      const davetli = sade(`${kisi.firstName ?? ''} ${kisi.lastName ?? ''}`), yazan = sade(ad);
      if (davetli.length && !yazan.some((p) => davetli.includes(p))) return reply(200, { ok: false, gerek: 'eposta', neden: 'ad' });
      id = kisi.id;
      etiketler = kisi.tags ?? [];
    }
    const e = await crm(`/contacts/${id}/tags`, { tags: [ETIKET, ...(etiketler.some((t) => t.startsWith(GELDI)) ? [] : [GELDI + kaynak])] });
    if (!e.ok) throw new Error('etiket ' + e.durum);
    // Buradan sonrası kaydı bozmaz: not, girişte kontrol eden için yazılan ad ve ofisi saklar; Zoom bağlantısı okunamazsa e-postada zaten var.
    const [, degerler] = await Promise.all([
      crm(`/contacts/${id}/notes`, { body: `7 Ocak kaydı: ${ad}${ofis ? ', ' + ofis : ''}${eposta && telefon ? ', ' + telefon : ''}. Geldiği yer: ${kaynakAdi}${k && eposta ? ', başkasına gönderilen bağlantıyla' : ''}` }).catch(() => null),
      crm(`/locations/${konum}/customValues`).catch(() => null),
      crm(`/contacts/${id}/tags`, { tags: [ILGI] }, 'DELETE').catch(() => null),
    ]);
    const zoom = String(
      degerler?.veri?.customValues?.find((d: { fieldKey?: string }) => d.fieldKey?.includes('etkinlik_zoom_baglantisi'))?.value ?? '',
    );
    return reply(200, { ok: true, ...(zoom.startsWith('https://') ? { zoom } : {}) });
  } catch (e) {
    console.error('kayit', (e as Error).message);
    return reply(502, { error: 'crm' });
  }
});
