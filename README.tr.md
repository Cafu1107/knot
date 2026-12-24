# Knot

**Kravat ya da ip düğümü bağlamayı Meta Ray-Ban Display gözlükte, adım adım ve 3D olarak öğren.**

[English](README.md)

<img src="docs/demo.gif" width="360" alt="600×600 gözlük ekranında Knot: ders seç, basit düğümün adımlarını izle, görüntüyü çevir">

Knot, Meta Ray-Ban Display gözlüğün 600×600 ekranı için küçük bir web uygulaması. Her ders bir sonraki hareketi kısa bir 3D döngü olarak gösterir. Ellerin kravattayken sonraki adıma geçmek için çimdik yap ya da kaydır.

> **Durum: deneysel.** Dersler ekranda ve bir ip simülasyonunda kontrol edildi. Henüz **gerçek kravat, gerçek ip ya da gerçek gözlükle denenmedi.** Yanlış görünen bir adım varsa issue aç.

## Dene

**Bilgisayarında:** uygulamayı Chrome'da aç ve Meta'nın [Ray-Ban Display Simulator](https://chromewebstore.google.com/detail/meta-ray-ban-display-simu/jpjlmmodokemlepklkdbimceggpbjcll) eklentisini aç. Ok tuşları parmak kaydırma, Enter çimdik, Escape geri tuşudur.

**Gözlüğünde:** Meta AI uygulamasında **Devices** → **Display Glasses settings** → **App connections** → **Web apps** → **Add a web app** yolunu izle, ad olarak *Knot* yaz ve uygulamanın adresini gir.

## Dersler

| Kravatlar | İp düğümleri |
| --- | --- |
| Basit düğüm (four-in-hand) | İzbarço (bowline) |
| Yarım Windsor | Camadan bağı |
| Windsor | İki yarım kroç |
| Pratt (Shelby) | Gergi bağı |
| Nicky | Kazık bağı |
| Kelvin | Iskota bağı |
| Victoria | Balıkçı düğümü |
| Plattsburgh | Sekiz düğümü |
| Oriental | Yanlış camadan (sık yapılan hata, camadan bağının yanında) |
| Papyon |  |

**Hangi düğüm?** (listenin başında) yakanı ve kravatını ya da ipin ne işe yarayacağını sorar, bir iki ders önerir. **Boyun** ayarını seçersen kravat dersleri geniş ucun ne kadar aşağıdan başlayacağını söyler. Ortalama vücut oranlarından hesaplanır, başlangıç noktası olarak gör.

İp düğümleri paket, çadır ve çamaşır ipi gibi günlük işler için. **Knot'u tırmanma, kurtarma ya da yük kaldırma düğümlerini öğrenmek için kullanma.**

## Kontroller

| Gözlük (Neural Band) | Klavye | Telefon ya da bilgisayar |
| --- | --- | --- |
| Sola / sağa kaydır: adım | ← / → | Resmin altındaki düğmeler |
| Yukarı / aşağı kaydır: görüntüyü çevir | ↑ / ↓ | Sürükle |
| Çimdik: durdur | Enter | Dokun |
| Geri: tüm düğümler | Esc | "Tüm düğümler" |

**Eller serbest** adımları sesli okur ve üç turdan sonra kendisi ilerler. **Ağır çekim** her hareketi %60 hızda oynatır. Bitirdiğin derslere tik konur ve liste bunları sayar; birkaç gün sonra listenin başında birini hâlâ hatırlayıp hatırlamadığın sorulur. Hepsi yalnızca senin cihazında saklanır.

**Türkçe ve İngilizce.** Cihaz dili Türkçeyse Knot Türkçe açılır. Listenin son satırı dili değiştirir.

## Çalıştırma

```sh
npm install
npm run dev      # http://localhost:4180
npm run build    # dist/ içinde statik site
```

Bir dersi doğrudan adıyla açabilirsin, örneğin `#bowline`.

## Nasıl çalışıyor

- **Framework ve 3D kütüphanesi yok.** Küçük bir WebGL2 çizici kravatları şerit, ipleri tüp olarak çizer. Derleme yaklaşık 50 kB (sıkıştırılmış).
- **Kravatlar** her adım için birkaç kontrol noktasıdır. Bu noktalar sabit uzunlukta bir eğri boyunca dizilir, ara pozlar karıştırılarak hareket oluşur.
- **İpler** gevşek hâlde, kesişmeleriyle birlikte [tools/knots.mjs](tools/knots.mjs) içinde çizilir. [tools/bake.mjs](tools/bake.mjs) onları küçük bir ip simülasyonunda sıkar; ip kendi içinden geçmez.
  - Simülasyon bir düğümün doğru düğüm olduğunu kanıtlayamaz. Her düğümün üst/alt geçiş sırası tanımıyla elle karşılaştırıldı.
  - `node tools/bake.mjs --check` (CI'da ve her yayından önce çalışır) bir ip farklı geçerse hata verir: sekiz düğümü ve camadan düğümü standart sıralarına, diğer beşi elle kontrol edildiklerinde sabitlenen sıraya göre. `src/rope-data.ts` çizimlerden eskiyse de hata verir.
  - Henüz hiçbir ders gerçek bir kravat ya da iple denenmedi. Bu test mağazaya çıkmadan önce yapılacak.
- Gözlükte siyah saydam görünür. Bu yüzden her şey siyah üstüne çizilir, gömlek yalnızca birkaç çizgidir.
- İlk açılıştan sonra internetsiz çalışır. Her derleme yeni bir önbellek alır, böylece güncellemeler cihaza ulaşır.

## Testler

```sh
npm test                       # her adımın Türkçesi var, her ders çizilebiliyor
node tools/bake.mjs --check    # ip düğümleri doğru geçiyor, pişmiş veri güncel
node tools/budget.mjs          # derlemeden sonra: JS + CSS sıkıştırılmış 100 kB altında
```

## Gizlilik

Knot hiçbir veri toplamaz ve sunucusu yoktur. Bkz. [gizlilik, şartlar ve veri silme](public/privacy.html).

## Lisans

[MIT](LICENSE)
