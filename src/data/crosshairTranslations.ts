export interface TestimonialItem {
  name: string;
  role: string;
  game: string;
  rating: number;
  source: string;
  comment: { tr: string; en: string };
  avatarInitial: string;
}

export interface FAQItem {
  id: string;
  category: "general" | "overlay" | "import" | "performance" | "compatibility";
  question: { tr: string; en: string };
  directAnswer: { tr: string; en: string };
  detailedAnswer: { tr: string; en: string };
}

export interface GuideArticle {
  slug: string;
  title: { tr: string; en: string };
  description: { tr: string; en: string };
  readTime: string;
  publishedDate: string;
  category: string;
  summary: { tr: string; en: string };
  sections: {
    title: { tr: string; en: string };
    content: { tr: string; en: string };
    bullets?: { tr: string[]; en: string[] };
    tip?: { tr: string; en: string };
  }[];
}

export const TESTIMONIALS_DATA: TestimonialItem[] = [
  {
    name: "Emre K.", role: "Android User", game: "Custom Designs", rating: 5,
    source: "Google Play Store", avatarInitial: "E",
    comment: { tr: "Hazır tasarımlar arasında geçiş yapmak ve renkleri ekranıma göre ayarlamak kolay.", en: "Switching between built-in designs and adjusting colors for my screen is straightforward." },
  },
  {
    name: "Barış T.", role: "Android User", game: "Overlay Controls", rating: 5,
    source: "Google Play Store", avatarInitial: "B",
    comment: { tr: "Katman izninin neden istendiğini açıklaması ve bildirimden durdurulabilmesi anlaşılır.", en: "The overlay permission is explained clearly, and I can stop the layer from the notification." },
  },
  {
    name: "Selin D.", role: "Content Creator", game: "Local PNG Import", rating: 5,
    source: "Google Play Store", avatarInitial: "S",
    comment: { tr: "Kendi şeffaf PNG görselimi ekleyip boyutunu ve opaklığını ayarlayabiliyorum.", en: "I can add my own transparent PNG and adjust its size and opacity." },
  },
  {
    name: "Can Y.", role: "Android User", game: "Visual Customization", rating: 5,
    source: "Google Play Store", avatarInitial: "C",
    comment: { tr: "Nişangah seçenekleri sade, görünüm ayarları ayrıntılı ve kullanımı kolay.", en: "The crosshair options are clear, the appearance controls are detailed, and the app is easy to use." },
  },
];

export const FAQS_DATA: FAQItem[] = [
  {
    id: "does-crossio-require-root", category: "overlay",
    question: { tr: "Crossio root gerektirir mi?", en: "Does Crossio require root?" },
    directAnswer: { tr: "Hayır. Crossio root erişimi gerektirmez.", en: "No. Crossio does not require root access." },
    detailedAnswer: { tr: "Android'in standart 'Diğer uygulamaların üzerinde gösterim' (SYSTEM_ALERT_WINDOW) izni kullanılarak çalışır.", en: "It operates strictly using Android's native 'Display over other apps' (SYSTEM_ALERT_WINDOW) permission." },
  },
  {
    id: "how-to-add-crosshair", category: "general",
    question: { tr: "Android'de nişangah nasıl eklerim?", en: "How do I add a crosshair on Android?" },
    directAnswer: { tr: "Crossio uygulamasını indirip bir nişangah seçerek veya kendi görselinizi ekleyerek Android ekranınıza nişangah ekleyebilirsiniz.", en: "You can add a crosshair on Android by downloading the Crossio app, selecting a reticle or importing your own image." },
    detailedAnswer: { tr: "Uygulama içindeki güç düğmesine dokunduğunuzda nişangah, diğer uygulamaların ve oyunların üzerinde pasif bir katman olarak belirecektir.", en: "Once you tap the power button in the app, the crosshair will appear as a passive layer over other apps and games." },
  },
  {
    id: "can-i-use-png", category: "import",
    question: { tr: "Kendi PNG görselimi nişangah yapabilir miyim?", en: "Can I use my own PNG as a crosshair?" },
    directAnswer: { tr: "Evet. Galerinizden şeffaf arka planlı bir PNG seçip ekrana sabitleyebilirsiniz.", en: "Yes. You can select a transparent PNG from your gallery and pin it to your screen." },
    detailedAnswer: { tr: "Uygulama içerisindeki 'İçe Aktar' (Import) bölümünü kullanarak istediğiniz JPG veya PNG dosyasını nişangah olarak ayarlayabilirsiniz.", en: "By using the 'Import' section in the app, you can set any JPG or PNG file as your crosshair." },
  },
  {
    id: "crosshair-disappears", category: "performance",
    question: { tr: "Oyunu açınca nişangahım neden kayboluyor?", en: "Why does my crosshair disappear when I open a game?" },
    directAnswer: { tr: "Android sistemleri (özellikle Xiaomi, Samsung) RAM ve pil tasarrufu sağlamak için arka planda çalışan katman servislerini bazen zorla durdurur.", en: "Android systems (especially Xiaomi, Samsung) sometimes forcefully stop background overlay services to save RAM and battery." },
    detailedAnswer: { tr: "Bunu çözmek için cihazınızın Pil ve Uygulama ayarlarından Crossio için 'Pil optimizasyonu yok' (No restrictions) seçeneğini işaretlemelisiniz.", en: "To solve this, you must select 'No restrictions' or 'Don't optimize' for Crossio from your device's Battery and App settings." },
  },
  {
    id: "why-overlay-permission", category: "overlay",
    question: { tr: "Crossio neden katman izni ister?", en: "Why does Crossio need overlay permission?" },
    directAnswer: { tr: "Android, oyunların veya diğer uygulamaların üzerine bir görsel (nişangah) çizebilmek için SYSTEM_ALERT_WINDOW iznini zorunlu kılar.", en: "Android requires the SYSTEM_ALERT_WINDOW permission in order to draw a visual graphic (crosshair) over games or other apps." },
    detailedAnswer: { tr: "Bu izin sadece ekrana çizim yapmak için kullanılır; uygulama başka izinler (kişiler, kamera vb.) istemez ve verilerinize erişmez.", en: "This permission is solely used to draw on the screen; the app does not ask for other permissions (contacts, camera, etc.) and does not access your data." },
  },
  {
    id: "does-crossio-modify-games", category: "compatibility",
    question: { tr: "Crossio oyun dosyalarını değiştirir mi?", en: "Does Crossio modify game files?" },
    directAnswer: { tr: "Hayır. Crossio bağımsız bir görsel katman olarak çalışır ve hiçbir oyun dosyasına veya belleğine müdahale etmez.", en: "No. Crossio works as an independent visual layer and does not tamper with any game files or memory." },
    detailedAnswer: { tr: "Ancak bazı oyunların hizmet şartları görsel katmanları kısıtlayabilir. Kullanıcılar oynadıkları oyunların kurallarına uymaktan sorumludur.", en: "However, some games' terms of service may restrict visual overlays. Users are responsible for complying with the rules of the games they play." },
  },
  {
    id: "prevent-closing-overlay", category: "performance",
    question: { tr: "Android'in katmanı kapatmasını nasıl engellerim?", en: "How do I prevent Android from closing the overlay?" },
    directAnswer: { tr: "Uygulamayı Android'in Son Uygulamalar (Recent Apps) menüsünde kilitleyerek (asma kilit simgesi) ve pil optimizasyonunu devre dışı bırakarak engellenmesini önleyebilirsiniz.", en: "You can prevent it from closing by locking the app in Android's Recent Apps menu (padlock icon) and disabling battery optimization." },
    detailedAnswer: { tr: "Ayrıca 'Otomatik Başlatma' (Auto-start) iznini vererek de sistemin arka planda servisi açık tutmasına yardımcı olabilirsiniz.", en: "Additionally, granting 'Auto-start' permission helps the system keep the service running in the background." },
  },
  {
    id: "change-color-size", category: "general",
    question: { tr: "Nişangah rengini ve boyutunu değiştirebilir miyim?", en: "Can I change the crosshair color and size?" },
    directAnswer: { tr: "Evet. Editör üzerinden nişangahın boyutunu, rengini, kalınlığını, opaklığını ve merkez boşluğunu serbestçe değiştirebilirsiniz.", en: "Yes. You can freely change the size, color, thickness, opacity, and center gap of the crosshair via the editor." },
    detailedAnswer: { tr: "Tüm değişiklikler anında kaydedilir ve katman açıkken eşzamanlı olarak ekranınızda güncellenir.", en: "All changes are saved instantly and update synchronously on your screen while the overlay is active." },
  },
  {
    id: "animate-crosshair", category: "general",
    question: { tr: "Android’de animasyonlu nişangâh kullanabilir miyim?", en: "Can I use an animated crosshair on Android?" },
    directAnswer: { tr: "Evet. Crossio, Nabız, Nefes, Dönüş ve Parlama gibi nişangâh animasyonları sunar.", en: "Yes. Crossio offers crosshair effects such as Pulse, Breathing, Spin, and Glow." },
    detailedAnswer: { tr: "Efektleri animasyon panelinden seçebilirsin. Bazı efektler Premium erişim gerektirir.", en: "Choose an effect in the animation panel. Some effects require Premium access." },
  },
  {
    id: "save-crosshair-profiles", category: "general",
    question: { tr: "Farklı oyunlar için nişangâh ayarlarımı kaydedebilir miyim?", en: "Can I save crosshair settings for different games?" },
    directAnswer: { tr: "Evet. Crossio, nişangâh tasarımını ve ayarlarını profil olarak kaydetmene olanak tanır.", en: "Yes. Crossio lets you save the design and settings as a profile." },
    detailedAnswer: { tr: "Bir oyun değiştiğinde kullanmak istediğin kayıtlı profili seçebilirsin.", en: "When you change games, select the saved profile you want to use." },
  },
  {
    id: "export-crosshair-png", category: "import",
    question: { tr: "Nişangâhımı şeffaf PNG olarak kaydedebilir miyim?", en: "Can I export my crosshair as a transparent PNG?" },
    directAnswer: { tr: "Evet. Android editöründe oluşturduğun tasarımları PNG olarak kaydedebilirsin.", en: "Yes. You can save designs made in the Android editor as PNG files." },
    detailedAnswer: { tr: "Android uygulamasında şeffaf arka plan ve daha yüksek çözünürlükte dışa aktarma için Premium gerekir.", en: "Transparent background and higher resolution exports in the Android app require Premium." },
  },
];

export const GUIDES_DATA: GuideArticle[] = [
  {
    slug: "best-crosshair-color", readTime: "4 min read", publishedDate: "2026-09-24", category: "Visual Design",
    title: { tr: "En İyi Crosshair Rengi Hangisi? (HEX Kodları & Harita Rehberi)", en: "Best Crosshair Color for FPS (HEX Codes & Map Guide)" },
    description: { tr: "Camgöbeği, neon yeşil, beyaz ve pembe crosshair renklerini HEX kodlarıyla karşılaştırın. Parlak ve karanlık haritalarda kaybolmayan en net renk + dış çizgi ayarları.", en: "Compare cyan, neon green, white, and magenta crosshair colors with HEX codes. Find the highest-contrast reticle color and outline for bright and dark maps." },
    summary: { tr: "Çoğu haritada en güvenli başlangıç ince siyah dış çizgili camgöbeği (#00E5FF) veya neon yeşildir (#00FF66). Parlak çöl/kar haritalarında siyah dış çizgisiz beyaz kaybolur; koyu iç mekânlarda ise siyah nişangâh seçilemez.", en: "For most maps, cyan (#00E5FF) or neon green (#00FF66) with a thin black outline gives the highest contrast. White fades on bright snow or desert maps without an outline, while black disappears in dark corridors." },
    sections: [
      {
        title: { tr: "Hangi renk hangi haritada en iyi görünür? (HEX kodları)", en: "Best crosshair colors by map lighting (with HEX codes)" },
        content: { tr: "İnsan gözü yeşil ve camgöbeği dalga boylarını yüksek parlaklıkta algılar; bu renkler çoğu FPS haritasındaki kahverengi, gri ve kum tonlarından doğal olarak ayrışır.", en: "The human eye detects green and cyan tones quickly, and both stand out against the grays, browns, and sand textures common in FPS maps." },
        bullets: {
          tr: [
            "Camgöbeği (#00E5FF): Çöl, şehir ve karanlık haritalarda en dengeli genel seçim.",
            "Neon Yeşil (#00FF66): Koyu iç mekânlarda yüksek kontrast; orman/çim haritalarda karışabilir.",
            "Beyaz (#FFFFFF) + 1 px Siyah Dış Çizgi: Tüm haritalarda tutarlı, göz yormayan klasik kombinasyon.",
            "Parlak Pembe / Magenta (#FF2BD6): Yeşil ve mavi ağırlıklı haritalarda düşmandan kolayca ayrışır.",
            "Sarı (#FFE600): Koyu zeminlerde çok parlaktır; ancak kum ve güneşli gökyüzünde kaybolur.",
          ],
          en: [
            "Cyan (#00E5FF): Best all-round contrast across urban, desert, and dim indoor maps.",
            "Neon Green (#00FF66): Sharpest visibility in dark areas, though it can blend into foliage.",
            "White (#FFFFFF) + 1 px Black Outline: Clean, low-fatigue option that works on any background.",
            "Bright Magenta (#FF2BD6): Stands out clearly on green, blue, and neutral maps.",
            "Yellow (#FFE600): Very bright on dark walls, but fades on sand and sunlit skies.",
          ],
        },
        tip: {
          tr: "Tek bir renkte kalmak istiyorsanız camgöbeği (#00E5FF) + 1 px siyah dış çizgi, hem parlak gökyüzünde hem karanlık köşelerde kaybolmayan en güvenli ayardır.",
          en: "If you want one color for every map, cyan (#00E5FF) with a 1 px black outline stays readable against both bright skies and dark corners.",
        },
      },
      {
        title: { tr: "Dış çizgi (outline) ve opaklık nasıl ayarlanmalı?", en: "How to tune outline and opacity" },
        content: { tr: "Dış çizgi, nişangâhın parlak zeminlerde erimesini engeller. Kalın dış çizgi ise küçük hedefleri örtebilir; bu yüzden ince tutmak gerekir.", en: "An outline keeps bright reticles from washing out on light surfaces. Keep it thin so it does not cover distant targets." },
        bullets: {
          tr: [
            "Dış çizgi kalınlığı: 1 px (en fazla 1.5 px) siyah dış çizgi çoğu telefon ekranı için yeterlidir.",
            "Opaklık: %85–%100 arası net takip sağlar; büyük nişangâhlarda %70–%80 hedefi kapatmayı azaltır.",
            "Renk körlüğü (kırmızı-yeşil) için: Camgöbeği (#00E5FF) veya beyaz + siyah dış çizgi en net ayrımı verir.",
          ],
          en: [
            "Outline thickness: 1 px (max 1.5 px) black outline is enough on most phone displays.",
            "Opacity: 85%–100% keeps thin reticles crisp; 70%–80% helps larger reticles avoid blocking targets.",
            "Color-blind friendly pick: Cyan (#00E5FF) or white with a black outline offers strong contrast for red-green color blindness.",
          ],
        },
      },
    ],
  },
  {
    slug: "crosshair-size-guide", readTime: "5 min read", publishedDate: "2026-09-24", category: "Optimization",
    title: { tr: "Crosshair Boyutu Kaç Olmalı? (Kalınlık, Boşluk & Hazır Ölçüler)", en: "Best Crosshair Size Guide (Thickness, Gap & Presets)" },
    description: { tr: "Telefon ve tabletler için ideal crosshair kalınlığı (px), kol uzunluğu ve merkez boşluğu ölçüleri. Headshot, sprey ve yakın mesafe için hazır başlangıç ayarları.", en: "Ideal crosshair thickness (px), arm length, and center gap for phones and tablets. Ready-to-use starter presets for headshots, spraying, and close range." },
    summary: { tr: "Çoğu 6.1–6.7 inç telefonda en net başlangıç: 2 px kalınlık, 6–8 px kol uzunluğu, 3–4 px merkez boşluğu ve 1 px siyah dış çizgidir. Hedef uzaksa boşluğu daraltın, nişangâh hedefi kapatıyorsa boşluğu açın.", en: "On most 6.1–6.7 inch phones, the cleanest starting point is 2 px thickness, 6–8 px arm length, 3–4 px center gap, and a 1 px black outline. Narrow the gap for distant headshots or widen it if the reticle covers the target." },
    sections: [
      {
        title: { tr: "Oyun tarzına göre 3 hazır başlangıç ölçüsü", en: "3 starter size presets by playstyle" },
        content: { tr: "Tek bir 'en iyi' boyut yoktur; oynadığınız mesafeye ve silah türüne göre çizgi kalınlığı ve merkez boşluğu değişir.", en: "There is no single best size for every player. Match line thickness and center gap to your typical engagement range." },
        bullets: {
          tr: [
            "Hassas Headshot / Uzak Mesafe: 2–3 px merkez nokta (veya 1.5–2 px çizgi, 4–5 px uzunluk, 2 px boşluk).",
            "Dengeli Mobil FPS (Genel Kullanım): 2 px kalınlık, 6–8 px kol uzunluğu, 3–4 px merkez boşluğu, 1 px dış çizgi.",
            "Yakın Mesafe / SMG & Pompalı: 2.5–3 px kalınlık, 8–10 px uzunluk, 5–6 px geniş merkez boşluğu (hedefi ortada açık bırakır).",
          ],
          en: [
            "Precision / Long-Range Headshots: 2–3 px center dot (or 1.5–2 px thickness, 4–5 px length, 2 px gap).",
            "Balanced Mobile FPS (All-Round): 2 px thickness, 6–8 px arm length, 3–4 px center gap, 1 px outline.",
            "Close-Range / SMG & Shotgun: 2.5–3 px thickness, 8–10 px length, 5–6 px wider center gap to keep moving targets visible.",
          ],
        },
      },
      {
        title: { tr: "Telefon ve tablet ekranlarında doğru ölçekleme", en: "Scaling between phone and tablet screens" },
        content: { tr: "Aynı piksel ayarı küçük telefonda ve büyük tablette farklı görünür. Ayar yaparken her seferinde tek bir değeri değiştirin.", en: "The same pixel values look different on a compact phone versus a tablet. Adjust only one parameter at a time while testing." },
        bullets: {
          tr: [
            "Küçük/standart telefonlar: 1 px çizgiler hareket sırasında kaybolabilir; en az 2 px veya ince dış çizgi kullanın.",
            "Tabletler: Ekran büyüdüğü için merkez boşluğunu 1–2 px artırmak uzak hedefleri kapatmayı önler.",
            "Test kuralı: Rengi sabit tutup önce kalınlığı, sonra merkez boşluğunu normal oyun parlaklığında deneyin.",
          ],
          en: [
            "Compact/standard phones: 1 px lines can blur during fast movement; use at least 2 px or a thin outline.",
            "Tablets: Increase the center gap by 1–2 px so larger reticles do not cover distant targets.",
            "Test rule: Keep color fixed, dial in thickness first, then adjust center gap at your normal screen brightness.",
          ],
        },
        tip: {
          tr: "Nişangâh hareket ederken gözünüzden kaçıyorsa kalınlığı 1 px artırın; uzak düşmanın kafasını kapatıyorsa uzunluğu kısaltıp merkez boşluğunu 1–2 px açın.",
          en: "If you lose track of your reticle during fast pans, add 1 px of thickness. If it blocks distant heads, shorten the arms and widen the center gap by 1–2 px.",
        },
      },
    ],
  },
  {
    slug: "android-overlay-permission", readTime: "4 min read", publishedDate: "2026-09-24", category: "Android Help",
    title: { tr: "Diğer Uygulamaların Üzerinde Göster İzni Nedir? Nasıl Açılır?", en: "Display Over Other Apps Permission: Meaning & How to Turn On/Off" },
    description: { tr: "Android 'Diğer uygulamaların üzerinde göster' (Üstte görünme / SYSTEM_ALERT_WINDOW) ne demek, güvenli mi, Samsung, Xiaomi ve Oppo'da nasıl açılır/kapatılır?", en: "What does Display over other apps (Appear on top / SYSTEM_ALERT_WINDOW) mean on Android? Learn if it is safe and how to enable or disable it on Samsung, Xiaomi, Pixel, and Oppo." },
    summary: { tr: "Android’de “Diğer uygulamaların üzerinde göster” (SYSTEM_ALERT_WINDOW / Samsung’da Üstte görünme) izni, bir uygulamanın başka bir uygulama açıkken ekranın üstünde görsel katman çizmesini sağlar. Sohbet balonları, ekran kaydediciler ve Crossio nişangâhı bu izni kullanır; oyun dosyalarına veya şifrelerinize erişmez.", en: "On Android, “Display over other apps” (SYSTEM_ALERT_WINDOW, called “Appear on top” on Samsung Galaxy) lets an app draw a floating visual layer over other apps. Chat bubbles, screen recorders, and the Crossio crosshair overlay use it; it does not read passwords or modify other apps." },
    sections: [
      {
        title: { tr: "“Diğer uygulamaların üzerinde göster” güvenli midir?", en: "Is Display over other apps safe?" },
        content: { tr: "Bu izin tek başına bir uygulamanın oyun dosyalarını veya başka uygulamaların verilerini değiştirmesine izin vermez; yalnızca ekranın üstünde bir pencere katmanı göstermesini sağlar. Yine de yalnızca güvendiğiniz ve görsel katman özelliğini gerçekten kullandığınız uygulamalara izin verin.", en: "Allowing Display over other apps does not let an app edit game files or read another app’s private data. It only lets the app render a floating visual window on top of your screen. Grant it only to trusted apps whose overlay feature you actively use, and revoke it anytime." },
      },
      {
        title: { tr: "İzin anahtarı gri/kilitli veya “Ekran katmanı algılandı” uyarısı çıkıyorsa", en: "If the toggle is grayed out or “Screen overlay detected” appears" },
        content: { tr: "Android, güvenlik gereği aktif bir ekran katmanı açıkken başka bir uygulamanın kritik izin onay penceresine dokunmanızı engelleyebilir.", en: "For security, Android blocks tapping sensitive permission dialogs while another floating overlay is active on screen." },
        bullets: {
          tr: [
            "Ekran katmanı uyarısı: Önce aktif katmanı (ör. bildirim çubuğundan Crossio veya mavi ışık filtresi) durdurun, sonra diğer izni onaylayın.",
            "Android 13, 14 ve 15'te anahtar kilitliyse: Ayarlar > Uygulamalar > ilgili uygulama > sağ üst (⋮) > Kısıtlı ayarlara izin ver seçeneğine dokunun.",
            "İzni geri almak için: Yukarıdaki marka adımlarından aynı anahtarı kapatmanız yeterlidir; kalıcı bir sistem değişikliği bırakmaz.",
          ],
          en: [
            "Screen overlay detected warning: Pause the active overlay first (for example from the persistent notification or blue-light filter), then approve the permission.",
            "Grayed-out switch on Android 13–15: Open Settings > Apps > the app > three-dot menu (⋮) > Allow restricted settings.",
            "How to turn it off: Flip the same switch off anytime—revoking it leaves no permanent system changes.",
          ],
        },
      },
      {
        title: { tr: "Bu izni ne zaman vermelisiniz?", en: "When should you allow an overlay?" },
        content: { tr: "Sohbet balonu, yüzen zamanlayıcı veya Crossio gibi bir ekran üstü nişangâh kullanmak istediğiniz güvendiğiniz uygulamalara izin verin. Kullanmadığınız bir uygulama bu izni istiyorsa reddetmeniz en doğrusudur.", en: "Grant access to trusted apps when you actively want a floating feature such as chat heads, a timer, or the Crossio crosshair overlay. Deny it if an app has no clear reason to draw over other apps." },
      },
    ],
  },
  {
    slug: "crosshair-keeps-disappearing", readTime: "6 min read", publishedDate: "2026-09-24", category: "Troubleshooting",
    title: { tr: "Oyuna Girince Crosshair Kayboluyor? 2 Dakikada Kalıcı Çözüm", en: "Crosshair Keeps Disappearing in Game? Android Fix (2026)" },
    description: { tr: "Samsung, Xiaomi (HyperOS/MIUI), Oppo ve Android cihazlarda oyuna girince kaybolan crosshair overlay sorununu pil, Game Booster ve bildirim ayarlarıyla kalıcı çözün.", en: "Stop your Android crosshair overlay from disappearing in games. Exact battery, Game Booster, and notification fixes for Samsung, Xiaomi (HyperOS/MIUI), Oppo, and Pixel." },
    summary: { tr: "Oyuna girdiğinizde nişangâh 10–30 saniye içinde kayboluyorsa, telefonunuzun pil tasarrufu veya Game Booster sistemi arka plan servisini zorla kapatıyor demektir. Aşağıdaki 3 ayarla sorun kalıcı olarak çözülür.", en: "If your crosshair vanishes 10–30 seconds after launching a game, Android's battery optimizer or Game Booster is killing the overlay service. Changing the three settings below fixes it permanently." },
    sections: [
      { 
        title: { tr: "Xiaomi / Poco / Redmi (MIUI & HyperOS) Çözümü", en: "Xiaomi / Poco / Redmi (MIUI & HyperOS) Fix" }, 
        content: { tr: "Xiaomi cihazlarda yalnızca pil izni yetmeyebilir; otomatik başlatma ve son uygulamalarda kilitleme adımlarını da yapın.", en: "On Xiaomi devices, disabling battery saver alone is often not enough—enable auto-start and lock the app in Recents." },
        bullets: {
          tr: [
            "Ayarlar > Uygulamalar > Uygulamaları Yönet > Crossio > Otomatik Başlatma'yı açın.",
            "Aynı ekranda Pil Tasarrufu > Kısıtlama Yok (No restrictions) seçin.",
            "Son Uygulamalar ekranında Crossio kartına basılı tutup Kilit simgesine dokunun.",
            "Game Turbo kullanıyorsanız Bellek İstisnaları (Memory exceptions) listesine Crossio'yu ekleyin.",
          ],
          en: [
            "Settings > Apps > Manage Apps > Crossio > enable Auto-start.",
            "In the same screen, open Battery Saver > select No restrictions.",
            "Open Recents, long-press the Crossio card, and tap the Lock icon.",
            "In Game Turbo settings, add Crossio to Memory exceptions so it is not cleared on launch.",
          ],
        },
      },
      {
        title: { tr: "Samsung Galaxy (One UI) Çözümü", en: "Samsung Galaxy (One UI) Fix" },
        content: { tr: "Samsung'un 'Uyuyan Uygulamalar' özelliği, uzun süre dokunulmayan overlay servislerini arka planda durdurabilir.", en: "Samsung's Sleeping Apps list can terminate overlay services even after you grant overlay permission." },
        bullets: {
          tr: [
            "Ayarlar > Uygulamalar > Crossio > Pil > Kısıtlanmamış (Unrestricted) seçin.",
            "Ayarlar > Pil > Arka plan kullanım sınırları > Asla otomatik uyku moduna alınmayan uygulamalar listesine Crossio'yu ekleyin.",
            "Ayarlar > Uygulamalar > Crossio > Bildirimler izninin açık olduğundan emin olun (ön plan servisini canlı tutar).",
          ],
          en: [
            "Settings > Apps > Crossio > Battery > select Unrestricted.",
            "Settings > Battery > Background usage limits > add Crossio to Never auto sleeping apps.",
            "Ensure Settings > Apps > Crossio > Notifications is allowed so the foreground service stays active.",
          ],
        },
      },
      {
        title: { tr: "Oppo, Realme, OnePlus & Android 13+ Bildirim Kontrolü", en: "Oppo, Realme, OnePlus & Android 13+ Notification Check" },
        content: { tr: "ColorOS / OxygenOS cihazlarda ve Android 13+ sürümlerinde bildirim izni kapalıysa sistem ön plan katmanını daha agresif kapatır.", en: "On ColorOS / OxygenOS and Android 13+, blocking notifications makes Android far more likely to kill the foreground overlay service." },
        bullets: {
          tr: [
            "Oppo / Realme / OnePlus: Uygulama Bilgileri > Pil Kullanımı > 'Arka plan etkinliğine izin ver' ve 'Otomatik başlatmaya izin ver' seçeneklerini açın.",
            "Android 13, 14 ve 15: Crossio bildirim iznini açık tutun; kalıcı bildirim Android'e katmanın aktif kullanıldığını bildirir.",
          ],
          en: [
            "Oppo / Realme / OnePlus: App Info > Battery Usage > enable Allow background activity and Allow auto-launch.",
            "Android 13, 14, and 15: Keep Crossio notifications enabled so Android treats the overlay as an active foreground service.",
          ],
        },
      },
      {
        title: { tr: "Crossio Dahili Bekçi Servisi (Otomatik Kurtarma) ve Tanılama", en: "Built-In Overlay Watchdog & Smart Diagnostics" },
        content: { tr: "Crossio v1.9.1 ve sonrası sürümlerde yer alan dahili Bekçi Servisi (OverlayWatchdogService), sistem veya pil tasarrufu nişangâhı arka planda kapattığında bunu algılar ve tek dokunuşla yeniden sabitleme bildirimi sunar. Ayrıca uygulama simgesine uzun basıp 'Tanılama' (Diagnostics) ekranını açarak cihazınızdaki eksik pil/izin ayarlarını anında kontrol edebilirsiniz.", en: "Starting with Crossio v1.9.1, the built-in Overlay Watchdog detects when Android battery savers stop your crosshair and sends a one-tap recovery notification. You can also long-press the Crossio icon to open Smart Diagnostics and check missing battery or overlay settings." },
        tip: {
          tr: "Hızlı kontrol: Pil ayarını değiştirdikten sonra oyunu tamamen kapatıp yeniden açın; çoğu cihaz yeni pil istisnasını bir sonraki açılışta uygular.",
          en: "Quick check: Force-close and reopen your game after changing battery settings, as many devices apply the new exemption on the next launch.",
        },
      }
    ],
  },
  {
    slug: "is-android-crosshair-safe", readTime: "5 min read", publishedDate: "2026-12-03", category: "Safety & Privacy",
    title: { tr: "Android Crosshair Güvenli mi? Ban Riski Nedir?", en: "Is an Android Crosshair App Safe? Ban Risk" },
    description: { tr: "Android crosshair overlay uygulamaları oyun dosyalarına dokunur mu? SYSTEM_ALERT_WINDOW pasif katmanının nasıl çalıştığını ve ban riskini öğrenin.", en: "Do Android crosshair overlays touch game files or memory? Learn how passive SYSTEM_ALERT_WINDOW layers work and how to evaluate ban risk." },
    summary: { tr: "Crossio, standart Android 'Diğer uygulamaların üzerinde göster' (SYSTEM_ALERT_WINDOW) penceresiyle çalışan pasif bir görsel katmandır. Oyun dosyalarını değiştirmez, bellek okumaz, dokunma girdisi üretmez ve root gerektirmez.", en: "Crossio runs as a passive visual layer using Android’s standard SYSTEM_ALERT_WINDOW permission. It does not edit game files, read memory, inject code, automate touch input, or require root access." },
    sections: [
      {
        title: { tr: "Pasif ekran katmanı ile oyun içi müdahale farkı", en: "Passive screen overlay vs. game modification" },
        content: { tr: "Hile yazılımları oyun belleğini okur, paket dosyalarını değiştirir veya otomatik nişan/dokunma (makro) üretir. Pasif bir crosshair katmanı ise tıpkı bir ekran koruyucu veya monitörün dahili nişangah özelliği gibi yalnızca ekranın ortasında sabit bir görsel gösterir.", en: "Cheats read game memory, patch binaries, or simulate touch/aim input. A passive crosshair overlay simply draws a static visual indicator on top of your display—similar to a gaming monitor’s built-in reticle." },
      },
      {
        title: { tr: "Anti-cheat sistemleri ve oyun kuralları", en: "Anti-cheat systems and third-party game rules" },
        content: { tr: "Crossio hiçbir oyuna bağlanmadığı için oyun koduna müdahale etmez. Yine de her rekabetçi oyunun ve turnuvanın üçüncü taraf ekran katmanlarına dair kendi kullanım koşulları vardır; resmi turnuva veya dereceli modlarda ilgili oyunun güncel kurallarını kontrol etmeniz önerilir.", en: "Because Crossio never attaches to a game process, it does not modify game code. However, individual competitive titles and tournaments set their own policies on third-party overlays—always review your game’s terms before competitive play." },
      },
      {
        title: { tr: "Güvenli bir crosshair uygulamasında nelere bakmalı?", en: "What to check in a trustworthy crosshair app" },
        content: { tr: "Root istememesi, erişilebilirlik (Accessibility) veya dokunma simülasyonu izni talep etmemesi ve özel PNG görsellerinizi sunucuya yüklemeden cihazda yerel tutması en önemli güvenlik göstergeleridir.", en: "Look for an app that requires no root, never asks for Accessibility or input automation permissions, and keeps your custom PNG images in local device storage." },
      },
    ],
  },
  {
    slug: "best-mobile-fps-crosshair-settings", readTime: "6 min read", publishedDate: "2026-12-03", category: "Game Setup",
    title: { tr: "PUBG Mobile, CODM & Standoff 2 Crosshair", en: "PUBG Mobile, CODM & Standoff 2 Crosshair" },
    description: { tr: "PUBG Mobile, Call of Duty Mobile ve Standoff 2 için en net crosshair renk, kalınlık, merkez boşluğu ve dış çizgi ayarları. Tarayıcıda hemen test edin.", en: "Recommended crosshair color, thickness, center gap, and black outline setups for PUBG Mobile, COD Mobile, and Standoff 2 on Android." },
    summary: { tr: "Her mobil FPS oyununun harita parlaklığı ve çatışma mesafesi farklıdır. Battle royale oyunlarında ince dış çizgili camgöbeği, yakın-orta mesafe arena oyunlarında ise küçük merkez noktalı klasik artı en yüksek okunabilirliği sunar.", en: "Each mobile FPS has different map lighting and engagement ranges. Battle royale maps favor cyan with a thin black outline, while fast arena shooters benefit from a crisp center dot or compact cross." },
    sections: [
      {
        title: { tr: "PUBG Mobile & Battle Royale ayarları", en: "PUBG Mobile & Battle Royale setup" },
        content: { tr: "Erangel’in yeşil/açık alanları ve Miramar’ın parlak çöl zeminlerinde beyaz nişangah kolay kaybolur. Camgöbeği (#00E5FF) veya parlak yeşil renk, ince siyah dış çizgi (Outline) ve 2–3 px kalınlıkla hem hip-fire hem uzak mesafe hizalamasında net kalır.", en: "Bright desert and grass maps wash out plain white reticles. Use cyan (#00E5FF) or neon green with a thin black outline and 2–3 px line thickness so your center point stays sharp during hip-fire and mid-range sprays." },
      },
      {
        title: { tr: "Call of Duty Mobile (CODM) ayarları", en: "Call of Duty Mobile (CODM) setup" },
        content: { tr: "Hızlı tempolu çok oyunculu haritalarda ekranı kapatmayan küçük bir nokta (3–4 px) veya dar boşluklu T-Cross idealdir. Siyah dış çizgi açıkken %80–%90 opaklık, nişan alırken hedef siluetini korur.", en: "Fast multiplayer maps reward a compact 3–4 px dot or tight T-Cross. Keeping opacity around 80–90% with black outline enabled preserves target visibility during quick ADS transitions." },
      },
      {
        title: { tr: "Standoff 2 & Taktiksel FPS ayarları", en: "Standoff 2 & Tactical FPS setup" },
        content: { tr: "Kafa hizası (headshot) hassasiyeti için ince çizgili (1.5–2 px), küçük merkez boşluklu (3–4 px) statik artı veya Mil-Dot tercih edin. Crossio’daki canlı oyun içi kontrol paneliyle oyundan çıkmadan haritaya göre renk değiştirebilirsiniz.", en: "For crisp headshot alignment, use a static thin cross (1.5–2 px) with a tight 3–4 px center gap or Mil-Dot. With Crossio’s live in-game panel, you can swap colors mid-match without leaving the game." },
      },
    ],
  },
  {
    slug: "animated-outline-crosshair-android", readTime: "4 min read", publishedDate: "2026-12-03", category: "Visual Design",
    title: { tr: "Dış Çizgili ve Animasyonlu Crosshair", en: "Animated & Outline Crosshair on Android" },
    description: { tr: "Android’de animasyonlu nişangâh kullanımı ve Crossio v1.9.4 kapalı testindeki dış çizgi ile Hızlı Ayarlar yenilikleri.", en: "How to use animated crosshairs on Android, plus a look at the outline and Quick Settings features in Crossio’s v1.9.4 closed test." },
    summary: { tr: "Crossio’da Nabız, Nefes, Dönüş ve Parlama gibi animasyon efektlerini kullanabilirsin. Siyah dış çizgi, 37 renkli vektör ve Android Hızlı Ayarlar kutucuğu v1.9.4 kapalı testinde.", en: "Crossio supports animated effects such as Pulse, Breathing, Spin, and Glow. Black outlines, 37 multicolor vectors, and an Android Quick Settings tile are in the v1.9.4 closed test." },
    sections: [
      {
        title: { tr: "Siyah dış çizgi (Outline) ne zaman açılmalı?", en: "When to enable Global Black Outline" },
        content: { tr: "Açık gökyüzü, kar haritaları ve parlak patlama efektlerinde renkli nişangahlar arka planla karışabilir. v1.9.4 kapalı testindeki siyah dış çizgi, nişangâhın etrafına koyu bir kenar ekleyerek açık sahnelerde kontrastı artırır. Özellik PRO erişim gerektirir.", en: "Bright skies, snow maps, and muzzle flashes can hide bright reticles. The global black outline in the v1.9.4 closed test adds a dark border for contrast on bright scenes. It requires PRO access." },
      },
      {
        title: { tr: "Animasyonlu nişangah efektleri ve çok renkli paketler", en: "Animated crosshair effects & multicolor packs" },
        content: { tr: "Nabız (Pulse) ve Nefes (Breathing) efektleri dikkat dağıtmadan odak noktasını canlı tutar; v1.9.4 kapalı testindeki 37 çok renkli nişangâhı ise şablondan düzenleyebilirsin.", en: "Subtle Pulse or Breathing animations keep your focal point easy to track without blocking vision, while the v1.9.4 closed test includes 37 editable multicolor crosshair presets." },
      },
      {
        title: { tr: "Quick Settings Tile ile tek dokunuşla aç/kapat", en: "One-tap toggle with Android Quick Settings Tile" },
        content: { tr: "v1.9.4 kapalı testinde PRO erişimin varsa Android Hızlı Ayarlar’a Crossio kutucuğunu ekleyip nişangâhı tek dokunuşla açıp kapatabilirsin.", en: "With PRO access in the v1.9.4 closed test, add the Crossio tile to Android Quick Settings to toggle the overlay with one tap." },
      },
    ],
  }
];
