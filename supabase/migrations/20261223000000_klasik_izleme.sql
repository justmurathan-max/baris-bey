-- Eğitimlerim sayfası: klasik erişim sahipleri (legacy_access) e-posta koduyla girer ve
-- yalnız satın aldıkları setin bölümlerini görür. Akademi profili açılmaz; panele giremezler.
-- Bölüm listesi ve video kimlikleri depoda tutulmaz, veritabanına ayrı bir komutla yazılır.

begin;

create table public.classic_lessons (
  id integer primary key,
  product text not null check (product in ('ss', 'gus')),
  sort integer not null,
  section text not null default '',
  title text not null,
  coaching boolean not null default false,
  vimeo_id bigint not null,
  vimeo_hash text check (vimeo_hash ~ '^[0-9a-f]{6,20}$'),
  duration_s integer not null default 0 check (duration_s >= 0),
  unique (product, sort)
);

create table public.classic_progress (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  lesson_id integer not null references public.classic_lessons (id) on delete cascade,
  done_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- Oturumdaki kişinin hakları. Adres, oturumun değil auth.users kaydının adresidir:
-- kullanıcı kendi verisini değiştirerek başkasının hakkını alamaz.
create or replace function private.klasik_haklar() returns text[]
language sql stable security definer set search_path = '' as $$
  select coalesce((
    select l.products from public.legacy_access l
      join auth.users u on lower(u.email) = lower(l.email)
     where u.id = (select auth.uid())
     limit 1), '{}'::text[])
$$;
revoke all on function private.klasik_haklar() from public;
grant execute on function private.klasik_haklar() to authenticated;

alter table public.classic_lessons enable row level security;
alter table public.classic_progress enable row level security;
revoke all on public.classic_lessons, public.classic_progress from anon, authenticated;
grant select on public.classic_lessons to authenticated;
grant select, insert, delete on public.classic_progress to authenticated;

create policy "klasik bölüm: hak sahibi okur" on public.classic_lessons for select to authenticated
  using (product = any ((select private.klasik_haklar())::text[]) or (select private.is_merkez()));
create policy "klasik ilerleme: kendi kaydını okur" on public.classic_progress for select to authenticated
  using (user_id = (select auth.uid()));
create policy "klasik ilerleme: hakkı olan bölümü işaretler" on public.classic_progress for insert to authenticated
  with check (user_id = (select auth.uid()) and exists (
    select 1 from public.classic_lessons c where c.id = lesson_id
       and c.product = any ((select private.klasik_haklar())::text[])));
create policy "klasik ilerleme: kendi kaydını siler" on public.classic_progress for delete to authenticated
  using (user_id = (select auth.uid()));

-- Sayfa açılışı: ad ve ürünler. İlk girişte merkezdeki listede erişim "Açıldı" olur.
create or replace function public.classic_open() returns jsonb
language plpgsql volatile security definer set search_path = '' as $$
declare r public.legacy_access;
begin
  select l.* into r from public.legacy_access l
    join auth.users u on lower(u.email) = lower(l.email)
   where u.id = (select auth.uid()) limit 1;
  if not found then return jsonb_build_object('name', '', 'products', '[]'::jsonb); end if;
  if r.status <> 'acildi' and cardinality(r.products) > 0 then
    update public.legacy_access set status = 'acildi' where id = r.id;
  end if;
  return jsonb_build_object('name', r.full_name, 'products', to_jsonb(r.products));
end $$;
revoke all on function public.classic_open() from public, anon;
grant execute on function public.classic_open() to authenticated;

commit;
