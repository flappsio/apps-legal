import {
  CROSSIO_APP_NAME,
  CROSSIO_PRESET_COUNT_LABEL,
  CROSSIO_PRODUCT_CONTENT,
} from "../src/data/crossioProduct.ts";

const storeCopy = {
  "en-US": {
    language: "en",
    shortDescription: `Create your crosshair for mobile FPS games with ${CROSSIO_PRESET_COUNT_LABEL} custom designs`,
    introduction: `Crossio is a custom crosshair overlay for Android. Pick from ${CROSSIO_PRESET_COUNT_LABEL} designs, build an animated reticle in the layered editor, or import a gallery image. Save your settings in a profile for each game.`,
    faq: [
      "How does the overlay work?\nCrossio draws a passive visual layer using Android’s Display over other apps permission. It leaves game code, memory, and files intact. Check your game’s overlay rules and your device’s compatibility before use.",
      "Can I use my own image?\nYes. Pick a supported image from your gallery and adjust its size, opacity, and position.",
      "Can I save a transparent PNG?\nYes. Transparent backgrounds and higher export resolutions require Premium.",
      "What if my crosshair disappears?\nBattery savers or device game modes can interrupt the overlay. Crossio includes troubleshooting steps and a quick restart shortcut.",
    ],
    availability: "Crossio includes ads and optional in-app purchases. Some designs and effects require Premium.",
  },
  "tr-TR": {
    language: "tr",
    shortDescription: `${CROSSIO_PRESET_COUNT_LABEL} özel nişangahla mobil FPS oyunlarında kendi nişangahını oluştur`,
    introduction: `Crossio, Android için özel bir nişangâh katmanı. ${CROSSIO_PRESET_COUNT_LABEL} hazır tasarımdan birini seç, katmanlı editörde animasyonlu bir nişangâh oluştur veya galerinden görsel ekle. Ayarlarını her oyun için bir profile kaydet.`,
    faq: [
      "Nişangâh katmanı nasıl çalışır?\nCrossio, Android’in Diğer uygulamaların üzerinde göster izniyle pasif bir görsel katman çizer. Oyun kodu, belleği ve dosyaları olduğu gibi kalır. Kullanmadan önce oyunun katman kurallarını ve cihaz desteğini kontrol et.",
      "Kendi görselimi kullanabilir miyim?\nEvet. Galerinden desteklenen bir görseli seçip boyutunu, opaklığını ve konumunu ayarlayabilirsin.",
      "Şeffaf PNG kaydedebilir miyim?\nEvet. Şeffaf arka plan ve daha yüksek dışa aktarma çözünürlüğü Premium erişim gerektirir.",
      "Nişangâh kapanırsa ne yapabilirim?\nPil tasarrufu ve cihazın oyun modu katmanı durdurabilir. Crossio, sorun giderme adımları ve hızlı yeniden başlatma kısayolu sunar.",
    ],
    availability: "Crossio reklam ve isteğe bağlı uygulama içi satın alma içerir. Bazı tasarımlar ve efektler Premium erişim gerektirir.",
  },
};

const characterLimits = { appName: 30, shortDescription: 80, fullDescription: 4000 };
const listing = {};

for (const [locale, copy] of Object.entries(storeCopy)) {
  const features = CROSSIO_PRODUCT_CONTENT[copy.language].features
    .map(({ name, detail }) => `${name}\n${detail}`);

  const entry = {
    appName: CROSSIO_APP_NAME,
    shortDescription: copy.shortDescription,
    fullDescription: [copy.introduction, ...features, copy.availability, ...copy.faq].join("\n\n"),
  };

  for (const [field, limit] of Object.entries(characterLimits)) {
    if (!entry[field].trim() || Array.from(entry[field]).length > limit) {
      throw new Error(`${locale} ${field} must contain 1–${limit} characters.`);
    }
  }

  listing[locale] = entry;
}

process.stdout.write(`${JSON.stringify(listing, null, 2)}\n`);
