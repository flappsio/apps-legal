import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { QuickAnswerBlock } from "@/components/crossio/QuickAnswerBlock";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Check,
  Copy,
  Crosshair,
  Download,
  ExternalLink,
  Sparkles,
  Terminal,
  Wrench,
} from "lucide-react";
import { trackEvent } from "@/lib/analytics";

const MCP_ENDPOINT = "https://mcp.flappsio.com/mcp";

const MCP_CONFIG_SNIPPET = `{
  "mcpServers": {
    "crossio": {
      "type": "http",
      "url": "https://mcp.flappsio.com/mcp"
    }
  }
}`;

export const CrosshairMcpPage: React.FC = () => {
  const { t, isTr } = useLanguage();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      trackEvent("mcp_copy", { item: key, language: isTr ? "tr" : "en" });
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current));
      }, 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts
    }
  };

  const title = isTr
    ? "Crossio MCP Sunucusu — Yapay Zeka ile Nişangah Tasarla | Crossio"
    : "Crossio MCP Server — Design FPS Crosshairs with AI | Crossio";

  const description = isTr
    ? "ChatGPT, Claude ve Cursor gibi yapay zeka asistanlarına tek URL ile bağlanın. Metinden veya ekran görüntüsünden katmanlı Crossio nişangahları oluşturup doğrudan web editöre ve Android uygulamasına aktarın."
    : "Connect ChatGPT, Claude, or Cursor to the official Crossio remote MCP server (https://mcp.flappsio.com/mcp). Design multi-layer FPS crosshairs from text or screenshots and open them directly in the web editor or Android app.";

  const prompts = isTr
    ? [
        {
          id: "prompt-create",
          label: "Sıfırdan tasarım",
          text: "Crossio ile siyah dış çizgili, ince camgöbeği (cyan) Valorant tarzı bir artı + merkez nokta nişangah tasarla ve içe aktarma linkini ver.",
        },
        {
          id: "prompt-image",
          label: "Ekran görüntüsünden kopyala",
          text: "Yüklediğim ekran görüntüsündeki nişangahı analiz et ve Crossio'da düzenlenebilir katmanlar olarak yeniden oluştur.",
        },
        {
          id: "prompt-edit",
          label: "Mevcut linki düzenle",
          text: "Bu Crossio paylaşım linkini incele, kollar arasındaki boşluğu biraz aç ve rengini neon yeşile çevir.",
        },
      ]
    : [
        {
          id: "prompt-create",
          label: "Design from text",
          text: "Design a crisp cyan Valorant-style cross with a black outline and small center dot using Crossio, and return the web editor and Android import links.",
        },
        {
          id: "prompt-image",
          label: "Recreate from screenshot",
          text: "Inspect the reticle in this uploaded screenshot and recreate it as editable Crossio layers with the fewest native shapes.",
        },
        {
          id: "prompt-edit",
          label: "Modify an existing link",
          text: "Inspect this Crossio share link, widen the center gap slightly, and switch the color to neon green.",
        },
      ];

  const tools = isTr
    ? [
        {
          name: "get_editor_capabilities",
          desc: "Crossio'nun desteklediği 28 vektör şekli, koordinat sınırları, renk/dış çizgi/neon/gölge alanları ve hazır gradyanları döndürür.",
        },
        {
          name: "create_crosshair_link",
          desc: "En fazla 25 katmandan oluşan bir tasarımı doğrular, normalize eder ve tıklanabilir Web Editör + Android içe aktarma URL'lerini üretir.",
        },
        {
          name: "inspect_crosshair_link",
          desc: "Mevcut bir Crossio linkini (?s=, ?d= veya ?z=) düzenlenebilir katman JSON'una çözer; böylece yapay zeka mevcut tasarımı güncelleyebilir.",
        },
      ]
    : [
        {
          name: "get_editor_capabilities",
          desc: "Returns all 28 supported vector shapes, coordinate bounds, outline/shadow/neon fields, and gradient presets.",
        },
        {
          name: "create_crosshair_link",
          desc: "Validates and normalizes up to 25 crosshair layers and returns clickable Web Editor and Android App import URLs.",
        },
        {
          name: "inspect_crosshair_link",
          desc: "Decodes an existing Crossio link (?s=, ?d=, or ?z=) into editable layer JSON so AI assistants can inspect or tweak it.",
        },
      ];

  return (
    <div className="min-h-screen py-10 sm:py-16">
      <SEOHead
        title={title}
        description={description}
        canonicalPath="/crossio/mcp"
        keywords={[
          "crossio mcp",
          "crosshair mcp server",
          "ai crosshair generator",
          "chatgpt crosshair maker",
          "claude mcp gaming",
          "transparent crosshair png maker",
        ]}
        breadcrumbs={[
          { name: t("common.home"), url: "/" },
          { name: "Crossio", url: "/crossio" },
          { name: "MCP Server", url: "/crossio/mcp" },
        ]}
      />

      <div className="container max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto space-y-4">
          <Badge variant="brand" className="text-xs px-3 py-1 font-semibold">
            {isTr ? "Resmi Remote MCP Sunucusu" : "Official Remote MCP Server"}
          </Badge>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-foreground tracking-tight">
            {isTr
              ? "Yapay Zeka ile Crossio Nişangahı Tasarla"
              : "Design Crossio Crosshairs with AI"}
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            {isTr
              ? "ChatGPT, Claude veya Cursor'ı Crossio'nun ücretsiz ve anahtarsız MCP sunucusuna bağlayın; saniyeler içinde düzenlenebilir FPS nişangahları ve şeffaf PNG linkleri üretin."
              : "Connect ChatGPT, Claude, or Cursor to Crossio's free, zero-auth remote MCP server to generate editable FPS crosshairs and transparent PNG editor links in seconds."}
          </p>
        </div>

        {/* Quick Answer AEO/GEO Block */}
        <QuickAnswerBlock
          question={
            isTr
              ? "Crossio MCP Sunucusu nedir?"
              : "What is the Crossio MCP Server?"
          }
          summary={
            isTr
              ? "Crossio MCP (com.flappsio/crossio), yapay zeka asistanlarının 28 vektör şekil ve 25 katmana kadar özel FPS nişangahı tasarlayıp doğrudan flappsio.com/crossio/editor ve Crossio Android uygulamasına aktarmasını sağlayan, API anahtarı gerektirmeyen ücretsiz bir Streamable HTTP sunucusudur."
              : "Crossio MCP (com.flappsio/crossio) is a free, stateless Streamable HTTP server with no API key required. It lets AI assistants design custom FPS crosshairs using up to 25 layers and 28 vector shapes, then output ready-to-open links for the web editor (transparent PNG export) and the Crossio Android overlay app."
          }
          keyPoints={
            isTr
              ? [
                  "Ücretsiz ve API anahtarı gerektirmez (salt-okunur, hesap verisi tutmaz)",
                  "Resmi MCP Registry (com.flappsio/crossio) üzerinde doğrulanmıştır",
                  "ChatGPT, Claude, Cursor ve VS Code Streamable HTTP istemcileriyle uyumludur",
                ]
              : [
                  "Free and zero-auth (stateless, read-only tools, no account required)",
                  "Verified on the Official MCP Registry as com.flappsio/crossio",
                  "Works with ChatGPT, Claude, Cursor, and VS Code Streamable HTTP clients",
                ]
          }
        />

        {/* Connect Block */}
        <section className="bg-card/40 border border-border/70 rounded-3xl p-6 sm:p-8 backdrop-blur-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-primary/10 text-primary">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                {isTr ? "1. Tek URL ile Bağlan" : "1. Connect with One URL"}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {isTr
                  ? "Streamable HTTP destekleyen istemcinize doğrudan aşağıdaki adresi ekleyin."
                  : "Add this Streamable HTTP endpoint directly in any MCP-compatible client."}
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-background/80 border border-border rounded-2xl p-3">
            <code className="flex-1 text-sm font-mono text-foreground px-2 py-1 break-all">
              {MCP_ENDPOINT}
            </code>
            <Button
              type="button"
              size="sm"
              variant="secondary"
              className="rounded-xl shrink-0"
              onClick={() => handleCopy("endpoint", MCP_ENDPOINT)}
            >
              {copiedKey === "endpoint" ? (
                <>
                  <Check className="w-4 h-4 mr-1.5 text-emerald-500" />
                  {isTr ? "Kopyalandı" : "Copied"}
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 mr-1.5" />
                  {isTr ? "URL Kopyala" : "Copy URL"}
                </>
              )}
            </Button>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {isTr
                  ? "Claude / Cursor / VS Code JSON Yapılandırması"
                  : "Claude / Cursor / VS Code JSON Config"}
              </span>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                className="h-7 px-2 text-xs"
                onClick={() => handleCopy("config", MCP_CONFIG_SNIPPET)}
              >
                {copiedKey === "config" ? (
                  <>
                    <Check className="w-3.5 h-3.5 mr-1 text-emerald-500" />
                    {isTr ? "Kopyalandı" : "Copied"}
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 mr-1" />
                    {isTr ? "JSON Kopyala" : "Copy JSON"}
                  </>
                )}
              </Button>
            </div>
            <pre className="bg-background/80 border border-border rounded-2xl p-4 text-xs sm:text-sm font-mono text-foreground overflow-x-auto">
              <code>{MCP_CONFIG_SNIPPET}</code>
            </pre>
          </div>
        </section>

        {/* Example Prompts */}
        <section className="bg-card/40 border border-border/70 rounded-3xl p-6 sm:p-8 backdrop-blur-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-amber-500/10 text-amber-400">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-foreground">
                {isTr ? "2. Örnek İstemi Dene" : "2. Try an Example Prompt"}
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                {isTr
                  ? "Bağladıktan sonra sohbete şu örneklerden birini yapıştırmanız yeterli."
                  : "Paste any of these prompts into your AI chat once connected."}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3">
            {prompts.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-background/60 border border-border/80 rounded-2xl p-4"
              >
                <div className="space-y-1">
                  <span className="text-xs font-semibold text-primary">
                    {item.label}
                  </span>
                  <p className="text-sm text-foreground leading-relaxed">
                    “{item.text}”
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="rounded-xl shrink-0 self-start sm:self-center"
                  onClick={() => handleCopy(item.id, item.text)}
                >
                  {copiedKey === item.id ? (
                    <>
                      <Check className="w-3.5 h-3.5 mr-1.5 text-emerald-500" />
                      {isTr ? "Kopyalandı" : "Copied"}
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5 mr-1.5" />
                      {isTr ? "Kopyala" : "Copy"}
                    </>
                  )}
                </Button>
              </div>
            ))}
          </div>
        </section>

        {/* Available Tools */}
        <section className="bg-card/40 border border-border/70 rounded-3xl p-6 sm:p-8 backdrop-blur-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-500/10 text-emerald-400">
              <Wrench className="w-5 h-5" />
            </div>
            <h2 className="text-xl sm:text-2xl font-bold text-foreground">
              {isTr ? "Sunulan MCP Araçları" : "Available MCP Tools"}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {tools.map((tool) => (
              <div
                key={tool.name}
                className="bg-background/60 border border-border/80 rounded-2xl p-4 space-y-2"
              >
                <code className="text-xs font-mono font-semibold text-primary break-all">
                  {tool.name}
                </code>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                  {tool.desc}
                </p>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
            <a
              href="https://mcptry.com/servers/com.flappsio/crossio"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-primary transition-colors underline underline-offset-4"
            >
              mcptry.com <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://github.com/flappsio/apps-legal/tree/master/workers/crossio-mcp"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-primary transition-colors underline underline-offset-4"
            >
              GitHub Source <ExternalLink className="w-3 h-3" />
            </a>
            <a
              href="https://mcp.flappsio.com/openapi.json"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 hover:text-primary transition-colors underline underline-offset-4"
            >
              OpenAPI 3.1 Spec <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </section>

        {/* Bottom CTA */}
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button asChild size="lg" className="rounded-full shadow-lg shadow-primary/25">
            <Link to={isTr ? "/crossio/editor" : "/crossio/editor?lang=en"}>
              <Crosshair className="w-5 h-5 mr-2" />
              {isTr ? "Web Editörü Aç" : "Open Web Editor"}
            </Link>
          </Button>
          <Button
            size="lg"
            variant="outline"
            className="rounded-full"
            onClick={() => {
              trackEvent("play_store_click", {
                placement: "mcp_page_cta",
                language: isTr ? "tr" : "en",
              });
              window.open(
                "https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair",
                "_blank",
              );
            }}
          >
            <Download className="w-5 h-5 mr-2" />
            {t("common.getOnGooglePlay")}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CrosshairMcpPage;
