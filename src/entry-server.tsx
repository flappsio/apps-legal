import { renderToPipeableStream } from "react-dom/server";
import { Writable } from "node:stream";
import { StaticRouter } from "react-router-dom";
import { ThemeProvider } from "@/context/ThemeContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { CrosshairStateProvider } from "@/context/CrosshairStateContext";
import { PrerenderSEOContext, type SEOHeadProps } from "@/components/seo/SEOHead";
import App from "@/App";

export const render = (url: string): Promise<{ html: string; seo: SEOHeadProps }> => new Promise((resolve, reject) => {
  let html = "";
  let seo: SEOHeadProps | undefined;
  const output = new Writable({ write(chunk, _encoding, callback) { html += chunk.toString(); callback(); } });
  output.on("finish", () => {
    if (seo) resolve({ html, seo });
    else if (url === "/404-not-found") resolve({ html, seo: { title: "404 — Sayfa Bulunamadı | flappsio", description: "", canonicalPath: "/404" } });
    else reject(new Error(`Missing SEO metadata for ${url}`));
  });
  output.on("error", reject);
  const stream = renderToPipeableStream(
    <PrerenderSEOContext.Provider value={(metadata) => { seo = metadata; }}>
      <StaticRouter location={url}>
        <LanguageProvider>
          <ThemeProvider>
            <CrosshairStateProvider>
              <App />
            </CrosshairStateProvider>
          </ThemeProvider>
        </LanguageProvider>
      </StaticRouter>
    </PrerenderSEOContext.Provider>,
    { onAllReady() { stream.pipe(output); }, onError: reject },
  );
});
