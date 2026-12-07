export const CROSSIO_APP_NAME = "Crossio: Custom Crosshair";
export const CROSSIO_LANGUAGE_COUNT = 16;
export const CROSSIO_PRESET_COUNT_LABEL = "300+";

export const CROSSIO_PLAY_URL =
  "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair";

// Match the production track in the Android changelog.
export const CROSSIO_PUBLIC_VERSION = "1.9.3";

export const CROSSIO_PRODUCT_CONTENT = {
  tr: {
    title: "Android nişangâh uygulaması | Crossio",
    description: `Android için ${CROSSIO_PRESET_COUNT_LABEL} nişangâh, katmanlı editör, animasyonlar ve kayıtlı profiller. Görsel içe aktar, PNG dışa aktar ve ekranda kullan.`,
    heading: "Crossio’nun Android özellikleri",
    summary: "Crossio, Android telefon ve tabletlerde ekrana özel bir nişangâh ekler. Başlamak için Android’in «Diğer uygulamaların üzerinde göster» iznini ver. Katman desteği ve kullanım kuralları oyuna ve cihaza göre değişebilir.",
    features: [
      { name: `${CROSSIO_PRESET_COUNT_LABEL} hazır nişangâh ve kayıtlı profiller`, detail: "Nokta, halka ve geometrik tasarımları keşfet. Farklı oyunlar için tasarım ve ayarlarını profillere kaydet.", path: "/crossio/gallery", link: "Web galerisini aç" },
      { name: "Katmanlı nişangâh editörü", detail: "Nokta, çizgi ve şekilleri ayrı katmanlara ekle. Boyut, kalınlık, renk, açı ve opaklığı ayarla.", path: "/crossio/editor", link: "Tarayıcıda tasarla" },
      { name: "Animasyonlu nişangâhlar", detail: "Nabız, nefes, dönüş ve parlama gibi efektlerle nişangâhın görünümünü değiştir." },
      { name: "Oyun içi mini kontrol", detail: "İsteğe bağlı mini kontrolle uygulamaya dönmeden nişangâhın görünürlüğünü ve konumunu yönet.", path: "/crossio/how-to-use", link: "Android kurulumunu gör" },
      { name: "Görsel içe aktarma ve PNG dışa aktarma", detail: "Galerinden PNG, JPG, JPEG veya WebP ekle. Editörde oluşturduğun tasarımları PNG olarak kaydet.", path: "/crossio/custom-png-crosshair", link: "PNG rehberini oku" },
      { name: `${CROSSIO_LANGUAGE_COUNT} dil ve sorun giderme`, detail: `Uygulamayı Türkçe ve İngilizce dahil ${CROSSIO_LANGUAGE_COUNT} dilde kullan. Katman kapanıyorsa cihazının pil ve izin ayarlarını kontrol et.`, path: "/crossio/faq", link: "Sık sorulan sorular" },
    ],
    releaseNotes: "Sürüm notlarını gör",
  },
  en: {
    title: "Custom Crosshair Overlay for Android | Crossio",
    description: `Choose from ${CROSSIO_PRESET_COUNT_LABEL} Android crosshairs, build with layers, add animations and save profiles. Import images or export custom designs as PNG.`,
    heading: "Crossio features for Android",
    summary: "Crossio adds a custom crosshair overlay on Android phones and tablets. Give it Android’s Display over other apps permission to get started. Overlay support and usage rules vary by game and device.",
    features: [
      { name: `${CROSSIO_PRESET_COUNT_LABEL} crosshairs and saved profiles`, detail: "Browse dots, rings, and geometric designs. Save your designs and settings as profiles for different games.", path: "/crossio/gallery", link: "Browse the web gallery" },
      { name: "Layered crosshair editor", detail: "Add dots, lines, and shapes on separate layers. Adjust size, thickness, color, rotation, and opacity.", path: "/crossio/editor", link: "Design in your browser" },
      { name: "Animated crosshairs", detail: "Change how your crosshair looks with effects such as Pulse, Breathing, Spin, and Glow." },
      { name: "In-game mini controls", detail: "Use the optional floating controls to adjust crosshair visibility and position without returning to the app.", path: "/crossio/how-to-use", link: "See Android setup" },
      { name: "Image import and PNG export", detail: "Import PNG, JPG, JPEG, or WebP images from your gallery. Save designs made in the editor as PNG files.", path: "/crossio/custom-png-crosshair", link: "Read the PNG guide" },
      { name: `${CROSSIO_LANGUAGE_COUNT} languages and troubleshooting`, detail: `Use the app in ${CROSSIO_LANGUAGE_COUNT} languages, including English and Turkish. If the overlay stops, check your device’s battery and permission settings.`, path: "/crossio/faq", link: "Read the FAQ" },
    ],
    releaseNotes: "See release notes",
  },
};
