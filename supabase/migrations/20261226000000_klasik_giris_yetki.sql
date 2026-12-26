-- Eğitimlerim girişi: klasik-giris fonksiyonu (service_role) alıcı listesini okur.
-- Sunucu rolü, sonradan açılan tablolarda okuma yetkisini kendiliğinden almıyor; yalnız okuma verilir.

grant select on public.legacy_access to service_role;
