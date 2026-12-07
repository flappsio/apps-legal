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
    title: { tr: "En İyi Crosshair Rengi Hangisi? (Mobil FPS)", en: "Best Crosshair Color for Mobile FPS" },
    description: { tr: "Karanlık ve parlak haritalarda kaybolmayan en iyi crosshair renklerini (camgöbeği, beyaz, pembe, siyah) ve dış çizgi ayarını canlı örneklerle karşılaştırın.", en: "Compare cyan, white, magenta, and black crosshairs on light and dark maps. Find the highest-contrast mobile FPS reticle color and outline setup." },
    summary: { tr: "Koyu zeminde beyaz veya camgöbeğiyle, açık zeminde siyah veya koyu pembeyle başlayın. Aydınlık ve karanlık alanlar arasında geçiş yapıyorsanız ince bir dış çizgi deneyin.", en: "Start with white or cyan on dark backgrounds and black or dark magenta on light backgrounds. In the examples below, white is harder to see on light backgrounds and black is harder to see on dark ones. Try a thin outline when the scene changes brightness." },
    sections: [
      {
        title: { tr: "Açık ve koyu zeminlerde rengi deneyin", en: "Test the color on light and dark backgrounds" },
        content: { tr: "Aynı nişangâhı parlak bir gökyüzü ve karanlık bir koridor üzerinde kontrol edin. Haritada rengin benzer tonları sık görünüyorsa yukarıdaki örneklerden başka bir rengi deneyin.", en: "Check the same crosshair against a bright sky and a dark corridor. If your map often uses a similar hue, try a different color from the examples above." },
      },
      {
        title: { tr: "Dış çizgiyle görünürlüğü artırın", en: "Use an outline for mixed backgrounds" },
        content: { tr: "Beyaz veya camgöbeği açık zeminde kayboluyorsa ince siyah bir dış çizgi deneyin. Siyah nişangâh koyu zeminde kayboluyorsa açık bir dış çizgi kullanın. Sonucu telefonunuzun normal parlaklığında kontrol edin.", en: "Try a thin black outline when white or cyan fades into light areas. Add a light outline when black fades into shadows. Check the result at your usual screen brightness." },
      },
    ],
  },
  {
    slug: "crosshair-size-guide", readTime: "5 min read", publishedDate: "2026-09-24", category: "Optimization",
    title: { tr: "Mobil FPS İçin En İyi Crosshair Boyutu", en: "Best Crosshair Size for Mobile FPS Games" },
    description: { tr: "Telefon ve tabletler için ideal crosshair boyutu, çizgi kalınlığı ve merkez boşluğu örnekleri. Hedefi kapatmadan en net görünürlüğü yakalayın.", en: "Find the ideal mobile crosshair size, line thickness, and center gap for phones and tablets. Compare examples without blocking your target." },
    summary: { tr: "İnce çizgiler ve küçük bir merkez boşluğuyla başlayın. Nişangâh zor seçiliyorsa önce kalınlığı, ortada kalan ayrıntılar kapanıyorsa boşluğu artırın.", en: "Start with thin lines and a small center gap. Thicker lines are easier to see in the examples below. A wider gap leaves more detail visible in the middle." },
    sections: [
      {
        title: { tr: "Her seferinde bir ayarı değiştirin", en: "Change one setting at a time" },
        content: { tr: "Rengi ve çizgi uzunluğunu sabit tutarak önce kalınlığı karşılaştırın. Sonra aynı kalınlıkla merkez boşluğunu değiştirin. Böylece farkı hangi ayarın oluşturduğunu görebilirsiniz.", en: "Keep color and line length fixed while comparing thickness. Then use the same thickness to compare center gaps. This makes it easier to see which setting caused the difference." },
      },
      {
        title: { tr: "Boyutu kendi ekranınızda kontrol edin", en: "Check the size on your own screen" },
        content: { tr: "Aynı ayar telefonda ve tablette farklı görünebilir. Nişangâhı normal ekran parlaklığınız ve tutuş mesafenizle açık ve koyu zeminlerde kontrol edin.", en: "The same settings can look different on a phone and tablet. Check the crosshair on light and dark scenes at your normal viewing distance and screen brightness." },
      },
    ],
  },
  {
    slug: "android-overlay-permission", readTime: "4 min read", publishedDate: "2026-09-24", category: "Android Help",
    title: { tr: "Diğer Uygulamaların Üzerinde Göster İzni", en: "Display Over Other Apps Permission: Meaning" },
    description: { tr: "Android 'Diğer uygulamaların üzerinde göster' (Üstte görünme) izni nedir, güvenli midir, Samsung ve Xiaomi'de nasıl açılıp kapatılır? Adım adım rehber.", en: "What does 'Display over other apps' (Appear on top) mean on Android? Learn if it is safe and how to turn it on or off on Samsung, Xiaomi, and Pixel." },
    summary: { tr: "Android’de “Diğer uygulamaların üzerinde göster” (SYSTEM_ALERT_WINDOW / Samsung’da Üstte görünme) izni, bir uygulamanın başka bir uygulama açıkken ekranın üstünde görsel katman çizmesini sağlar. Sohbet balonları, ekran kaydediciler ve Crossio nişangâhı bu izni kullanır.", en: "On Android, “Display over other apps” (SYSTEM_ALERT_WINDOW, called “Appear on top” on Samsung Galaxy) lets an app draw a visual layer over other apps you are using. Chat bubbles, floating timers, and the Crossio crosshair overlay rely on this permission." },
    sections: [
      {
        title: { tr: "“Diğer uygulamaların üzerinde göster” güvenli midir?", en: "What does Display over other apps mean & is it safe?" },
        content: { tr: "Bu izin tek başına bir uygulamanın oyun dosyalarını veya başka uygulamaların verilerini değiştirmesine izin vermez; yalnızca ekranın üstünde bir pencere katmanı göstermesini sağlar. Yine de yalnızca güvendiğiniz ve görsel katman özelliğini gerçekten kullandığınız uygulamalara izin vermelisiniz.", en: "Allowing Display over other apps does not let an app edit game files or read another app’s private data—it only lets the app render a floating visual window on top of your screen. It is safe when granted to trusted apps whose overlay feature you actively use, and you can revoke it anytime." },
      },
      {
        title: { tr: "İzni açma veya kapatma", en: "How to turn Display over other apps on or off" },
        content: { tr: "Ayarlar → Uygulamalar → Özel uygulama erişimi → Diğer uygulamaların üzerinde göster bölümünü açın. Uygulamayı seçip izni açın veya kapatın. Menü adları Android sürümüne göre değişebilir. Ayarlarda “üzerinde göster” diye arayabilirsiniz.", en: "Open Settings → Apps → Special app access → Display over other apps. Select the app and switch its permission on or off. Menu names vary by device and Android version. Search Settings for “Display over other apps” if you can’t find it." },
      },
      {
        title: { tr: "Samsung Galaxy’de Üstte görünme ayarı", en: "Where to find Appear on top on Samsung Galaxy" },
        content: { tr: "Ayarlar → Uygulamalar → üç nokta menüsü → Özel erişim → Üstte görünme yolunu izleyin. Listedeki uygulamanın anahtarını açın veya kapatın.", en: "Go to Settings → Apps → three-dot menu → Special access → Appear on top. Use the switch next to the app to allow or remove permission." },
      },
      {
        title: { tr: "Bu izni ne zaman vermelisiniz?", en: "When should you allow an overlay?" },
        content: { tr: "Ekran katmanı özelliğini kullanmak istediğiniz, güvendiğiniz uygulamalara izin verin. Bir katman, başka bir izin ekranını engelliyorsa önce katmanı durdurun veya iznini kapatın. Crossio bu izni seçtiğiniz nişangâhı göstermek için kullanır.", en: "Grant access to apps you trust when you want to use their overlay feature. If an overlay blocks another permission prompt, stop the overlay or turn off its permission first. Crossio uses this permission to show the crosshair you choose." },
      },
    ],
  },
  {
    slug: "crosshair-keeps-disappearing", readTime: "6 min read", publishedDate: "2026-09-24", category: "Troubleshooting",
    title: { tr: "Oyuna Girince Crosshair Kapanma Çözümü", en: "Crosshair Disappearing in Game? Android Fix" },
    description: { tr: "Xiaomi (MIUI/HyperOS), Samsung (One UI) ve Android cihazlarda oyuna girince kaybolan crosshair overlay sorununu pil ayarlarıyla kalıcı çözün.", en: "Fix your Android crosshair overlay disappearing in games. Step-by-step battery optimization settings for Xiaomi (MIUI/HyperOS) and Samsung (One UI)." },
    summary: { tr: "Eğer Crossio'yu açıp bir oyuna girdiğinizde nişangah aniden kayboluyorsa, telefonunuzun 'Pil Tasarrufu' sistemi uygulamayı zorla kapatıyor demektir.", en: "If you open Crossio and enter a game only to have the crosshair suddenly disappear, your phone's 'Battery Saver' system is forcefully closing the app." },
    sections: [
      { 
        title: { tr: "Xiaomi (MIUI / HyperOS) Çözümü", en: "Xiaomi (MIUI / HyperOS) Fix" }, 
        content: { tr: "Ayarlar > Uygulamalar > Uygulamaları Yönet > Crossio yolunu izleyin. 'Otomatik Başlatma' (Auto-start) seçeneğini açın. Ardından 'Pil Tasarrufu' (Battery Saver) menüsüne girip 'Kısıtlama Yok' (No restrictions) seçeneğini işaretleyin.", en: "Go to Settings > Apps > Manage Apps > Crossio. Turn on 'Auto-start'. Then, go to the 'Battery Saver' menu and select 'No restrictions'." } 
      },
      {
        title: { tr: "Samsung (One UI) Çözümü", en: "Samsung (One UI) Fix" },
        content: { tr: "Ayarlar > Uygulamalar > Crossio yolunu izleyin. 'Pil' (Battery) menüsüne girip 'Kısıtlanmamış' (Unrestricted) seçeneğini işaretleyin.", en: "Go to Settings > Apps > Crossio. Enter the 'Battery' menu and select 'Unrestricted'." }
      },
      {
        title: { tr: "Crossio Dahili Bekçi Servisi (Otomatik Kurtarma) ve Tanılama", en: "Built-In Overlay Watchdog & Smart Diagnostics" },
        content: { tr: "Crossio v1.9.1 ve sonrası sürümlerde yer alan dahili Bekçi Servisi (OverlayWatchdogService), sistem veya pil tasarrufu nişangahı arka planda kapattığında bunu algılar ve tek dokunuşla yeniden sabitleme bildirimi sunar. Ayrıca uygulama simgesine uzun basıp 'Tanılama' (Diagnostics) ekranını açarak cihazınızdaki eksik pil/izin ayarlarını anında kontrol edebilirsiniz.", en: "Starting with Crossio v1.9.1, the built-in Overlay Watchdog detects when Android battery savers stop your crosshair and sends a one-tap recovery notification. You can also long-press the Crossio icon to open Smart Diagnostics and check missing battery or overlay settings." }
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
