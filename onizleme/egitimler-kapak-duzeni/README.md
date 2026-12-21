# Eğitimler sayfası: kapak düzeni çalışması

Mentor panelindeki **Eğitimler** sayfasında on eğitimin kapaklarının nasıl dizileceği üzerine yapılan çalışma. Beş turda denenen yerleşimler, varılan sonuç ve açık noktalar burada.

Son hâl `egitimler-mozaik` dalında. `main` ve canlı site değişmedi; yayına alınması ayrı bir karar.

## Son hâl: mozaik

![Mozaik, masaüstü](gorseller/5-mozaik-son.jpg)

- On eğitim sırasız, büyüklü küçüklü bir mozaikte durur. Numara, çizgi, "önerilen sıra" yok; sayfanın alt başlığı da bunu söyler ("Aralarında zorunlu sıra yok").
- Üst sırada yalnız iki büyük kapak var. Alt bölüm 3, 4 ve 3 sütunluk üç şerit; şeritlerin kesim yerleri farklı olduğu için kapaklar iç içe geçer, boydan boya yatay bir çizgi oluşmaz.
- Boylar (1440 px genişliğinde ekranda):

  | Biçim | Kapak | Boy | Eğitimler |
  | --- | --- | --- | --- |
  | `xl` | en büyük, yatay | 658×546 | Doğru Fiyat |
  | `l` | büyük, dik | 434×546 | Kişisel Başarı, Kişisel Marka, Portföy Almada |
  | `mp` | orta, dik | 323×434 | İşlem Kapanış, İtirazlar |
  | `sk` | küçük, kare | 323×323 | Sahibinden Satılık, Alıcılar, Beyin Yönetimi, Dolu Danışman |

  Bugünkü sayfada her kapak 206×310; yeni düzende en küçük kapak da ondan büyük.
- Kimin büyük duracağı şimdilik bölüm sayısına göre: en çok bölümü olan dört eğitim büyük, sonraki ikisi orta, kalan dördü küçük.
- Kapağın üstünde ofisteki durum (planlandı, devam ediyor, tamamlandı) ve, büyük ve orta kapaklarda, bölüm sayısı yazar. Mentorun ön izlemesi yarımsa kapağın altında ilerleme çizgisi, bittiyse büyük kapakta tik görünür.
- Büyük kapaklarda eğitimin tek cümlelik amacı ve "Tanıtımı izle" düğmesi hep görünür. Orta ve küçük kapaklarda başlık, amaç ve durum kapağın üstüne gelince (ya da klavyeyle odaklanınca) çıkar.
- Kapağa tıklayınca eğitimin sayfası açılır. "Tanıtımı izle" eğitimin tanıtım adımını açar.
- Üstteki süzgeç (Devam eden, Planlanan…) kapakları kaldırmaz: uymayanlar soluklaşır ve tıklanamaz, mozaik yerinde kalır.

Tablet ve telefonda aynı kapaklar 8 ve 4 sütunluk ızgaraya yeniden dizilir:

![Mozaik, tablet ve telefon](gorseller/5-mozaik-tablet-telefon.jpg)

## Nasıl bakılır

Dalı indirip `site/akademi.html` dosyasını tarayıcıda açın, adresin sonuna `#mentor/egitimler` ekleyin. Giriş yapmadan örnek verilerle açılır.

```
git fetch origin
git checkout egitimler-mozaik
```

## Kodda nerede

- `akademi-kaynak/3-mentor.js`: "Eğitimler sayfası" bölümü. `KJ_MOZ` listesi `[eğitim, biçim]` çiftlerinden oluşur; kapaklar bu sırayla ızgaradaki on alana oturur. **Bir eğitimi büyütmek ya da küçültmek için listede iki eğitimin kodunu yer değiştirmek yeter**, biçimler yerinde kalır.
- `akademi-kaynak/a.css`: sondaki "EĞİTİMLER: MOZAİK" bölümü. `.kz-n1` … `.kz-n10` alanları kapakların ızgaradaki yeridir; geniş içerik alanı, 940 px'ten dar (tablet) ve 560 px'ten dar (telefon) alan için ayrı ayrı yazılmıştır.
- `akademi-kaynak/5-session.js`: `openSession` dördüncü bir değer alır; "Tanıtımı izle" ön izlemeyi ilk adımdan açar.
- Değişiklikten sonra `python3 akademi-kaynak/build.py` ile `site/akademi.html` yeniden üretilir.

## Turlar

| Tur | İstenen | Yapılan | Görüntü |
| --- | --- | --- | --- |
| 0 | | Bugünkü sayfa: beşerli iki sıra, hepsi aynı boy | [0-bugunku](gorseller/0-bugunku.jpg) |
| 1 | Kolaj gibi, baştan sona izlenecek sıraya göre adım adım bir hat | Sıralı üç yerleşim: çift kapak, yol hattı, sahne | [1a](gorseller/1a-cift-kapak.jpg), [1b](gorseller/1b-yol-hatti.jpg), [1c](gorseller/1c-sahne.jpg) |
| 2 | Sıra kalksın; dağınık, bazıları büyük bazıları küçük, asimetrik | Sırasız iki yerleşim: Mozaik ve Serbest. Mozaik seçildi | [2a](gorseller/2a-mozaik.jpg), [2b](gorseller/2b-serbest.jpg) |
| 3 | Üst sıradaki küçükler çıksın, diğerleri büyüsün | Üstte yalnız iki büyük kapak, ızgara 12 sütundan 10'a | [3](gorseller/3-mozaik-iki-buyuk.jpg) |
| 4 | Daha asimetrik; alttakilerin bazıları büyüsün | Alt bölüm iç içe geçen üç şerit | [4](gorseller/4-mozaik-asimetrik.jpg) |
| 5 | Alttakiler de büyüsün | Alt kapaklar büyüdü: son hâl | [5](gorseller/5-mozaik-son.jpg) |

Eski turların kodu `yamalar/` klasöründe duruyor. Her yama tek başına, canlıdaki sürümün (`a14ab0d`) üstüne uygulanır ve derlenmiş `site/akademi.html` dosyasını da içerir; o sürümlerde sayfanın üstünde yerleşimler arasında geçiş düğmesi vardır:

```
git checkout -b deneme a14ab0d
git show origin/egitimler-mozaik:onizleme/egitimler-kapak-duzeni/yamalar/2-mozaik-ve-serbest.patch | git apply
```

## Açık noktalar

- **Hangi eğitimler büyük dursun?** Şimdilik bölüm sayısına göre. Barış Bey'in öne çıkarmak istediği eğitimler belli olunca `KJ_MOZ` listesinde yer değiştirmek yeter.
- **Tanıtım videoları henüz yok.** "Tanıtımı izle" tanıtım adımını açıyor; video eklenene kadar o adımda "Bu bölümün videosu henüz eklenmedi" yazıyor.
- **Sayfa uzadı.** 1440 px genişlikte mozaik 1662 px yüksekliğinde (bugünkü ızgara 854 px); sayfanın tamamı 1779 px'ten 2587 px'e çıktı. Fazla gelirse alt bölüm kısaltılabilir.
- **Dokunmatik ekran.** Orta ve küçük kapakların üstüne gelince çıkan bilgi dokunmatik ekranda görünmez; kapağa dokununca eğitimin sayfası açılır.

## Yapılan denemeler

Dalın derlemesinde, örnek verilerle:

- On kapak üç genişlikte (1440, 820, 390 px) taşmadan ve üst üste binmeden oturuyor; yatay kaydırma yok.
- Kapağa tıklama, "Tanıtımı izle", süzgeç, üstüne gelince ve klavyeyle odaklanınca çıkan bilgi çalışıyor.
- Klavye sırası üç genişlikte de ekrandaki sırayla aynı. Tablet ve telefonda dizilim değiştiği için kapaklar kaynakta ekrandaki sıraya göre yeniden sıralanır (`kjSirala`).
- Her kapağın ve düğmenin ekran okuyucu için adı var ("Doğru Fiyatlı Portföy Almada Ustalık. 17 bölüm. Grup A: 4 Ocak. Ön izleme: %35.").
- Sayfa ve konsol hatası yok.
