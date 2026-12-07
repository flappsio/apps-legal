import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Check, Copy, Download, ExternalLink, QrCode, Share2, Smartphone } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import { buildCrossioAppLink, buildCrossioWebShareLink } from "@/lib/crosshairAppLink";
import { CrosshairProject } from "@/lib/crosshairEditor";

import { EditorSelect } from "./EditorFields";

const MAX_QR_URL_LENGTH = 1800;
const PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair";

interface ExportCrosshairContentProps {
  project: CrosshairProject;
  size: 256 | 512 | 1024;
  setSize: (size: 256 | 512 | 1024) => void;
  exporting: boolean;
  onDownloadPng: () => void;
  androidOnly: boolean;
  isTr: boolean;
  tx: (tr: string, en: string) => string;
  onMessage: (message: string) => void;
}

export function ExportCrosshairContent({
  project,
  size,
  setSize,
  exporting,
  onDownloadPng,
  androidOnly,
  isTr,
  tx,
  onMessage,
}: ExportCrosshairContentProps) {
  const visibleLayers = project.layers.filter((layer) => layer.visible);
  const hasVisibleLayers = visibleLayers.length > 0;

  const [appUrl, setAppUrl] = useState<string | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);
  const [qrTooLarge, setQrTooLarge] = useState(false);
  const [qrLoading, setQrLoading] = useState(hasVisibleLayers);
  const [copied, setCopied] = useState(false);
  const [webShareCopied, setWebShareCopied] = useState(false);

  useEffect(() => {
    let active = true;
    if (!hasVisibleLayers) {
      setAppUrl(null);
      setQrDataUrl(null);
      setQrTooLarge(false);
      setQrLoading(false);
      return;
    }

    setQrLoading(true);
    setQrTooLarge(false);

    (async () => {
      try {
        const url = await buildCrossioAppLink(project);
        if (!active) return;
        setAppUrl(url);

        if (url.length > MAX_QR_URL_LENGTH) {
          setQrDataUrl(null);
          setQrTooLarge(true);
          return;
        }

        const dataUrl = await QRCode.toDataURL(url, {
          errorCorrectionLevel: url.length > 220 ? "L" : "M",
          margin: 2,
          width: 440,
          color: { dark: "#12131a", light: "#ffffff" },
        });
        if (!active) return;
        setQrDataUrl(dataUrl);
      } catch {
        if (!active) return;
        setAppUrl(null);
        setQrDataUrl(null);
      } finally {
        if (active) setQrLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [project, hasVisibleLayers]);

  const handleOpenInApp = () => {
    if (!appUrl) return;
    trackEvent("editor_open_in_app", { layer_count: visibleLayers.length });
    window.location.href = appUrl;
  };

  const handleCopyLink = async () => {
    if (!appUrl) return;
    try {
      await navigator.clipboard.writeText(appUrl);
      trackEvent("editor_copy_app_link", { layer_count: visibleLayers.length });
      setCopied(true);
      onMessage(tx("Uygulama bağlantısı kopyalandı.", "App link copied."));
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      onMessage(tx("Bağlantı kopyalanamadı.", "Could not copy app link."));
    }
  };

  const handleCopyWebShareLink = async () => {
    if (!hasVisibleLayers) return;
    try {
      const origin = typeof window !== "undefined" ? `${window.location.origin}/crossio/editor` : undefined;
      const shareUrl = await buildCrossioWebShareLink(project, origin);
      await navigator.clipboard.writeText(shareUrl);
      trackEvent("editor_copy_web_share_link", { layer_count: visibleLayers.length });
      setWebShareCopied(true);
      onMessage(tx("Paylaşım linki kopyalandı! Arkadaşın bu linkle tasarımı tarayıcıda açabilir.", "Share link copied! Anyone with this link can open the design in the editor."));
      window.setTimeout(() => setWebShareCopied(false), 2000);
    } catch {
      onMessage(tx("Paylaşım linki oluşturulamadı.", "Could not create share link."));
    }
  };

  return (
    <div className="editor-export-sections">
      <section className="editor-export-card editor-export-android" aria-label={tx("Android'e aktar", "Transfer to Android")}>
        <div className="editor-export-android-body">
          <div className="editor-export-section-title">{tx("Crossio’da aç (Android)", "Open in Crossio (Android)")}</div>
          <p className="editor-hint">
            {tx("QR kodu telefonunla okut veya bağlantıyı kopyalayıp uygulamada aç.", "Scan the QR code with your phone or copy the link to open in the app.")}
          </p>
          <div className="editor-export-app-actions">
            <button
              type="button"
              className="editor-primary editor-export-btn"
              disabled={exporting || !appUrl}
              onClick={handleOpenInApp}
            >
              <Smartphone size={15} aria-hidden="true" />
              {tx("Crossio’da aç", "Open in Crossio")}
            </button>
            <button
              type="button"
              className="editor-secondary-btn editor-export-btn"
              disabled={exporting || !appUrl}
              onClick={handleCopyLink}
            >
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              {copied ? tx("Kopyalandı", "Copied") : tx("Uygulama linkini kopyala", "Copy app link")}
            </button>
          </div>

          <a
            className="editor-play-inline-link"
            href={PLAY_STORE_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackEvent("play_store_click", { placement: "editor_export_modal", language: isTr ? "tr" : "en" })}
          >
            <span>{tx("Crossio yüklü değil mi? Google Play’den indir", "Don't have Crossio? Get it on Google Play")}</span>
            <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
        <figure className="editor-export-qr">
          <div className="editor-export-qr-box">
            {qrLoading ? (
              <div className="editor-export-qr-placeholder" aria-busy="true">
                <QrCode size={32} aria-hidden="true" />
              </div>
            ) : qrDataUrl ? (
              <img
                src={qrDataUrl}
                alt={tx("Tasarımı Android Crossio editöründe açmak için QR kod", "QR code to open this design in the Crossio Android editor")}
                width={200}
                height={200}
                className="editor-export-qr-img"
              />
            ) : (
              <div className="editor-export-qr-placeholder">
                <QrCode size={28} aria-hidden="true" />
                <span>
                  {!hasVisibleLayers
                    ? tx("Görünür şekil ekleyin", "Add a visible shape")
                    : qrTooLarge
                      ? tx("QR için çok büyük", "Too large for QR")
                      : tx("QR hazırlanamadı", "QR unavailable")}
                </span>
              </div>
            )}
          </div>
          <figcaption>{tx("Telefon kamerasıyla okut", "Scan with phone camera")}</figcaption>
        </figure>
      </section>

      {!androidOnly && <section className="editor-export-card" aria-label={tx("Dosya olarak indir", "Download files")}>
        <div className="editor-export-section-title">{tx("Dosya olarak indir & paylaş", "Download & share")}</div>

        <div className="editor-export-png-row">
          <EditorSelect
            aria-label={tx("PNG boyutu", "PNG size")}
            value={size}
            disabled={exporting}
            onChange={(e) => setSize(Number(e.target.value) as 256 | 512 | 1024)}
          >
            {[256, 512, 1024].map((n) => (
              <option key={n} value={n}>
                {n} × {n} px
              </option>
            ))}
          </EditorSelect>
          <button
            type="button"
            className="editor-secondary-btn editor-export-btn"
            disabled={exporting || !hasVisibleLayers}
            onClick={onDownloadPng}
          >
            <Download size={15} aria-hidden="true" />
            {exporting ? tx("Hazırlanıyor…", "Exporting…") : tx("Şeffaf PNG indir", "Download transparent PNG")}
          </button>
        </div>
        <button
          type="button"
          className="editor-secondary-btn editor-export-btn editor-export-full editor-export-share-btn"
          disabled={exporting || !hasVisibleLayers}
          onClick={handleCopyWebShareLink}
        >
          {webShareCopied ? <Check size={15} aria-hidden="true" /> : <Share2 size={15} aria-hidden="true" />}
          {webShareCopied
            ? tx("Web paylaşım linki kopyalandı", "Web share link copied")
            : tx("Web paylaşım linkini kopyala", "Copy web share link")}
        </button>
        <p className="editor-hint editor-export-subhint">
          {!hasVisibleLayers
            ? tx("PNG indirmek veya paylaşmak için görünür bir şekil ekleyin.", "Add a visible shape to download or share.")
            : tx("Şeffaf PNG indir veya Discord/WhatsApp'ta paylaşmak için tarayıcı linkini kopyala.", "Download a transparent PNG or copy a web link to share on Discord/WhatsApp.")}
        </p>
      </section>}
    </div>
  );
}
