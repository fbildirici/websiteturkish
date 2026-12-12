# Fatih Bildirici Kisisel Site

Fatih Bildirici'nin yapay zeka arastirmalari, konusmalari, podcast icerikleri, akademik calismalari ve iletisim sayfalarini iceren statik web sitesi.

## Icerik

- `index.html`: Ana sayfa
- `hakkinda.html`: Biyografi ve newsroom akisi
- `hizmetler.html`: Egitim, konusma ve danismanlik sayfasi
- `gelismeler.html`: Yazilar, haberler ve dinamik kart listesi
- `podcast.html`: Podcast RSS uzerinden bolum listesi
- `akademik.html`: Akademik calismalar ve kaynaklar
- `iletisim.html`: Iletisim formu
- `aydinlatma-metni.html`, `acik-riza-metni.html`, `gizlilik-politikasi.html`: Yasal metinler

## Calistirma

Statik dosyalar dogrudan acilabilir; yerel gelistirme icin basit bir HTTP sunucu kullanabilirsiniz:

```bash
python3 -m http.server 8080
```

Ardindan tarayicida `http://localhost:8080` adresini acin.

## Notlar

- Site saf HTML, CSS ve JavaScript ile calisir; build adimi yoktur.
- Podcast bolumleri RSS kaynagindan ve tarayici cache'inden yuklenir.
- Bulten formlari Substack abonelik endpoint'ine gider.
- Ortak header/footer bloklari su an HTML dosyalarinda tekrar eder; site buyurse basit bir static generator veya partial sistemi onerilir.

## Gorsel varliklar (Aralik 2026)

- `assets/images/fatih-hero-clean.png`: mevcut LatentShift fotografina built-in imagegen ile kenar temizligi uygulanan saydam ana dosya. Orijinal korunur.
- `assets/images/fatih-hero-clean-{480,800,1149}.webp`: yalnizca yeniden boyutlandirma ve WebP kodlama uygulanmis responsive turevler.
- `assets/images/research/xrl-taxonomy.svg`: XRL derlemesinin mekanizma, kapsam ve bicim eksenlerini anlatan yerel vektor sema.
- `assets/images/research/feynman-guide.svg`: kavramsal okuma rehberi; makalenin deney sonucu veya yonteminin birebir aktarimi degildir.
- `assets/images/social/*.jpg`: 1200 x 630 tipografik sosyal paylasim kapaklari. Ilgili sayfalarin Open Graph ve Twitter metadata alanlarina baglidir; bazi yeni konusma/yayin kapaklari sonraki detay sayfalari icin de hazirdir.

Fotograf duzenleme promptu (built-in imagegen; CLI kullanilmadi):

> Use case: background-extraction. Edit target: existing transparent cutout photo of Fatih Bildirici holding a microphone. Remove only the stray red fringe along hair and ears and clean the cutout edge. Preserve the exact person's identity, face, expression, glasses, hair, clothes, hands, microphone, clicker, pose, crop and lighting. No beautification, no new details, no text. Keep genuinely transparent background. Return a faithful cleaned version of this same photograph for a personal website hero.

Icerik kaynaklari: Politeknik [XRL derlemesi](https://dergipark.org.tr/tr/pub/politeknik/article/1866471), [El-Cezeri](https://doi.org/10.31202/ecjse.1608747), [HCI-E ozet kitabi](https://hci-e.com/images/HCI-E2025%20BoA.pdf#page=62), [DevFest Eskisehir](https://devfest.gdgesk.com/), [LatentShift kaydi](https://www.youtube.com/watch?v=t7acvp-T4_I). Feynman bildirisi ResearchGate bibliyografik kaydina baglidir; yayin sunucusuna dogrudan erisim dogrulanamadi. HSD etkinligi gerceklesme/kayit bilgisi dogrulanmadigi icin arsive eklenmedi. Etkinlik duyurulari gerceklesmis konusma olarak etiketlenmez.
