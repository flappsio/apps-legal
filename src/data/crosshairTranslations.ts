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
  }
];
