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
    version: "v1.8.0",
    buildNumber: "Build 31",
    date: { tr: "22 Eylül 2026", en: "September 22, 2026" },
    isLatest: true,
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
