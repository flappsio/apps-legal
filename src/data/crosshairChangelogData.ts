export interface ChangelogChangeCategory {
  category: { tr: string; en: string };
  iconType: "feature" | "improvement" | "fix" | "design";
  items: { tr: string; en: string }[];
}

export interface ChangelogRelease {
  version: string;
  buildNumber: string | number;
  date: { tr: string; en: string };
  isLatest?: boolean;
  type: { tr: string; en: string };
  category: ("major" | "features" | "improvements" | "fixes")[];
  title: { tr: string; en: string };
  description: { tr: string; en: string };
  highlights?: { tr: string; en: string }[];
  changes: ChangelogChangeCategory[];
}

export const CROSSIO_CHANGELOG_DATA: ChangelogRelease[] = [
  {
    version: "v1.9.4",
    buildNumber: "Build 50–53",
    date: { tr: "30 Kasım – 3 Aralık 2026", en: "November 30 – December 3, 2026" },
    type: { tr: "Kapalı Test", en: "Closed Testing" },
    category: ["major", "features", "improvements", "fixes"],
    title: {
      tr: "Quick Settings Tile, 37 Renkli Vektör Nişangah, Canlı Oyun İçi Panel ve 17 Dil",
      en: "Quick Settings Tile, 37 Multicolor Crosshairs, Live In-Game Panel & 17 Languages",
    },
    description: {
      tr: "Uygulamayı açmadan Android Hızlı Ayarlar panelinden tek dokunuşla nişangah kontrolü, yenilenen canlı oyun içi kontrol paneli, tüm nişangahlar için siyah dış çizgi (Outline), 37 hazır çok renkli vektör nişangah, 7 yeni PRO şekil ve 17 dil desteği kapalı testte.",
      en: "Toggle your crosshair directly from Android Quick Settings without opening the app, customize live with the redesigned in-game panel, enable global black outlines, explore 37 multicolor vector crosshairs and 7 new PRO shapes in closed testing, localized in 17 languages.",
    },
    highlights: [
      { tr: "Android Quick Settings Tile ile Tek Dokunuşla Kontrol", en: "One-Tap Android Quick Settings Tile" },
      { tr: "37 Çok Renkli Vektör Nişangah + 7 Yeni PRO Şekil", en: "37 Multicolor Vector Crosshairs + 7 New PRO Shapes" },
      { tr: "Canlı Oyun İçi Kontrol Paneli (Çift Dokunuşla Gizleme)", en: "Redesigned Live In-Game Panel (Double-Tap Hide)" },
      { tr: "Tüm Nişangahlar İçin Siyah Dış Çizgi (Outline)", en: "Global Black Outline Support for All Crosshairs" },
      { tr: "17 Küresel Dil Desteği", en: "17 Global Languages Supported" },
    ],
    changes: [
      {
        category: { tr: "Yeni Özellikler", en: "New Features" },
        iconType: "feature",
        items: [
          {
            tr: "Quick Settings Tile (PRO): Uygulamayı açmadan Android bildirim/hızlı ayarlar panelinden tek dokunuşla nişangahı açıp kapatın.",
            en: "Quick Settings Tile (PRO): Toggle your crosshair overlay directly from the Android Quick Settings shade without launching the app.",
          },
          {
            tr: "37 Çok Renkli Vektör Nişangah ('Renkli' Sekmesi): 2/3/4 sütun görünümü, şablondan doğrudan düzenleme ve şeffaf PNG dışa aktarma desteği.",
            en: "37 Multicolor Vector Crosshairs ('Colorful' Tab): Browse in 2/3/4-column layouts, edit directly from templates, and export as transparent PNG.",
          },
          {
            tr: "7 Yeni PRO Şekil: Chevron, Parçalı Halka, T-Cross, Mil-Dot, İçbükey Oklar, Shuriken ve Parıltı şekilleri editöre eklendi.",
            en: "7 New PRO Editor Shapes: Added Chevron, Segmented Ring, T-Cross, Mil-Dot, Concave Arrows, Shuriken, and Sparkle with refined corner joins.",
          },
          {
            tr: "Tüm Nişangahlar İçin Siyah Dış Çizgi (Outline, PRO): Parlak ve karanlık haritalarda kaybolmayı önleyen yüksek kontrastlı dış çizgi ve 17 dil çevirisi.",
            en: "Global Black Outline (PRO): High-contrast outline support across all crosshairs for bright and dark maps, fully localized in 17 languages.",
          },
          {
            tr: "Yenilenen Oyun İçi Kontrol Paneli: Oyundan çıkmadan canlı nişangah, renk (siyah dahil) ve preset değiştirme, çift dokunuşla gizleme, sürüklerken şeffaflaşma ve ücretsiz 3 kayıt sayacı.",
            en: "Redesigned In-Game Control Panel: Switch crosshairs, colors (including black), and presets live without leaving your game, double-tap to hide, and fade while dragging.",
          },
          {
            tr: "Yenilikler (What's New) Penceresi: Sürüm sonrası yeni özellikleri canlı önizlemeyle tanıtan bilgilendirme ekranı eklendi.",
            en: "What's New Preview Modal: Discover newly added features with live interactive previews right after updating.",
          },
        ],
      },
      {
        category: { tr: "Düzeltmeler & Hassasiyet", en: "Fixes & Precision" },
        iconType: "fix",
        items: [
          {
            tr: "Asimetrik Şekil Merkezleme: Beşgen, üçgen, yıldız ve T-Cross döndürme sırasındaki merkez kayması giderildi; ACOG 4x ucu tam merkeze hizalandı.",
            en: "Asymmetric Shape Centering: Fixed rotation center drift on pentagon, triangle, star, and T-Cross shapes; aligned ACOG 4x tip to exact center.",
          },
          {
            tr: "Quick Settings Tile Soğuk Başlangıç: Tüm sekmelerin ve güncel X/Y konumunun doğru yüklenmesi sağlandı; izin eksikliğinde otomatik sabitleme akışı eklendi.",
            en: "Quick Settings Cold Start: Ensured accurate X/Y coordinates and tab state on cold launch, with automatic pin flow if permission is needed.",
          },
          {
            tr: "Oyun İçi Panel Hotfix’leri: Uygulama kapalıyken profil kaydetme, nişangâh listelerinin anlık eşitlenmesi ve panelin altındaki gereksiz dokunma alanının kaldırılması.",
            en: "In-game panel hotfixes: Save presets while the app is closed, sync crosshair lists immediately, and remove the touch-blocking area beneath the panel.",
          },
        ],
      },
    ],
  },
  {
    version: "v1.9.2 & v1.9.3",
    buildNumber: "Build 44–49",
    isLatest: true,
    date: { tr: "14 - 28 Kasım 2026", en: "November 14 - 28, 2026" },
    type: { tr: "Hız, Tablet & Küresel Dil", en: "Speed, Tablet & Localization" },
    category: ["features", "improvements", "fixes"],
    title: {
      tr: "Daha Hızlı Açılış, Tablet Düzeni, Japonca Dil Desteği ve Hızlı Eylemler",
      en: "Faster Launch, Tablet Layout, Japanese Localization & Quick Actions",
    },
    description: {
      tr: "Uygulama açılış hızı optimize edildi, büyük ekran ve tabletler için maksimum nişangah boyutu ile çoklu sütun düzeni iyileştirildi, Japonca dil desteği ve uygulama kısayolları (Quick Actions) eklendi.",
      en: "Optimized app startup speed, expanded maximum crosshair size and multi-column layouts for tablets, added Japanese localization, GDPR/UMP consent support, and Android Quick Actions.",
    },
    changes: [
      {
        category: { tr: "Yeni Özellikler & İyileştirmeler", en: "New Features & Improvements" },
        iconType: "feature",
        items: [
          {
            tr: "Tablet ve Büyük Ekran İyileştirmesi: Ekran boyutuna göre artırılmış maksimum nişangah boyutu ve çoklu sütun kütüphane düzeni.",
            en: "Tablet & Large Screen Support: Increased maximum crosshair size scaling and improved multi-column layouts for tablets.",
          },
          {
            tr: "Japonca Dil Desteği & GDPR/UMP Rıza Yönetimi: Japonca tam yerelleştirme ve AB/BK kullanıcıları için şeffaf rıza yönetimi eklendi.",
            en: "Japanese Localization & GDPR/UMP Consent: Full Japanese language support and transparent consent management for EEA/UK users.",
          },
          {
            tr: "Uygulama Kısayolları (Quick Actions): Ana ekran simgesine uzun basarak doğrudan Tanılama (Diagnostics) ve hızlı işlemlere erişim.",
            en: "App Shortcuts (Quick Actions): Long-press the app icon to jump directly to Diagnostics and key overlay actions.",
          },
        ],
      },
    ],
  },
  {
    version: "v1.9.0 & v1.9.1",
    buildNumber: "Build 41 - 43",
    date: { tr: "30 Ekim - 9 Kasım 2026", en: "October 30 - November 9, 2026" },
    type: { tr: "Kararlılık & 5 Yeni Dil", en: "Stability & 5 New Languages" },
    category: ["features", "improvements"],
    title: {
      tr: "Otomatik Kurtarma (Watchdog) Servisi, Akıllı Tanılama ve 5 Yeni Dil",
      en: "Auto-Recovery Watchdog Service, Smart Diagnostics & 5 New Languages",
    },
    description: {
      tr: "Arka planda pil tasarrufu nedeniyle kapanan nişangahlar için bekçi servisi (OverlayWatchdogService) ve akıllı tanılama ipuçları eklendi; Arapça, Endonezce, Vietnamca, Çince ve İtalyanca dil destekleri yayınlandı.",
      en: "Added OverlayWatchdogService to detect and recover overlays stopped by aggressive battery savers, smart diagnostics, and 5 new languages: Arabic, Indonesian, Vietnamese, Chinese, and Italian.",
    },
    changes: [
      {
        category: { tr: "Kesintisiz Katman & Dil Genişlemesi", en: "Reliable Overlay & Languages" },
        iconType: "feature",
        items: [
          {
            tr: "Otomatik Kurtarma Bekçi Servisi (OverlayWatchdogService): Sistem veya pil tasarrufu nişangahı kapattığında algılar, pil optimizasyonu kontrolü ve tek dokunuşla yeniden sabitleme bildirimi sunar.",
            en: "Overlay Watchdog & Auto-Recovery: Detects when Android battery savers stop the overlay and provides instant recovery notifications and battery diagnostics.",
          },
          {
            tr: "5 Yeni Dil Desteği: Arapça, Endonezce, Vietnamca, Çince ve İtalyanca çevirileri eklendi.",
            en: "5 New Languages: Added full localization for Arabic, Indonesian, Vietnamese, Chinese, and Italian.",
          },
          {
            tr: "Akıllı Tanılama İpuçları: Overlay izin ve arka plan kısıtlamalarını cihaz bazında tespit eden yardımcı tanılama ekranı.",
            en: "Smart Diagnostics: Built-in troubleshooting hints detecting device-specific overlay permissions and background limits.",
          },
        ],
      },
    ],
  },
  {
    version: "v1.8.2 – v1.8.8",
    buildNumber: "Build 32 - 39",
    date: { tr: "5 - 28 Ekim 2026", en: "October 5 - 28, 2026" },
    type: { tr: "Animasyon & Tablet", en: "Animations & Compatibility" },
    category: ["features", "improvements", "fixes"],
    title: {
      tr: "Animasyonlu Nişangah Efektleri, Tablet/TV Uyumluluğu ve Rehberli Turlar",
      en: "Animated Crosshair Effects, Tablet/TV Compatibility & Guided Tours",
    },
    description: {
      tr: "Nabız, nefes, dönüş ve parlama gibi premium nişangah animasyonları, telefon donanımı olmayan tablet/TV cihazlar için genişletilmiş uyumluluk ve ilk kullanım turları eklendi.",
      en: "Introduced animated crosshair effects (Pulse, Breathing, Spin, Glow), expanded compatibility for tablets and non-telephony devices, and added guided onboarding tours.",
    },
    changes: [
      {
        category: { tr: "Görsel Efektler & Uyumluluk", en: "Visual Effects & Compatibility" },
        iconType: "feature",
        items: [
          {
            tr: "Animasyonlu Nişangah Sistemi (PRO): Nabız (Pulse), Nefes (Breathing), Dönüş (Spin) ve Parlama (Glow) animasyon efektleri eklendi.",
            en: "Animated Crosshair Effects (PRO): Added Pulse, Breathing, Spin, and Glow effects with a dedicated animation selector.",
          },
          {
            tr: "Tablet & Geniş Cihaz Uyumluluğu: Telefon donanımı olmayan Android tablet ve cihazlar için uyumluluk açıldı.",
            en: "Tablet & Broader Device Compatibility: Enabled full support for Android tablets and devices without telephony hardware.",
          },
          {
            tr: "Rehberli İlk Kullanım Turları: Hassas konumlandırma, hızlı ayarlar ve nişangah kütüphanesi için adım adım etkileşimli turlar.",
            en: "Guided Onboarding Tours: Interactive first-use walkthroughs for precision positioning, quick settings, and the crosshair library.",
          },
        ],
      },
    ],
  },
  {
    version: "v1.8.0",
    buildNumber: "Build 31",
    date: { tr: "22 Eylül 2026", en: "September 22, 2026" },
    type: { tr: "Büyük Güncelleme", en: "Major Release" },
    category: ["major", "features", "improvements"],
    title: {
      tr: "Büyük Dönüşüm: Özel Nişangah Stüdyosu, Galeri ve Yenilenen Tasarım",
      en: "Major Overhaul: Custom Crosshair Studio, Gallery Import & Modern Interface",
    },
    description: {
      tr: "Crossio için şimdiye kadar geliştirilen en kapsamlı sürüm! Sıfırdan piksel hassasiyetinde kendi nişangahınızı tasarlayabileceğiniz Stüdyo motoru, cihazınızdan görsel aktarma (Galeri), 11 dil desteği ve tamamen yenilenen modern ana sayfa kontrol paneli yayında.",
      en: "The most comprehensive update in Crossio history! Introducing the pixel-perfect Crosshair Studio to build designs from scratch, local gallery PNG import, 11 languages, and an all-new modern home dashboard.",
    },
    highlights: [
      { tr: "Piksel Hassasiyetli Özel Nişangah Stüdyosu", en: "Pixel-Perfect Custom Crosshair Studio" },
      { tr: "Galeriden Şeffaf PNG İçe Aktarma", en: "Transparent Gallery PNG Import" },
      { tr: "Yenilenen Modern Ana Sayfa & Kontrol Paneli", en: "Revamped Modern Home & Dashboard" },
      { tr: "24 Saatlik Premium Deneme Erişimi", en: "24-Hour Rewarded Premium Trial" },
      { tr: "11 Küresel Dil Desteği", en: "11 Global Languages Supported" },
    ],
    changes: [
      {
        category: { tr: "Yeni Özellikler", en: "New Features" },
        iconType: "feature",
        items: [
          {
            tr: "Özel Nişangah Stüdyosu: İç ve dış çizgiler, uzunluk, kalınlık, aralık, opaklık, merkez nokta ve 360° serbest döndürme kontrolleriyle kendi nişangahınızı sıfırdan oluşturun.",
            en: "Custom Crosshair Studio: Build your personal crosshair from scratch with complete controls over inner/outer lines, thickness, length, spacing, opacity, center dot, and 360° rotation.",
          },
          {
            tr: "Galeri İçe Aktarma: Cihazınızdaki herhangi bir PNG görselini nişangah olarak aktarın, şeffaflığını kırpın ve Crossio albümünüzde saklayın.",
            en: "Gallery Import: Import any PNG graphic from your device, trim transparent padding, and store it directly in your Crossio album.",
          },
          {
            tr: "24 Saatlik Premium Deneme: Kısa bir ödüllü video izleyerek veya özel fırsatlarla tüm stüdyo ve katman araçlarına 24 saat sınırsız erişim hakkı kazanın.",
            en: "24-Hour Rewarded Trial: Watch a quick rewarded video or redeem special offers to enjoy full access to all studio tools for 24 hours.",
          },
          {
            tr: "11 Dil Desteği: Türkçe, İngilizce, Rusça, Fransızca, Almanca, İspanyolca, Portekizce, Filipince, Hintçe ve Tayca dillerinde tam yerelleştirme.",
            en: "11 Languages: Complete native localization for Turkish, English, Russian, French, German, Spanish, Portuguese, Filipino, Hindi, and Thai.",
          },
        ],
      },
      {
        category: { tr: "Ekran Katmanı & Arayüz İyileştirmeleri", en: "Overlay & Interface Improvements" },
        iconType: "improvement",
        items: [
          {
            tr: "Yenilenen Modern Ana Sayfa: Şık koyu tema, dinamik arka plan efektleri ve çok daha hızlı, akıcı bir gezinme deneyimi.",
            en: "Revamped Modern Home Screen: Sleek dark theme, dynamic background accents, and a much faster, smoother navigation experience.",
          },
          {
            tr: "Kalıcı Bildirim Üzerinden Hızlı Kontrol: Ekranın üstündeki bildirim çubuğundan tek dokunuşla nişangah katmanını anında durdurabilme veya yeniden başlatabilme.",
            en: "Quick Control via Notification: Pause or resume the crosshair overlay directly from your device notification drawer with a single tap.",
          },
          {
            tr: "Pil Optimizasyonu Rehberi: Arka planda katmanın Android tarafından durdurulmasını önlemek için adım adım cihaz optimizasyon rehberi.",
            en: "Battery Optimization Guide: Clear troubleshooting steps to prevent Android system battery savers from stopping the visual layer.",
          },
          {
            tr: "Dahili Destek ve Yardım Merkezi: Uygulama içinden hata bildirimi gönderebilme ve genişletilmiş SSS yardım rehberi.",
            en: "Built-In Support Center: Easily submit support requests directly within the app and browse an expanded FAQ guide.",
          },
        ],
      },
    ],
  },
  {
    version: "v1.7.0 & v1.7.1",
    buildNumber: "Build 20 - 21",
    date: { tr: "12 - 13 Kasım 2025", en: "November 12 - 13, 2025" },
    type: { tr: "Performans & Kararlılık", en: "Performance & Stability" },
    category: ["improvements", "fixes"],
    title: {
      tr: "Performans Optimizasyonu, Yükleme Efektleri ve Hata Giderme",
      en: "Performance Boost, Loading Placeholders & Stability Hotfix",
    },
    description: {
      tr: "Uygulama açılış sürelerini kısaltan, veri yükleme anlarında modern iskelet efektleri sunan ve olası kapanma hatalarını tamamen sonlandıran kararlılık güncellemesi.",
      en: "A focused stability update cutting cold startup times, introducing modern placeholders during content loads, and resolving crash reports.",
    },
    changes: [
      {
        category: { tr: "Performans & Akıcılık", en: "Performance & Polish" },
        iconType: "improvement",
        items: [
          {
            tr: "Hızlı Açılış: Uygulama başlangıç süresi hızlandırıldı ve arka plan bellek kullanımı azaltıldı.",
            en: "Faster Startup: Reduced launch delays and minimized background memory consumption.",
          },
          {
            tr: "Yükleme Efektleri: Nişangahlar ve listeler yüklenirken bekleme hissini azaltan dinamik yer tutucular (iskelet ekranlar) eklendi.",
            en: "Loading Placeholders: Smooth placeholder skeletons while crosshairs and catalogs load.",
          },
          {
            tr: "Çoklu Seçim & Sıralama: Favori tasarımlarda ve profillerde toplu işlem yapabilme ve sıralama desteği.",
            en: "Batch Actions & Sorting: Batch manage favorite designs with flexible ordering options.",
          },
        ],
      },
      {
        category: { tr: "Düzeltmeler (Hotfix v1.7.1)", en: "Bug Fixes (Hotfix v1.7.1)" },
        iconType: "fix",
        items: [
          {
            tr: "Kritik Çökme ve Kararlılık Düzeltmeleri: v1.7.0 sonrasında tespit edilen arka plan istisnaları ve ani kapanmalar 24 saat içinde tamamen giderildi.",
            en: "Critical Crash & Stability Fixes: Resolved background exceptions and unexpected app closures within 24 hours of release.",
          },
          {
            tr: "Reklam Yükleme Kararlılığı: Banner reklamların yüklenme gecikmesi ve ekran yerleşimi düzeltildi.",
            en: "Ad Delivery Stability: Fixed banner loading latency and display alignment.",
          },
        ],
      },
    ],
  },
  {
    version: "v1.6.0 & v1.6.1",
    buildNumber: "Build 17 - 18",
    date: { tr: "1 - 15 Eylül 2025", en: "September 1 - 15, 2025" },
    type: { tr: "Marka & Arayüz", en: "Brand & UI Evolution" },
    category: ["features", "improvements"],
    title: {
      tr: "Crossio Marka Dönüşümü, Kenara Yapışma ve Saydamlık Ayarı",
      en: "Crossio Rebranding, Snap to Edge & Transparency Control",
    },
    description: {
      tr: "Uygulama yepyeni modern bir logoya ve sistem temalı dinamik simgeye kavuştu. Ekran katmanının kullanım konforunu artıran kenara yapışma mekaniği ve ince ayarlı saydamlık kontrolleri eklendi.",
      en: "Introducing the refreshed Crossio visual identity with an Android 13+ themed icon, magnetic edge snapping, and precision opacity controls.",
    },
    changes: [
      {
        category: { tr: "Marka & Görsel Tasarım", en: "Brand & Visual Design" },
        iconType: "design",
        items: [
          {
            tr: "Crossio Marka Kimliği: Yenilenen logo, modern tipografi ve net kontrast sunan koyu tema renkleri.",
            en: "Crossio Brand Identity: Modernized logomark, typography, and enhanced dark aesthetic contrast.",
          },
          {
            tr: "Android 13+ Uyumlu Simge: Cihaz duvar kağıdına ve tema renklerine otomatik uyum sağlayan dinamik simge desteği.",
            en: "Themed Launcher Icon: Monochrome launcher icon adapting seamlessly to system color palettes.",
          },
        ],
      },
      {
        category: { tr: "Ekran Katmanı Yenilikleri", en: "Overlay Innovations" },
        iconType: "improvement",
        items: [
          {
            tr: "Kenara Yapışma (Snap to Edge): Nişangahı ekranın köşe ve kenarlarına mıknatıs gibi hassas bir şekilde sabitleme özelliği.",
            en: "Snap to Edge: Magnetically dock crosshair positions to screen borders and centerlines with precision.",
          },
          {
            tr: "Dinamik Saydamlık Ayarı: Nişangahın saydamlığını oyun grafiklerine ve harita parlaklığına göre serbestçe ayarlayabilme.",
            en: "Dynamic Transparency: Fine-tune overlay transparency directly to match changing in-game brightness.",
          },
          {
            tr: "Ekran İzin Rehberi (v1.6.1): Diğer uygulamaların üzerinde gösterim iznini kolayca açmayı sağlayan adım adım görsel rehber paneli.",
            en: "Overlay Permission Guide (v1.6.1): Visual step-by-step guidance making it simple to grant Android display over other apps permission.",
          },
        ],
      },
    ],
  },
  {
    version: "v1.5.2",
    buildNumber: "Build 10 (1.5.x)",
    date: { tr: "22 Mayıs 2025", en: "May 22, 2025" },
    type: { tr: "Özellik & Abonelik", en: "Features & Subscriptions" },
    category: ["features", "improvements"],
    title: {
      tr: "Oyuna Özel Profiller, Favoriler ve Premium Üyelik Seçenekleri",
      en: "Game Profiles, Favorites & Premium Membership",
    },
    description: {
      tr: "Nişangahlarınızı oyun bazında organize edebileceğiniz, en sevdiğiniz tasarımları tek tıkla favorileyebileceğiniz ve kesintisiz deneyim sunan güvenli üyelik avantajları bu sürümde kullanıcılara sunuldu.",
      en: "Organize crosshairs by individual games, bookmark your favorite designs with one tap, and enjoy flexible premium membership options.",
    },
    changes: [
      {
        category: { tr: "Kişiselleştirme & Oyunlar", en: "Customization & Games" },
        iconType: "feature",
        items: [
          {
            tr: "Oyuna Özel Nişangah Seçimi: Farklı oyunlar için özel ayrılmış nişangah modelleri ve pratik oyun filtresi.",
            en: "Game-Specific Crosshairs: Tailored crosshair presets optimized for popular game titles.",
          },
          {
            tr: "Favori Nişangahlar: Beğendiğiniz tasarımları tek dokunuşla favorilere kaydedip listenin en başından hızlıca erişebilme.",
            en: "Favorite Crosshairs: Bookmark your go-to designs with a single tap for instant access right from the favorites tab.",
          },
          {
            tr: "Gelişmiş Premium Üyelik Altyapısı: Özel nişangah koleksiyonları ve kesintisiz deneyim sunan esnek abonelik ve deneme seçenekleri.",
            en: "Enhanced Premium Membership: Flexible subscription and trial options unlocking exclusive crosshairs and an ad-free experience.",
          },
          {
            tr: "Uygulama İçi Güncelleme: Yeni sürümleri Google Play mağazasına gitmeden doğrudan uygulama içinden kurma kolaylığı.",
            en: "In-App Updates: Check and install new releases directly from Google Play without leaving Crossio.",
          },
        ],
      },
      {
        category: { tr: "Altyapı İyileştirmeleri (v1.5.6 - v1.5.7)", en: "System Improvements (v1.5.6 - v1.5.7)" },
        iconType: "improvement",
        items: [
          {
            tr: "Sistem ve Performans Bakımı: Eski sistem bileşenleri ayıklandı, modern Android cihazlar için hız ve kararlılık artırıldı.",
            en: "System & Performance Maintenance: Refactored legacy components to boost speed and stability across modern Android devices.",
          },
        ],
      },
    ],
  },
  {
    version: "v1.4.2 & v1.4.4",
    buildNumber: "Build 4 - 5",
    date: { tr: "Nisan 2023", en: "April 2023" },
    type: { tr: "Topluluk & Kod Paylaşımı", en: "Community & Code Sharing" },
    category: ["features"],
    title: {
      tr: "Nişangah Kodu Paylaşımı, Eğlenceli Tasarımlar ve Çoklu Dil",
      en: "Crosshair Code Sharing, Fun Designs & Multilingual Expansion",
    },
    description: {
      tr: "Resmi nişangah kodlarını kopyalama, QR kod ile arkadaşlarınızla paylaşma ve dışarıdan kod içe aktarma motoru. Ayrıca eğlenceli hazır tasarımlar koleksiyonu ve ilk çoklu dil entegrasyonu.",
      en: "Share official crosshair codes, generate QR codes, import community configs, and explore the viral Troll crosshair collection with English, Turkish, and Russian support.",
    },
    changes: [
      {
        category: { tr: "Paylaşım & Topluluk", en: "Sharing & Community" },
        iconType: "feature",
        items: [
          {
            tr: "Nişangah Kodu Paylaşımı & İçe Aktarma: Standart nişangah profil kodlarını kopyalama, yapıştırma ve QR kod ile paylaşma.",
            en: "Code Sharing & Import: One-click export/import of crosshair codes and QR code generation.",
          },
          {
            tr: "Eğlenceli Nişangahlar Kataloğu: Popüler yayıncı ve topluluk tasarımlarından oluşan eğlenceli nişangah koleksiyonu.",
            en: "Fun Crosshairs Catalog: Quirky, viral, and unconventional crosshairs inspired by popular creators.",
          },
          {
            tr: "Çoklu Dil Başlangıcı: Türkçe, İngilizce ve Rusça dil seçenekleri eklendi.",
            en: "Multilingual Launch: Complete localization added for Turkish, English, and Russian.",
          },
        ],
      },
    ],
  },
  {
    version: "v1.2.0",
    buildNumber: "Build 1",
    date: { tr: "Nisan 2022", en: "April 2022" },
    type: { tr: "İlk Sürüm", en: "Initial Release" },
    category: ["improvements"],
    title: {
      tr: "Crossio'nun Doğuşu: Android Ekran Katmanı Motoru",
      en: "Foundations: Zero-Latency Android Overlay Engine",
    },
    description: {
      tr: "Crossio serüveninin ilk adımı! Android üzerinde sıfır gecikmeli çalışan ekran katmanı motoru ve popüler espor oyuncularının hazır nişangah kütüphanesi kullanıcılara sunuldu.",
      en: "Where it all started! Crossio's independent zero-latency Android overlay engine and the initial esports crosshair library launched on Google Play.",
    },
    changes: [
      {
        category: { tr: "Temel Altyapı", en: "Core Foundations" },
        iconType: "improvement",
        items: [
          {
            tr: "İlk Android Katman Motoru: Cihazınızı yormayan, son derece hafif ve yüksek performanslı ekran katmanı çizicisi.",
            en: "First Android Overlay Engine: Non-intrusive, lightweight visual screen layer.",
          },
          {
            tr: "Hazır Nişangah Kataloğu: Popüler profesyonel oyuncuların nişangah tasarımları ve temel renk/boyut seçenekleri.",
            en: "Preset Crosshair Library: Popular pro presets with basic color and dimension sliders.",
          },
        ],
      },
    ],
  },
];
