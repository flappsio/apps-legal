import { CROSSHAIR_GRADIENT_IDS, CROSSHAIR_GRADIENTS } from "@/lib/crosshairGradients";
import { ANDROID_CROSSHAIR_SHAPES, androidCrosshairPath, isAndroidCrosshairShape } from "@/lib/androidCrosshairShapes";
import { useEffect, useRef, useState } from "react";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowUp, Check, ChevronDown, Circle, FileText, Home, Keyboard, Layers, MoreHorizontal, Move, PanelLeftClose, Redo2, Search, Share2, Shapes, Smartphone, Sparkles, Undo2, Copy, Crosshair, Download, Eye, EyeOff, FolderOpen, LockKeyhole, Minus, Plus, Save, Settings2, Square, Trash2, UnlockKeyhole, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { trackEvent } from "@/lib/analytics";
import { buildCrossioAppLink, buildCrossioWebShareLink, CROSSIO_APP_IMPORT_URL, parseCrossioShareLink } from "@/lib/crosshairAppLink";
import { EditorCanvas } from "@/components/crossio/editor/EditorCanvas";
import { ExportCrosshairContent } from "@/components/crossio/editor/ExportCrosshairContent";
import { ColorField, NumberField } from "@/components/crossio/editor/EditorFields";
import { useEditorProject } from "@/components/crossio/editor/useEditorProject";
import { clamp, createElements, createProject, CrosshairLayer, CrosshairProject, downloadBlob, ElementType, groupLayers, layerBounds, layerSvg, MAX_FILE_BYTES, MAX_LAYERS, moveLayerTo, parseProject, projectFilename, reorderLayer, symmetryCopies, uid, ungroupLayers, updateLayer } from "@/lib/crosshairEditor";
import "@/components/crossio/editor/editor.css";

function EditorDialog({ title, close, children }: { title: string; close: () => void; children: React.ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className="editor-dialog" aria-label={title} onCancel={e => { e.preventDefault(); close(); }}>
    <div className="editor-dialog-heading"><h2>{title}</h2><button type="button" onClick={close} aria-label="Kapat / Close"><X size={18} /></button></div>{children}
  </dialog>;
}

export default function CrosshairEditorPage() {
  const { isTr } = useLanguage();
  const tx = (tr: string, en: string) => isTr ? tr : en;
  const { project, setProject, saved, ready, status, replace, saveNamed, deleteSaved, undo, redo, canUndo, canRedo } = useEditorProject();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const selectedId = selectedIds[0] ?? null;
  const setSelectedId = (id: string | null) => setSelectedIds(id ? [id] : []);
  const [tab, setTab] = useState("elements");
  const [libraryTab, setLibraryTab] = useState("elements");
  const [panelOpen, setPanelOpen] = useState(true);
  const [elementQuery, setElementQuery] = useState("");
  const [showExport, setShowExport] = useState(false);
  const [showAndroidBanner, setShowAndroidBanner] = useState(false);
  const [showMobileColorStrip, setShowMobileColorStrip] = useState(false);
  const [mobileSection, setMobileSection] = useState<"edit" | "position" | "effects">("edit");
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [multiSelect, setMultiSelect] = useState(false);
  const [fitZoom, setFitZoom] = useState(1);
  const fitZoomRef = useRef(1);
  const openPanel = (next: string) => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 900;
    setShowMobileColorStrip(false);
    if (isMobile && panelOpen && tab === next) {
      setPanelOpen(false);
      return;
    }
    setTab(next);
    if (next !== "settings") setLibraryTab(next);
    setPanelOpen(true);
  };
  const openMobileSection = (section: "edit" | "position" | "effects") => {
    setShowMobileColorStrip(false);
    if (panelOpen && tab === "settings" && mobileSection === section) {
      setPanelOpen(false);
      return;
    }
    setMobileSection(section);
    setTab("settings");
    setPanelOpen(true);
  };
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [snap, setSnap] = useState(true);
  const [scene, setScene] = useState("dark");
  const [previewImages, setPreviewImages] = useState<{ name: string; url: string }[]>([]);
  const previewImagesRef = useRef<typeof previewImages>([]);
  const previewInput = useRef<HTMLInputElement>(null);

  useEffect(() => () => {
    previewImagesRef.current.forEach(({ url }) => URL.revokeObjectURL(url));
    previewImagesRef.current = [];
  }, []);

  const previewImage = previewImages.find(({ url }) => url === scene);

  const [size, setSize] = useState<256 | 512 | 1024>(512);
  const [message, setMessage] = useState("");
  const [exporting, setExporting] = useState(false);
  const [showSaved, setShowSaved] = useState(false);
  const [confirmation, setConfirmation] = useState<{ title: string; action: () => void } | null>(null);
  const [incoming, setIncoming] = useState<{ project: CrosshairProject; source: "demo" | "shared" } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const navigate = useNavigate();
  const seenIncoming = useRef(false);
  const selectedLayers = project.layers.filter(layer => selectedIds.includes(layer.id));
  const selected = selectedLayers.length === 1 ? selectedLayers[0] : undefined;
  const editableLayers = selectedLayers.filter(layer => !layer.locked);
  const allLocked = selectedLayers.length > 0 && editableLayers.length === 0;
  const actualZoom = zoom === "fit" ? fitZoom : zoom;
  const changeZoom = (delta: number) => setZoom(z => clamp(Math.round(((z === "fit" ? fitZoom : z) + delta) * 100) / 100, 0.25, 4));
  const selectLayers = (ids: string[]) => {
    setSelectedIds(ids);
    if (ids.length === 0) {
      setShowMobileColorStrip(false);
    } else if (typeof window === "undefined" || window.innerWidth >= 900) {
      setTab("settings");
    }
  };

  useEffect(() => {
    if (window.innerWidth < 900) {
      setPanelOpen(false);
    }
  }, []);

  useEffect(() => {
    try {
      const isAndroid = /android/i.test(navigator.userAgent);
      const dismissed = window.sessionStorage.getItem("crossio.editor.androidBannerDismissed") === "1";
      if (isAndroid && !dismissed) setShowAndroidBanner(true);
    } catch {
      if (/android/i.test(navigator.userAgent)) setShowAndroidBanner(true);
    }
  }, []);

  useEffect(() => {
    setSelectedIds(ids => {
      const valid = ids.filter(id => project.layers.some(layer => layer.id === id));
      return valid.length === ids.length ? ids : valid;
    });
  }, [project.layers]);
  const failedSave = () => setMessage(tx("Yerel kayıt yapılamadı. Çalışmanız burada korunuyor; değiştirmeden önce proje dosyasını indirin.", "Local save failed. Your work remains here; download the project before replacing it."));
  const update = (patch: Partial<CrosshairLayer>) => { if (selectedId) setProject(p => updateLayer(p, selectedId, patch)); };
  const replaceWith = (next: CrosshairProject) => {
    if (!replace(next)) { failedSave(); return false; }
    setSelectedIds([]);
    openPanel("elements");
    setMessage(tx("Önceki çalışma kayıtlı tasarımlara eklendi.", "Previous work was preserved in saved designs."));
    return true;
  };

  const duplicateSelected = (id?: string) => {
    const ids = id ? [id] : selectedIds;
    if (ids.length === 0) return;
    let next = project;
    const copiedGroups = new Map<string, string>();
    const newIds: string[] = [];
    for (const tid of ids) {
      const l = next.layers.find(layer => layer.id === tid);
      if (l && !l.locked && next.layers.length < MAX_LAYERS) {
        const copyId = uid();
        let groupId: string | undefined;
        if (l.groupId && ids.filter(tid => project.layers.find(layer => layer.id === tid)?.groupId === l.groupId).length > 1) {
          if (!copiedGroups.has(l.groupId)) copiedGroups.set(l.groupId, uid());
          groupId = copiedGroups.get(l.groupId);
        }
        const copyLayer = { ...l, groupId, id: copyId, name: `${l.name} +`, x: clamp(l.x + 4, -128, 128), y: clamp(l.y + 4, -128, 128) };
        const idx = next.layers.findIndex(layer => layer.id === tid);
        const layers = [...next.layers];
        layers.splice(idx + 1, 0, copyLayer);
        next = { ...next, layers };
        newIds.push(copyId);
      }
    }
    setProject(next);
    if (newIds.length > 0) setSelectedIds(newIds);
  };

  const deleteSelected = () => {
    if (selectedIds.length === 0) return;
    setProject(p => ({ ...p, layers: p.layers.filter(l => !selectedIds.includes(l.id) || l.locked) }));
    setSelectedIds(project.layers.filter(l => selectedIds.includes(l.id) && l.locked).map(l => l.id));
  };

  const toggleLockSelected = () => {
    if (selectedIds.length === 0) return;
    const anyUnlocked = project.layers.some(l => selectedIds.includes(l.id) && !l.locked);
    setProject(p => ({
      ...p,
      layers: p.layers.map(l => selectedIds.includes(l.id) ? { ...l, locked: anyUnlocked } : l)
    }));
  };

  const handleGroup = () => {
    if (selectedIds.length < 2 || editableLayers.length !== selectedLayers.length) return;
    setProject(p => groupLayers(p, selectedIds));
  };

  const handleUngroup = () => {
    if (selectedIds.length === 0 || editableLayers.length !== selectedLayers.length) return;
    setProject(p => ungroupLayers(p, selectedIds));
  };

  const handleMoveLayers = (moves: { id: string; x: number; y: number }[], isFinal?: boolean) => {
    setProject(p => ({
      ...p,
      layers: p.layers.map(layer => {
        const m = moves.find(item => item.id === layer.id);
        return m && !layer.locked ? { ...layer, x: m.x, y: m.y } : layer;
      })
    }), { historyCommit: isFinal });
  };

  useEffect(() => {
    const el = stageContainerRef.current;
    if (!el) return;

    const handleWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        e.stopPropagation();
        setZoom(z => {
          const current = z === "fit" ? fitZoomRef.current : z;
          const delta = e.deltaY < 0 ? 0.25 : -0.25;
          const next = Math.round((current + delta) * 100) / 100;
          return Math.max(0.25, Math.min(4, next));
        });
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target;
      if (!ready || e.defaultPrevented || document.querySelector("dialog[open], [role='menu']")) return;
      if (target instanceof Element && target.closest("input, textarea, select, [contenteditable='true']")) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (saveNamed()) setMessage(tx("Tasarım kaydedildi.", "Design saved.")); else failedSave();
        return;
      }
      if (e.key === "Escape") { setSelectedIds([]); return; }
      if (e.key === "?" && !e.ctrlKey && !e.metaKey) { setShowShortcuts(true); return; }

      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedIds.length > 0) {
        e.preventDefault();
        deleteSelected();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        if (e.shiftKey) { e.preventDefault(); canRedo && redo(); }
        else { e.preventDefault(); canUndo && undo(); }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        canRedo && redo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'd' && selectedIds.length > 0) {
        e.preventDefault();
        duplicateSelected();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'g') {
        e.preventDefault();
        if (e.shiftKey) handleUngroup();
        else handleGroup();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setSelectedIds(project.layers.map(l => l.id));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIds, project, ready, undo, redo, canUndo, canRedo, saved, isTr]);

  useEffect(() => {
    if (!ready || seenIncoming.current) return;
    if (location.state?.editorProject) {
      seenIncoming.current = true;
      try { setIncoming({ project: parseProject(location.state.editorProject), source: "demo" }); }
      catch { setMessage(isTr ? "Demo tasarımı açılamadı." : "Could not open demo design."); }
      navigate(location.pathname + location.search, { replace: true, state: null });
      return;
    }
    const params = new URLSearchParams(location.search);
    if (!params.has("z") && !params.has("d")) return;
    seenIncoming.current = true;
    (async () => {
      try {
        const shared = await parseCrossioShareLink(location.search);
        if (shared) setIncoming({ project: shared, source: "shared" });
      } catch {
        setMessage(isTr ? "Paylaşılan tasarım linki geçersiz veya bozuk." : "Shared crosshair link is invalid or corrupted.");
      } finally {
        params.delete("v");
        params.delete("z");
        params.delete("d");
        const cleanSearch = params.toString();
        navigate(location.pathname + (cleanSearch ? `?${cleanSearch}` : ""), { replace: true });
      }
    })();
  }, [ready, location, navigate, isTr]);

  const handleQuickShareLink = async () => {
    if (!project.layers.some(l => l.visible)) {
      setMessage(tx("Paylaşmak için en az bir görünür şekil ekleyin.", "Add at least one visible shape to share."));
      return;
    }
    try {
      const origin = typeof window !== "undefined" ? `${window.location.origin}/crossio/editor` : undefined;
      const shareUrl = await buildCrossioWebShareLink(project, origin);
      await navigator.clipboard.writeText(shareUrl);
      trackEvent("editor_copy_web_share_link", { layer_count: project.layers.filter(l => l.visible).length });
      setMessage(tx("Paylaşım linki kopyalandı! Arkadaşın bu linkle tasarımı açabilir.", "Share link copied! Anyone with this link can open your crosshair."));
    } catch {
      setMessage(tx("Paylaşım linki oluşturulamadı.", "Could not copy share link."));
    }
  };

  const elements: { type: ElementType; tr: string; en: string; icon: React.ReactNode }[] = [
    { type: "line", tr: "Çizgi", en: "Line", icon: <Minus /> },
    { type: "dot", tr: "Nokta", en: "Dot", icon: <Circle fill="currentColor" size={12} /> },
    { type: "ring", tr: "Halka", en: "Ring", icon: <Circle /> },
    { type: "rectangle", tr: "Dikdörtgen", en: "Rectangle", icon: <Square /> },
    { type: "cross", tr: "Cross", en: "Cross", icon: <Crosshair /> },
    { type: "t", tr: "T şekli", en: "T shape", icon: <svg viewBox="0 0 24 24"><path d="M3 8h7m4 0h7M12 10v11" fill="none" stroke="currentColor" strokeWidth="2" /></svg> },
    { type: "diamond", tr: "Elmas", en: "Diamond", icon: <Square style={{ transform: "rotate(45deg)" }} /> },
    { type: "triangle", tr: "Üçgen", en: "Triangle", icon: <svg viewBox="0 0 24 24"><polygon points="12,2 22,22 2,22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg> },
    { type: "star", tr: "Yıldız", en: "Star", icon: <svg viewBox="0 0 24 24"><polygon points="12,2 15,9 22,9 16,14 18,21 12,17 6,21 8,14 2,9 9,9" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /></svg> },
    { type: "brackets", tr: "Köşeler", en: "Brackets", icon: <svg viewBox="0 0 24 24"><path d="M6 3H3v3M18 3h3v3M6 21H3v-3M18 21h3v-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg> },
    ...Object.keys(ANDROID_CROSSHAIR_SHAPES).filter(isAndroidCrosshairShape).map((type) => {
      const config = ANDROID_CROSSHAIR_SHAPES[type];
      const gap = "gap" in config ? config.gap * (type === "crosshair" || type === "milDot" || type === "inwardChevrons" ? 0.5 : 1) : 0;
      return {
        type, tr: config.tr, en: config.en,
        icon: <svg viewBox="-12 -12 24 24" aria-hidden="true"><path d={androidCrosshairPath(type, 9, gap)} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>,
      };
    }),
  ];
  const add = (layers: CrosshairLayer[]) => {
    if (project.layers.length + layers.length > MAX_LAYERS) { setMessage(tx("En fazla 100 katman ekleyebilirsiniz.", "You can add up to 100 layers.")); return; }
    setProject(p => ({ ...p, layers: [...p.layers, ...layers] }));
    setSelectedId(layers[0]?.id ?? null);
    setTab("settings");
  };
  const visibleElements = elements.filter(element => tx(element.tr, element.en).toLocaleLowerCase(isTr ? "tr" : "en").includes(elementQuery.toLocaleLowerCase(isTr ? "tr" : "en")));
  const button = (label: string, icon: React.ReactNode, action: () => void, disabled = false) => <button type="button" title={label} aria-label={label} onClick={action} disabled={disabled}>{icon}</button>;
  const numeric = (key: string, label: string, value: number, min: number, max: number, step = 1, unit = "px") => <NumberField key={key} label={label} value={value} min={min} max={max} step={step} unit={unit} onChange={v => update({ [key]: v } as Partial<CrosshairLayer>)} />;

  const editorName = tx("Online Nişangâh Oluşturma Aracı", "Online Crosshair Maker");
  const editorDescription = tx(
    "Tarayıcıda kendi nişangâhınızı oluşturun. Şekil, renk ve katmanları düzenleyin, tasarımınızı şeffaf PNG olarak indirin.",
    "Create a custom crosshair in your browser. Adjust shapes, colors, and layers, then download your design as a transparent PNG."
  );
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    "name": editorName,
    "alternateName": tx("Crosshair oluşturma aracı", "Crosshair generator"),
    "description": editorDescription,
    "url": `https://flappsio.com/crossio/editor${isTr ? "" : "?lang=en"}`,
    "applicationCategory": "DesignApplication",
    "operatingSystem": "WebBrowser",
    "offers": {
      "@type": "Offer",
      "price": "0",
      "priceCurrency": "USD"
    }
  };

  return <>
    <section className="border-b border-border bg-background px-4 py-5 sm:px-6 sm:py-7" aria-labelledby="editor-about">
      <div className="mx-auto max-w-7xl">
        <h1 id="editor-about" className="text-2xl font-bold tracking-tight sm:text-3xl">{editorName}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">{editorDescription}</p>
        <details className="mt-2 max-w-2xl text-sm">
          <summary className="w-fit cursor-pointer rounded py-2 font-medium text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
            {tx("Nişangâh nasıl oluşturulur?", "How do I make a crosshair?")}
          </summary>
          <ol className="list-decimal space-y-1 py-2 pl-5 text-muted-foreground">
            <li>{tx("Artı, nokta, halka veya başka bir şekil ekleyin.", "Add a cross, dot, ring, or another shape.")}</li>
            <li>{tx("Renk, kalınlık ve konumu ayarlayın.", "Adjust the color, thickness, and position.")}</li>
            <li>{tx("Şeffaf PNG indirin veya düzenlenebilir proje dosyasını kaydedin.", "Download a transparent PNG or save the editable project file.")}</li>
          </ol>
          <Link to={isTr ? "/crossio/custom-png-crosshair" : "/crossio/custom-png-crosshair?lang=en"} className="inline-flex py-2 font-medium text-primary underline underline-offset-4">
            {tx("PNG’yi Android’de kullanma", "Use your PNG on Android")}
          </Link>
        </details>
      </div>
    </section>
    <div className="crosshair-editor" id="editor-workspace">
    <SEOHead 
      title={`${editorName} | Crossio`}
      description={editorDescription}
      canonicalPath="/crossio/editor"
      jsonLd={webAppJsonLd}
    />
    <header className="editor-header">
      <div className="editor-header-left">
        <Link to="/crossio" className="editor-brand" aria-label={tx("Crossio ana sayfası", "Crossio home")}>
          <ArrowLeft size={16} className="editor-brand-back-desktop" />
          <Home size={20} className="editor-brand-home-mobile" />
          <span className="editor-brand-name m-0 text-sm font-semibold leading-none">{tx("Crossio Editör", "Crossio Editor")}</span>
        </Link>
        <div className="editor-mobile-top-history">
          {button(tx("Geri al", "Undo"), <Undo2 size={18} />, undo, !ready || !canUndo)}
          {button(tx("Yinele", "Redo"), <Redo2 size={18} />, redo, !ready || !canRedo)}
        </div>
      </div>
      <div className="editor-project-name"><input disabled={!ready} aria-label={tx("Tasarım adı", "Design name")} maxLength={80} value={project.name} onChange={e => setProject(p => ({ ...p, name: e.target.value }))} onBlur={() => { if (!project.name.trim()) setProject(p => ({ ...p, name: "Crosshair" })); }} /></div>
      <div className="editor-header-actions">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button type="button" className="editor-mobile-menu-trigger" disabled={!ready} aria-label={tx("Menü", "Menu")}>
              <MoreHorizontal size={20} />
            </button>
          </DropdownMenu.Trigger>
          <DropdownMenu.Portal><DropdownMenu.Content className="editor-file-menu" align="end" sideOffset={8} collisionPadding={12}>
            <DropdownMenu.Item onSelect={() => setConfirmation({ title: tx("Yeni tasarım oluşturulsun mu? Mevcut çalışma saklanacak.", "Create a new design? Current work will be preserved."), action: () => replaceWith(createProject(tx("Yeni tasarım", "New design"), [])) })}><Plus size={16} />{tx("Yeni tasarım", "New design")}</DropdownMenu.Item>
            <DropdownMenu.Item onSelect={() => setShowSaved(true)}><FolderOpen size={16} />{tx("Kayıtlı tasarımlar", "Saved designs")}</DropdownMenu.Item>
            <DropdownMenu.Item onSelect={() => fileRef.current?.click()}><FolderOpen size={16} />{tx("Proje dosyası aç", "Open project file")}</DropdownMenu.Item>
            <DropdownMenu.Separator />
            <DropdownMenu.Item onSelect={() => { if (saveNamed()) setMessage(tx("Tasarım kaydedildi.", "Design saved.")); else failedSave(); }}><Save size={16} />{tx("Tasarımlarıma kaydet", "Save to my designs")}</DropdownMenu.Item>
            <DropdownMenu.Item onSelect={() => downloadBlob(new Blob([JSON.stringify(project, null, 2)], { type: "application/json" }), `${projectFilename(project)}.crossio.json`)}><Download size={16} />{tx("Düzenlenebilir proje indir", "Download editable project")}</DropdownMenu.Item>
            <DropdownMenu.Separator />
            <DropdownMenu.Item className="editor-menu-danger" disabled={!project.layers.length} onSelect={() => setConfirmation({ title: tx("Tuval temizlensin mi? Mevcut çalışma kayıtlı tasarımlara eklenecek.", "Clear the canvas? Current work will be added to saved designs."), action: () => replaceWith(createProject(project.name, [])) })}><Trash2 size={16} />{tx("Tuvali temizle", "Clear canvas")}</DropdownMenu.Item>
          </DropdownMenu.Content></DropdownMenu.Portal>
        </DropdownMenu.Root>
        <button
          type="button"
          className="editor-primary editor-mobile-export-btn"
          disabled={!ready}
          aria-label={tx("İndir / Kullan", "Download / Use")}
          onClick={() => setShowExport(true)}
        >
          <Download size={18} />
        </button>
      </div>
    </header>
    <div className="editor-toolbar">
      <div className="editor-toolbar-actions">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild><button disabled={!ready}><FileText size={16} />{tx("Dosya", "File")}<ChevronDown size={14} /></button></DropdownMenu.Trigger>
          <DropdownMenu.Portal><DropdownMenu.Content className="editor-file-menu" align="start" sideOffset={8} collisionPadding={12}>
            <DropdownMenu.Item onSelect={() => setConfirmation({ title: tx("Yeni tasarım oluşturulsun mu? Mevcut çalışma saklanacak.", "Create a new design? Current work will be preserved."), action: () => replaceWith(createProject(tx("Yeni tasarım", "New design"), [])) })}><Plus size={16} />{tx("Yeni tasarım", "New design")}</DropdownMenu.Item>
            <DropdownMenu.Item onSelect={() => setShowSaved(true)}><FolderOpen size={16} />{tx("Kayıtlı tasarımlar", "Saved designs")}</DropdownMenu.Item>
            <DropdownMenu.Item onSelect={() => fileRef.current?.click()}><FolderOpen size={16} />{tx("Proje dosyası aç", "Open project file")}</DropdownMenu.Item>
            <DropdownMenu.Separator />
            <DropdownMenu.Item onSelect={() => { if (saveNamed()) setMessage(tx("Tasarım kaydedildi.", "Design saved.")); else failedSave(); }}><Save size={16} />{tx("Tasarımlarıma kaydet", "Save to my designs")}<small>⌘ / Ctrl S</small></DropdownMenu.Item>
            <DropdownMenu.Item onSelect={handleQuickShareLink}><Share2 size={16} />{tx("Paylaşım linki kopyala", "Copy share link")}</DropdownMenu.Item>
            <DropdownMenu.Item onSelect={() => downloadBlob(new Blob([JSON.stringify(project, null, 2)], { type: "application/json" }), `${projectFilename(project)}.crossio.json`)}><Download size={16} />{tx("Düzenlenebilir proje indir", "Download editable project")}</DropdownMenu.Item>
            <DropdownMenu.Item onSelect={() => setShowShortcuts(true)}><Keyboard size={16} />{tx("Klavye kısayolları", "Keyboard shortcuts")}</DropdownMenu.Item>
            <DropdownMenu.Separator />
            <DropdownMenu.Item className="editor-menu-danger" disabled={!project.layers.length} onSelect={() => setConfirmation({ title: tx("Tuval temizlensin mi? Mevcut çalışma kayıtlı tasarımlara eklenecek.", "Clear the canvas? Current work will be added to saved designs."), action: () => replaceWith(createProject(project.name, [])) })}><Trash2 size={16} />{tx("Tuvali temizle", "Clear canvas")}</DropdownMenu.Item>
          </DropdownMenu.Content></DropdownMenu.Portal>
        </DropdownMenu.Root>
        <div className="editor-history-actions">
          {button(tx("Geri al (⌘ / Ctrl Z)", "Undo (⌘ / Ctrl Z)"), <Undo2 size={16} />, undo, !ready || !canUndo)}
          {button(tx("Yinele (⌘ / Ctrl Shift Z)", "Redo (⌘ / Ctrl Shift Z)"), <Redo2 size={16} />, redo, !ready || !canRedo)}
        </div>
        <button className="editor-help-button" onClick={() => setShowShortcuts(true)}><Keyboard size={16} /><span>{tx("Kısayollar", "Shortcuts")}</span></button>
      </div>
      <div className="editor-toolbar-actions">
        <button className="editor-primary" disabled={!ready} onClick={() => setShowExport(true)}><Download size={16} />{tx("İndir / Kullan", "Download / Use")}</button>
      </div>
    </div>
    <input ref={fileRef} type="file" accept=".json,.crossio.json,application/json" hidden onChange={async e => {
      const file = e.target.files?.[0]; e.target.value = "";
      if (!file) return;
      if (!file.name.toLowerCase().endsWith(".json") || file.size > MAX_FILE_BYTES) { setMessage(tx("En fazla 1 MB boyutunda bir JSON proje dosyası seçin.", "Choose a JSON project file up to 1 MB.")); return; }
      try { const next = parseProject(JSON.parse(await file.text())); setConfirmation({ title: tx("Proje açılsın mı? Mevcut çalışma saklanacak.", "Open this project? Current work will be preserved."), action: () => replaceWith({ ...next, id: uid() }) }); }
      catch { setMessage(tx("Geçersiz veya desteklenmeyen proje dosyası. Çalışmanız değiştirilmedi.", "Invalid or unsupported project file. Your work was not changed.")); }
    }} />
    {(message || status === "error") && <div className="editor-notice" role="status"><span>{message || tx("Yerel depolamaya erişilemiyor. Çalışmanızı proje dosyası olarak indirin; kayıtları korumak için tasarım değiştirme kapalı.", "Local storage is unavailable. Download your project file; design replacement is disabled to protect existing work.")}</span>{message && button(tx("Bildirimi kapat", "Dismiss notification"), <X size={16} />, () => setMessage(""))}</div>}
    {showAndroidBanner && (
      <div className="editor-android-banner" role="region" aria-label={tx("Crossio Android uygulaması önerisi", "Crossio Android app suggestion")}>
        <div className="editor-android-banner-copy">
          <Smartphone size={18} aria-hidden="true" />
          <div>
            <strong>{tx("Crossio uygulamasında daha rahat tasarla", "Design easier in the Crossio app")}</strong>
            <span>{tx("Mobil editörde daha hızlı oluştur ve oyunda hemen kullan.", "Build faster on mobile and use live in-game.")}</span>
          </div>
        </div>
        <div className="editor-android-banner-actions">
          <button
            type="button"
            className="editor-primary editor-android-banner-cta"
            onClick={async () => {
              trackEvent("editor_android_banner_click", {
                language: isTr ? "tr" : "en",
                layer_count: project.layers.filter(l => l.visible).length,
              });
              try {
                const targetUrl = project.layers.some(l => l.visible)
                  ? await buildCrossioAppLink(project)
                  : CROSSIO_APP_IMPORT_URL;
                window.location.href = targetUrl;
              } catch {
                window.location.href = CROSSIO_APP_IMPORT_URL;
              }
            }}
          >
            {tx("Uygulamada aç", "Open in app")}
          </button>
          <button
            type="button"
            className="editor-android-banner-close"
            aria-label={tx("Öneriyi kapat", "Dismiss suggestion")}
            onClick={() => {
              setShowAndroidBanner(false);
              try {
                window.sessionStorage.setItem("crossio.editor.androidBannerDismissed", "1");
              } catch {
                // Ignore storage restrictions
              }
            }}
          >
            <X size={16} />
          </button>
        </div>
      </div>
    )}
    <div className="editor-workspace" data-tab={tab} data-library={libraryTab} data-panel-open={panelOpen} data-selection={selectedLayers.length > 0} aria-busy={!ready}>
      {selected && showMobileColorStrip && (
        <div className="editor-mobile-color-strip" role="region" aria-label={tx("Hızlı renk seçici", "Quick color picker")}>
          <label className="editor-mobile-color-picker-dot" aria-label={tx("Özel renk seç", "Pick custom color")}>
            <input
              type="color"
              value={selected.color}
              disabled={selected.locked}
              onChange={e => update({ color: e.target.value, gradient: undefined })}
            />
            <Plus size={14} aria-hidden="true" />
          </label>
          {["#ffffff", "#000000", "#10b981", "#36d9ff", "#f43f5e", "#facc15", "#a855f7", "#fb923c"].map(hex => (
            <button
              key={hex}
              type="button"
              className="editor-mobile-swatch"
              aria-pressed={!selected.gradient && selected.color.toLowerCase() === hex}
              aria-label={hex}
              disabled={selected.locked}
              style={{ background: hex }}
              onClick={() => update({ color: hex, gradient: undefined })}
            />
          ))}
          {CROSSHAIR_GRADIENT_IDS.map(id => (
            <button
              key={id}
              type="button"
              className="editor-mobile-swatch"
              aria-pressed={selected.gradient === id}
              aria-label={id}
              disabled={selected.locked}
              style={{ background: `linear-gradient(135deg, ${CROSSHAIR_GRADIENTS[id].colors.join(", ")})` }}
              onClick={() => update({ gradient: id })}
            />
          ))}
          <button
            type="button"
            className="editor-mobile-swatch-more"
            aria-label={tx("Tüm özellikler", "All properties")}
            onClick={() => { setShowMobileColorStrip(false); openPanel("settings"); }}
          >
            <ArrowUp size={15} />
          </button>
        </div>
      )}
      <nav className="editor-tool-rail" aria-label={tx("Editör araçları", "Editor tools")}>
        <div className="editor-tool-rail-scroll">
          {selected && (
            <button
              type="button"
              className="editor-mobile-only-tab"
              aria-pressed={showMobileColorStrip}
              onClick={() => {
                setPanelOpen(false);
                setShowMobileColorStrip(v => !v);
              }}
            >
              <span
                className="editor-mobile-color-icon"
                style={{
                  background: selected.gradient
                    ? `linear-gradient(135deg, ${CROSSHAIR_GRADIENTS[selected.gradient].colors.join(", ")})`
                    : selected.color,
                }}
              />
              <span>{tx("Renk", "Color")}</span>
            </button>
          )}
          <button className="editor-mobile-properties" aria-pressed={panelOpen && tab === "settings" && mobileSection === "edit"} onClick={() => openMobileSection("edit")}><Settings2 size={21} /><span>{tx("Düzenle", "Edit")}</span></button>
          {selected && (
            <>
              <button type="button" className="editor-mobile-only-tab" aria-pressed={panelOpen && tab === "settings" && mobileSection === "position"} onClick={() => openMobileSection("position")}><Move size={20} /><span>{tx("Konum", "Position")}</span></button>
              <button type="button" className="editor-mobile-only-tab" aria-pressed={panelOpen && tab === "settings" && mobileSection === "effects"} onClick={() => openMobileSection("effects")}><Sparkles size={20} /><span>{tx("Efektler", "Effects")}</span></button>
            </>
          )}
          <button aria-pressed={panelOpen && tab === "elements"} onClick={() => openPanel("elements")}><Shapes size={21} /><span>{tx("Şekiller", "Shapes")}</span></button>
          <button aria-pressed={panelOpen && tab === "layers"} onClick={() => openPanel("layers")}><Layers size={21} /><span>{tx("Katmanlar", "Layers")}</span></button>
          <button onClick={() => setShowSaved(true)} disabled={!ready}><FolderOpen size={21} /><span>{tx("Tasarımlar", "Designs")}</span></button>
          <button className="editor-panel-toggle" aria-label={panelOpen ? tx("Paneli gizle", "Hide panel") : tx("Paneli göster", "Show panel")} aria-expanded={panelOpen} onClick={() => setPanelOpen(value => !value)}><PanelLeftClose size={21} /></button>
        </div>
        {(selectedLayers.length > 0 || panelOpen || showMobileColorStrip) && (
          <button
            type="button"
            className="editor-mobile-done-fab"
            aria-label={tx("Tamam", "Done")}
            onClick={() => {
              if (panelOpen || showMobileColorStrip) {
                setPanelOpen(false);
                setShowMobileColorStrip(false);
              } else {
                setSelectedIds([]);
              }
            }}
          >
            <Check size={20} />
          </button>
        )}
      </nav>
      <aside className="editor-left">
        <section className="editor-elements"><label className="editor-element-search"><Search size={15} /><input type="search" value={elementQuery} onChange={e => setElementQuery(e.target.value)} placeholder={tx("Şekil ara…", "Search shapes…")} aria-label={tx("Şekil ara", "Search shapes")} /></label><div className="editor-section-heading"><h2>{tx("Eleman ekle", "Add element")}</h2><Plus size={16} /></div><div className="editor-element-grid">{visibleElements.map(element => <button disabled={!ready} key={element.type} onClick={() => add(createElements(element.type, tx(element.tr, element.en)))}>{element.icon}<span>{tx(element.tr, element.en)}</span></button>)}</div>{visibleElements.length === 0 && <p className="editor-empty" role="status">{tx("Şekil bulunamadı. Başka bir ad deneyin.", "No shapes found. Try another name.")}</p>}<p className="editor-hint">{tx("Şekilleri birleştir, kendi nişangâhını oluştur.", "Combine shapes. Make your own reticle.")}</p></section>
        <section className="editor-layers"><button className="editor-wide-button" aria-pressed={multiSelect} onClick={() => setMultiSelect(value => !value)}>{multiSelect ? tx("Çoklu seçim açık", "Multi-select on") : tx("Birden fazla seç", "Select multiple")}</button><p className="editor-hint">{tx("Üstteki katman önde görünür. Shift ile çoklu seçim yapabilirsiniz.", "Top layers appear in front. Hold Shift to select multiple.")}</p><div className="editor-section-heading"><h2>{tx("Katmanlar", "Layers")}</h2><span>{project.layers.length} / 100</span></div>
          {!project.layers.length && <p className="editor-empty">{tx("İlk elemanını ekleyerek başla.", "Add your first element to get started.")}</p>}
          {[...project.layers].reverse().map(layer => {
            const bounds = layerBounds({ ...layer, outlineWidth: 0 });
            const span = Math.max(bounds.width, bounds.height, 22) * 1.35;
            const isSelected = selectedIds.includes(layer.id);
            return (
              <div key={layer.id} className={`editor-layer ${isSelected ? "is-selected" : ""}`}>
                <button type="button" className="editor-layer-name" onClick={(e) => {
                  const isShift = multiSelect || e.shiftKey || e.metaKey || e.ctrlKey;
                  if (isShift) {
                    setSelectedIds(ids => ids.includes(layer.id) ? ids.filter(i => i !== layer.id) : [...ids, layer.id]);
                  } else {
                    if (layer.groupId) {
                      setSelectedIds(project.layers.filter(l => l.groupId === layer.groupId).map(l => l.id));
                    } else {
                      setSelectedIds([layer.id]);
                    }
                  }
                  if (!isShift) setTab("settings");
                }} aria-pressed={isSelected}>
                  <div className="editor-layer-swatch">
                    <svg viewBox={`${-span / 2} ${-span / 2} ${span} ${span}`} width="20" height="20">
                      <g dangerouslySetInnerHTML={{ __html: layerSvg({ ...layer, opacity: 1, outlineWidth: 0, hasNeon: false, hasShadow: false }, "thumbnail") }} />
                    </svg>
                  </div>
                  <span>{layer.name}</span>
                  {layer.groupId && <span style={{ fontSize: '10px', opacity: 0.5, marginLeft: '4px', fontVariantCaps: 'all-small-caps' }}>G</span>}
                </button>
                <button type="button" className="editor-layer-action-btn" title={tx("Görünürlüğü değiştir", "Toggle visibility") + `: ${layer.name}`} aria-label={tx("Görünürlüğü değiştir", "Toggle visibility") + `: ${layer.name}`} onClick={() => setProject(p => ({ ...p, layers: p.layers.map(l => l.id === layer.id ? { ...l, visible: !l.visible } : l) }))}>
                  {layer.visible ? <Eye size={15} /> : <EyeOff size={15} />}
                </button>
                <button type="button" className="editor-layer-action-btn" title={tx("Kilidi değiştir", "Toggle lock") + `: ${layer.name}`} aria-label={tx("Kilidi değiştir", "Toggle lock") + `: ${layer.name}`} onClick={() => setProject(p => ({ ...p, layers: p.layers.map(l => l.id === layer.id ? { ...l, locked: !l.locked } : l) }))}>
                  {layer.locked ? <LockKeyhole size={15} /> : <UnlockKeyhole size={15} />}
                </button>
              </div>
            );
          })}
          <div className="editor-layer-tools">
            {button(tx("Öne taşı", "Bring forward"), <ArrowUp size={16} />, () => selected && setProject(p => reorderLayer(p, selected.id, 1)), !selected || selected.locked || project.layers.at(-1)?.id === selected.id)}
            {button(tx("Arkaya taşı", "Send backward"), <ArrowDown size={16} />, () => selected && setProject(p => reorderLayer(p, selected.id, -1)), !selected || selected.locked || project.layers[0]?.id === selected.id)}
            {button(tx("Çoğalt", "Duplicate"), <Copy size={16} />, () => duplicateSelected(), editableLayers.length === 0 || project.layers.length >= MAX_LAYERS)}
            {button(tx("Katmanı sil", "Delete layer"), <Trash2 size={16} />, () => setConfirmation({ title: tx(`Seçili katmanlar silinsin mi?`, `Delete selected layers?`), action: deleteSelected }), editableLayers.length === 0)}
          </div>
        </section>
      </aside>
      <section className="editor-stage" aria-label={tx("Çalışma alanı", "Workspace")}>
        <div className="editor-context-toolbar" aria-label={tx("Seçim araçları", "Selection tools")}>
          {selectedLayers.length ? <>
            <span className="editor-selection-label">{selected ? selected.name : tx(`${selectedLayers.length} katman seçili`, `${selectedLayers.length} layers selected`)}</span>
            {selected && <label className="editor-quick-color"><span>{tx("Renk", "Color")}</span><input type="color" aria-label={tx("Seçili şeklin rengi", "Selected shape color")} value={selected.color} disabled={selected.locked} onChange={e => update({ color: e.target.value })} /></label>}
            {button(tx("Çoğalt", "Duplicate"), <Copy size={16} />, () => duplicateSelected(), !editableLayers.length || project.layers.length >= MAX_LAYERS)}
            {button(allLocked ? tx("Kilidi aç", "Unlock") : tx("Kilitle", "Lock"), allLocked ? <LockKeyhole size={16} /> : <UnlockKeyhole size={16} />, toggleLockSelected)}
            {button(tx("Sil", "Delete"), <Trash2 size={16} />, deleteSelected, !editableLayers.length)}
            {button(tx("Seçimi kaldır", "Deselect"), <X size={16} />, () => setSelectedIds([]))}
          </> : <span className="editor-context-hint">{tx("Bir şekil ekle veya düzenlemek için tuvalden seç.", "Add a shape or select one on the canvas to edit.")}</span>}
        </div>
        <div className="editor-stage-toolbar">
          <span><Crosshair size={15} />{tx("Önizleme", "Preview")}</span>
          <div className="editor-background-actions">
            <select aria-label={tx("Arka plan", "Background")} value={scene} onChange={(event) => setScene(event.target.value)}>
              {previewImages.length > 0 && (
                <optgroup label={tx("Yüklenen oyun görüntüleri", "Uploaded screenshots")}>
                  {previewImages.map(({ name, url }) => <option key={url} value={url}>{name}</option>)}
                </optgroup>
              )}
              <optgroup label={tx("Kontrast sahneleri", "Contrast scenes")}>
                <option value="desert">{tx("Çöl tonları", "Desert tones")}</option>
                <option value="forest">{tx("Orman tonları", "Forest tones")}</option>
                <option value="corridor">{tx("Karanlık koridor tonları", "Dark corridor tones")}</option>
                <option value="snow">{tx("Kar tonları", "Snow tones")}</option>
              </optgroup>
              <optgroup label={tx("Düz sahneler", "Basic scenes")}>
                <option value="dark">{tx("Koyu", "Dark")}</option>
                <option value="light">{tx("Açık", "Light")}</option>
                <option value="transparent">{tx("Şeffaflık", "Transparency")}</option>
                <option value="warm">{tx("Sıcak sahne", "Warm scene")}</option>
                <option value="blue">{tx("Mavi sahne", "Blue scene")}</option>
                <option value="radial">{tx("Odak sahnesi", "Focus scene")}</option>
              </optgroup>
            </select>
            <button type="button" onClick={() => previewInput.current?.click()}>
              {tx("Oyun görüntüsü ekle", "Add game screenshot")}
            </button>
            <input ref={previewInput} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden onChange={(event) => {
              const files = Array.from(event.currentTarget.files ?? []);
              event.currentTarget.value = "";
              if (!files.length) return;
              const remaining = 4 - previewImagesRef.current.length;
              const accepted = files.filter((file) => ["image/png", "image/jpeg", "image/webp"].includes(file.type) && file.size <= 10 * 1024 * 1024);
              if (accepted.length > remaining || accepted.length !== files.length) {
                setMessage(tx("En fazla 4 PNG, JPG veya WebP görüntüsü ekleyebilirsiniz. Dosya başına sınır 10 MB.", "Add up to 4 PNG, JPG, or WebP images, each no larger than 10 MB."));
              }
              const added = accepted.slice(0, remaining).map((file) => ({ name: file.name, url: URL.createObjectURL(file) }));
              if (!added.length) return;
              previewImagesRef.current = [...previewImagesRef.current, ...added];
              setPreviewImages(previewImagesRef.current);
              setScene(added[0].url);
            }} />
            {previewImage && <button type="button" aria-label={tx("Görüntüyü kaldır", "Remove screenshot")} onClick={() => {
              URL.revokeObjectURL(previewImage.url);
              previewImagesRef.current = previewImagesRef.current.filter(({ url }) => url !== previewImage.url);
              setPreviewImages(previewImagesRef.current);
              setScene(previewImagesRef.current[0]?.url ?? "dark");
            }}><X size={15} aria-hidden="true" /></button>}
          </div>
        </div>
        
        <div ref={stageContainerRef} style={{ flex: 1, minHeight: 0, position: 'relative', display: 'flex', overflow: 'hidden' }}>
          <EditorCanvas
            project={project}
            selectedIds={selectedIds}
            onSelect={selectLayers}
            multiSelect={multiSelect}
            onFitChange={value => { setFitZoom(value); fitZoomRef.current = value; }}
            onMove={handleMoveLayers}
            onDuplicate={duplicateSelected}
            onDelete={deleteSelected}
            onToggleLock={toggleLockSelected}
            onGroup={handleGroup}
            onUngroup={handleUngroup}
            onReorder={dir => selected && !selected.locked && setProject(p => reorderLayer(p, selected.id, dir))}
            onMoveTo={target => selected && !selected.locked && setProject(p => moveLayerTo(p, selected.id, target))}
            onCenterAlign={() => selected && !selected.locked && update({ x: 0, y: 0 })}
            zoom={zoom}
            snap={snap}
            scene={previewImage ? "dark" : scene}
            screenshotUrl={previewImage?.url}
            label={tx("Crosshair tuvali. Taşımak için sürükleyin veya ok tuşlarını kullanın.", "Crosshair canvas. Drag or use arrow keys to move.")}
            isTr={isTr}
          />
          
          {ready && !project.layers.length && <div className="editor-canvas-start"><Crosshair size={28} /><h2>{tx("İlk nişangâhını oluştur", "Create your first crosshair")}</h2><p>{tx("Bir şekille başla, rengini ve boyutunu ayarla.", "Start with a shape, then adjust its color and size.")}</p><button className="crosshair-editor-btn editor-primary" onClick={() => add(createElements("cross", tx("Nişangâh", "Crosshair")))}><Plus size={16} />{tx("Nişangâh ekle", "Add crosshair")}</button></div>}
          <div className="editor-stage-floating-controls">
            <label className="editor-floating-snap" title={tx("1 px yapışma", "1 px snap")}>
              <input type="checkbox" checked={snap} onChange={e => setSnap(e.target.checked)} />
              <span>{tx("Yapışma", "Snap")}</span>
            </label>
            <span className="editor-floating-divider" />
            <button type="button" className="editor-floating-btn" title={tx("Küçült", "Zoom out")} disabled={actualZoom <= 0.25} aria-label={tx("Küçült", "Zoom out")} onClick={() => changeZoom(-0.25)}>
              <Minus size={14} />
            </button>
            <button type="button" className="editor-floating-zoom" title={tx("Sığdır veya sıfırla", "Fit or reset")} onClick={() => setZoom(z => z === "fit" ? 1 : "fit")}>
              {zoom === "fit" ? `${tx("Sığdır", "Fit")} · ${Math.round(fitZoom * 100)}%` : `${Math.round(zoom * 100)}%`}
            </button>
            <button type="button" className="editor-floating-btn" title={tx("Büyüt", "Zoom in")} disabled={actualZoom >= 4} aria-label={tx("Büyüt", "Zoom in")} onClick={() => changeZoom(0.25)}>
              <Plus size={14} />
            </button>
            <span className="editor-floating-divider" />
            <span style={{ fontSize: '11px', opacity: 0.7, padding: '0 4px', fontVariantNumeric: 'tabular-nums' }}>256×256</span>
          </div>
        </div>
      </section>
      <aside className="editor-properties" data-mobile-section={mobileSection}>
        <div className="editor-section-heading">
          <h2>{tx("Özellikler", "Properties")}</h2>
          <div style={{ display: 'flex', gap: '8px' }}>
            {selected && <button className="crosshair-editor-btn" onClick={() => setSelectedId(null)} title={tx("Seçimi Kaldır", "Deselect")} style={{ minHeight: 'auto', padding: '4px 8px' }}><X size={14} /> {tx("Kaldır", "Clear")}</button>}
            <Settings2 size={16} />
          </div>
        </div>
        {selectedLayers.length > 1 ? <div className="editor-multi-selection">
          <Layers size={28} /><h3>{tx(`${selectedLayers.length} katman seçili`, `${selectedLayers.length} layers selected`)}</h3>
          <p className="editor-hint">{tx("Birlikte taşıyabilir, çoğaltabilir veya gruplayabilirsiniz. Ayrıntıları değiştirmek için tek katman seçin.", "Move, duplicate, or group them together. Select one layer to edit its details.")}</p>
          <button className="editor-wide-button" disabled={editableLayers.length !== selectedLayers.length} onClick={handleGroup}>{tx("Seçilenleri grupla", "Group selection")}</button>
          {selectedLayers.some(layer => layer.groupId) && <button className="editor-wide-button" disabled={editableLayers.length !== selectedLayers.length} onClick={handleUngroup}>{tx("Grubu çöz", "Ungroup")}</button>}
          <button className="editor-wide-button" onClick={toggleLockSelected}>{allLocked ? tx("Kilitleri aç", "Unlock selection") : tx("Kilitle", "Lock selection")}</button>
          <button className="editor-wide-button" onClick={() => { setMultiSelect(true); openPanel("layers"); }}>{tx("Katmanlardan seçim yap", "Choose from layers")}</button>
        </div> : !selected ? <div className="editor-empty"><Crosshair size={32} /><p>{tx("Düzenlemek için tuvalden veya listeden bir katman seç.", "Select a layer on the canvas or in the list to edit it.")}</p></div> : <>
          {selected.locked && <p className="editor-hint">{tx("Bu katman kilitli. Düzenlemek için katman listesinden kilidi aç.", "This layer is locked. Unlock it in the layer list to edit.")}</p>}
          <fieldset disabled={selected.locked}>
            <label className="editor-text-field editor-desktop-only-field">{tx("Katman adı", "Layer name")}<input value={selected.name} maxLength={80} onChange={e => update({ name: e.target.value })} onBlur={() => { if (!selected.name.trim()) update({ name: tx("Katman", "Layer") }); }} /></label>
            <details className="editor-inspector-section" data-section="appearance" open><summary>{tx("Görünüm", "Appearance")}<ChevronDown size={15} /></summary><div>

            <div className="editor-desktop-only-color">
              <ColorField label={tx("Renk", "Color")} value={selected.color} onChange={color => update({ color, gradient: undefined })} />
              <fieldset className="editor-gradient-picker">
                <legend>{tx("Renk geçişi", "Gradient")}</legend>
                <div className="editor-gradient-swatches">
                  <button type="button" aria-label={selected.color} aria-pressed={!selected.gradient}
                    onClick={() => update({ gradient: undefined })}>
                    <span style={{ background: selected.color }} aria-hidden="true" />
                    {!selected.gradient && <Check size={13} aria-hidden="true" />}
                  </button>
                  {CROSSHAIR_GRADIENT_IDS.map((id) => {
                    const { colors, direction } = CROSSHAIR_GRADIENTS[id];
                    const angle = { horizontal: "90deg", vertical: "180deg", diagonal: "135deg", reverseDiagonal: "225deg" }[direction];
                    return (
                      <button key={id} type="button" aria-label={colors.join(" → ")} aria-pressed={selected.gradient === id}
                        onClick={() => update({ gradient: id })}>
                        <span style={{ background: `linear-gradient(${angle}, ${colors.join(", ")})` }} aria-hidden="true" />
                        {selected.gradient === id && <Check size={13} aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>
            <NumberField label={tx("Opaklık", "Opacity")} value={Math.round(selected.opacity * 100)} min={0} max={100} unit="%" onChange={v => update({ opacity: v / 100 })} />
            <ColorField label={tx("Kenarlık", "Outline")} value={selected.outlineColor} onChange={outlineColor => update({ outlineColor })} />
            {numeric("outlineWidth", tx("Kenarlık kalınlığı", "Outline width"), selected.outlineWidth, 0, 16, 0.5)}
            </div></details>
            <details className="editor-inspector-section" data-section="shape" open><summary>{tx("Boyut ve şekil", "Size & shape")}<ChevronDown size={15} /></summary><div>

            {selected.type === "line" && <>{numeric("length", tx("Uzunluk", "Length"), selected.length, 1, 256)}<label className="editor-select-field">{tx("Çizgi ucu", "Line cap")}<select value={selected.cap} onChange={e => update({ cap: e.target.value as "butt" | "round" })}><option value="butt">{tx("Düz", "Butt")}</option><option value="round">{tx("Yuvarlak", "Round")}</option></select></label></>}
            {(selected.type === "cross" || selected.type === "t") && <>
              {numeric("length", tx("Uzunluk", "Length"), selected.length, 1, 128, 1)}
              {numeric("gap", tx("Merkez Boşluğu", "Center Gap"), selected.gap, 0, 64, 1)}
              <label className="editor-select-field">{tx("Çizgi ucu", "Line cap")}<select value={selected.cap} onChange={e => update({ cap: e.target.value as "butt" | "round" })}><option value="butt">{tx("Düz", "Butt")}</option><option value="round">{tx("Yuvarlak", "Round")}</option></select></label>
            </>}
            {"size" in selected && numeric("size", tx("Boyut", "Size"), selected.size, 2, 128, 1)}
            {(selected.type === "dot" || selected.type === "ring") && numeric("radius", tx("Yarıçap", "Radius"), selected.radius, 0.5, 128, 0.5)}
            {selected.type === "rectangle" && <>{numeric("width", tx("Genişlik", "Width"), selected.width, 1, 256)}{numeric("height", tx("Yükseklik", "Height"), selected.height, 1, 256)}</>}
            {(selected.type === "triangle" || selected.type === "star") && numeric("radius", tx("Yarıçap", "Radius"), selected.radius, 1, 128, 1)}
            {selected.type === "star" && <>{numeric("innerRadius", tx("İç Yarıçap", "Inner Radius"), selected.innerRadius, 1, 128, 1)}{numeric("points", tx("Köşe Sayısı", "Points"), selected.points, 3, 12, 1, "")}</>}
            {isAndroidCrosshairShape(selected.type) && "gap" in ANDROID_CROSSHAIR_SHAPES[selected.type] &&
              numeric("gap", selected.type === "arc" ? tx("Yay açıklığı", "Arc sweep") : tx("Şekil boşluğu", "Shape gap"), selected.gap, selected.type === "segmentedRing" ? 4 : 0, selected.type === "segmentedRing" ? 65 : 100, 1,
                ["arc", "target", "segmentedRing"].includes(selected.type) ? "%" : "px")}
            {selected.type === "brackets" && <>{numeric("width", tx("Genişlik", "Width"), selected.width, 1, 256, 1)}{numeric("height", tx("Yükseklik", "Height"), selected.height, 1, 256, 1)}{numeric("cornerLength", tx("Köşe Uzunluğu", "Corner Length"), selected.cornerLength, 1, 128, 1)}</>}
            {"thickness" in selected && numeric("thickness", tx("Kalınlık", "Thickness"), selected.thickness, 0.5, 64, 0.5)}

            </div></details>
            <details className="editor-inspector-section" data-section="position" open={mobileSection === "position" || undefined}><summary>{tx("Konum ve sıralama", "Position & order")}<ChevronDown size={15} /></summary><div>

            {numeric("x", "X", selected.x, -128, 128)}{numeric("y", "Y", selected.y, -128, 128)}{numeric("rotation", tx("Dönüş", "Rotation"), selected.rotation, -360, 360, 1, "°")}
            
            {/* Canva-style Positioning & Alignment */}
            <div className="canva-pos-section">
              <div className="canva-pos-heading">{tx("Sayfaya Hizala", "Align to Canvas")}</div>
              {(() => {
                const b = layerBounds({ ...selected, outlineWidth: 0 });
                const hw = Math.round(b.width / 2);
                const hh = Math.round(b.height / 2);
                return (
                  <div className="canva-pos-grid-2">
                    <button type="button" className="canva-pos-btn" title={tx("Sayfanın üstüne hizala", "Align to top")} onClick={() => update({ y: -128 + hh })}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16M7 8v8a2 2 0 0 0 4 0V8M13 8v5a2 2 0 0 0 4 0V8"/></svg>
                      <span>{tx("Üst", "Top")}</span>
                    </button>
                    <button type="button" className="canva-pos-btn" title={tx("Sayfanın soluna hizala", "Align to left")} onClick={() => update({ x: -128 + hw })}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4v16M8 7h8a2 2 0 0 1 0 4H8M8 13h5a2 2 0 0 1 0 4H8"/></svg>
                      <span>{tx("Sol", "Left")}</span>
                    </button>
                    <button type="button" className="canva-pos-btn" title={tx("Dikey ortaya hizala", "Align middle vertically")} onClick={() => update({ y: 0 })}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h18M9 6v12a2 2 0 0 0 4 0V6a2 2 0 0 0-4 0z"/></svg>
                      <span>{tx("Orta (Dikey)", "Middle")}</span>
                    </button>
                    <button type="button" className="canva-pos-btn" title={tx("Yatay ortaya hizala", "Align center horizontally")} onClick={() => update({ x: 0 })}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M6 9h12a2 2 0 0 1 0 4H6a2 2 0 0 1 0-4z"/></svg>
                      <span>{tx("Orta (Yatay)", "Center")}</span>
                    </button>
                    <button type="button" className="canva-pos-btn" title={tx("Sayfanın altına hizala", "Align to bottom")} onClick={() => update({ y: 128 - hh })}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16M7 16V8a2 2 0 0 1 4 0v8M13 16v-5a2 2 0 0 1 4 0v5"/></svg>
                      <span>{tx("Alt", "Bottom")}</span>
                    </button>
                    <button type="button" className="canva-pos-btn" title={tx("Sayfanın sağına hizala", "Align to right")} onClick={() => update({ x: 128 - hw })}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 4v16M16 7H8a2 2 0 0 0 0 4h8M16 13h-5a2 2 0 0 0 0 4h5"/></svg>
                      <span>{tx("Sağ", "Right")}</span>
                    </button>
                  </div>
                );
              })()}

              <div className="canva-pos-heading" style={{ marginTop: '16px' }}>{tx("Katman Sırası", "Arrange Layers")}</div>
              <div className="canva-pos-grid-2">
                <button type="button" className="canva-pos-btn" title={tx("Bir öne taşı", "Bring forward")} disabled={project.layers.at(-1)?.id === selected.id} onClick={() => setProject(p => reorderLayer(p, selected.id, 1))}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 6 5 5M12 6 7 11M12 6v12M4 20h16"/></svg>
                  <span>{tx("Bir öne", "Forward")}</span>
                </button>
                <button type="button" className="canva-pos-btn" title={tx("Bir arkaya taşı", "Send backward")} disabled={project.layers[0]?.id === selected.id} onClick={() => setProject(p => reorderLayer(p, selected.id, -1))}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 18 5-5M12 18 7 13M12 18V6M4 4h16"/></svg>
                  <span>{tx("Bir arkaya", "Backward")}</span>
                </button>
                <button type="button" className="canva-pos-btn" title={tx("En öne getir", "Bring to front")} disabled={project.layers.at(-1)?.id === selected.id} onClick={() => setProject(p => moveLayerTo(p, selected.id, "front"))}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 5 5M12 3 7 8M12 3v9M4 16h16M4 20h16"/></svg>
                  <span>{tx("En öne", "To front")}</span>
                </button>
                <button type="button" className="canva-pos-btn" title={tx("En arkaya gönder", "Send to back")} disabled={project.layers[0]?.id === selected.id} onClick={() => setProject(p => moveLayerTo(p, selected.id, "back"))}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 21 5-5M12 21 7 16M12 21v-9M4 8h16M4 4h16"/></svg>
                  <span>{tx("En arkaya", "To back")}</span>
                </button>
              </div>
            </div>
            </div></details>
            <details className="editor-inspector-section" data-section="effects" open={mobileSection === "effects" || undefined}><summary>{tx("Efektler (Android Premium)", "Effects (Android Premium)")}<ChevronDown size={15} /></summary><div>

            <label className="editor-select-field" style={{ justifyContent: 'flex-start', cursor: 'pointer' }}>
              <input type="checkbox" checked={selected.hasNeon} onChange={e => update({ hasNeon: e.target.checked })} />
              <span style={{flex: 1, marginLeft: 8}}>{tx("Neon Parlaması", "Neon Glow")}</span>
            </label>
            {selected.hasNeon && <div style={{ padding: '8px 12px', background: 'var(--editor-bg)', borderRadius: '8px', border: '1px solid var(--editor-line)' }}>
              <ColorField label={tx("Neon Rengi", "Neon Color")} value={selected.neonColor} onChange={c => update({ neonColor: c })} />
              {numeric("neonBlur", tx("Neon Yayılımı", "Neon Blur"), selected.neonBlur, 0, 64, 1)}
            </div>}
            
            <label className="editor-select-field" style={{ justifyContent: 'flex-start', cursor: 'pointer', marginTop: 12 }}>
              <input type="checkbox" checked={selected.hasShadow} onChange={e => update({ hasShadow: e.target.checked })} />
              <span style={{flex: 1, marginLeft: 8}}>{tx("Gölge (Shadow)", "Shadow")}</span>
            </label>
            {selected.hasShadow && <div style={{ padding: '8px 12px', background: 'var(--editor-bg)', borderRadius: '8px', border: '1px solid var(--editor-line)' }}>
              <ColorField label={tx("Gölge Rengi", "Shadow Color")} value={selected.shadowColor} onChange={c => update({ shadowColor: c })} />
              {numeric("shadowBlur", tx("Gölge Yayılımı", "Shadow Blur"), selected.shadowBlur, 0, 64, 1)}
            </div>}

            </div></details>
            {selected.type === "line" && <><h3>{tx("Simetrik kopyalar", "Symmetric copies")}</h3><div className="editor-symmetry"><button onClick={() => add(symmetryCopies(selected, 2))}>{tx("2 yön", "2 directions")}</button><button onClick={() => add(symmetryCopies(selected, 4))}>{tx("4 yön", "4 directions")}</button></div><p className="editor-hint">{tx("Tuval merkezi etrafında bağımsız çizgiler oluşturur.", "Creates independent lines around the canvas center.")}</p></>}
          </fieldset>
        </>}
      </aside>
    </div>
    {showExport && <EditorDialog title={tx("Tasarımını kullan", "Use your design")} close={() => { if (!exporting) setShowExport(false); }}>
      <ExportCrosshairContent
        project={project}
        size={size}
        setSize={setSize}
        exporting={exporting}
        setExporting={setExporting}
        isTr={isTr}
        tx={tx}
        onClose={() => setShowExport(false)}
        onMessage={setMessage}
      />
    </EditorDialog>}
    {showShortcuts && <EditorDialog title={tx("Daha hızlı düzenle", "Edit faster")} close={() => setShowShortcuts(false)}>
      <dl className="editor-shortcut-list">{[
        ["⌘ / Ctrl Z", tx("Geri al", "Undo")], ["⌘ / Ctrl Shift Z", tx("Yinele", "Redo")],
        ["⌘ / Ctrl D", tx("Seçimi çoğalt", "Duplicate selection")], ["⌘ / Ctrl S", tx("Tasarımlarıma kaydet", "Save to my designs")],
        ["⌘ / Ctrl G", tx("Grupla", "Group")], ["⌘ / Ctrl Shift G", tx("Grubu çöz", "Ungroup")],
        ["⌘ / Ctrl A", tx("Tümünü seç", "Select all")], ["Shift + click", tx("Çoklu seçim", "Select multiple")],
        ["↑ ↓ ← →", tx("Tuvalde 1 px taşı", "Move 1 px on canvas")], ["Shift + ↑ ↓ ← →", tx("Tuvalde 10 px taşı", "Move 10 px on canvas")],
        ["Delete / Backspace", tx("Kilitsiz seçimi sil", "Delete unlocked selection")], ["Esc", tx("Seçimi kaldır", "Clear selection")],
      ].map(([key, label]) => <div key={key}><dt>{label}</dt><dd><kbd>{key}</kbd></dd></div>)}</dl>
    </EditorDialog>}
    {incoming && <EditorDialog title={incoming.source === "shared" ? tx("Paylaşılan tasarımla devam et", "Continue with shared design") : tx("Demodaki tasarımla devam et", "Continue with demo design")} close={() => setIncoming(null)}><p>{incoming.source === "shared" ? tx("Mevcut çalışman kayıtlı tasarımlara eklenecek, ardından paylaşılan nişangâh açılacak.", "Your current work will be saved before the shared crosshair is opened.") : tx("Mevcut çalışman kayıtlı tasarımlara eklenecek, ardından demo tasarımı açılacak.", "Your current work will be saved before the demo design is opened.")}</p><div className="editor-dialog-actions"><button onClick={() => setIncoming(null)}>{tx("Mevcut çalışmada kal", "Keep current work")}</button><button className="editor-primary" onClick={() => { if (replaceWith(incoming.project)) setIncoming(null); }}>{incoming.source === "shared" ? tx("Tasarımı aç", "Open design") : tx("Demoyu aç", "Open demo")}</button></div></EditorDialog>}
    {showSaved && <EditorDialog title={tx("Kayıtlı tasarımlar", "Saved designs")} close={() => setShowSaved(false)}><p className="editor-hint">{tx("Yalnızca bu tarayıcıda saklanır. Kalıcı bir kopya için proje dosyasını indirin.", "Stored only in this browser. Download a project file for a portable copy.")}</p>{!saved.length && <p className="editor-empty">{tx("Henüz kayıtlı tasarım yok.", "No saved designs yet.")}</p>}{[...saved].reverse().map(item => <div className="editor-saved-row" key={item.id}><span>{item.name}<small>{item.layers.length} {tx("katman", "layers")}</small></span><button onClick={() => { if (replaceWith({ ...item, id: uid() })) setShowSaved(false); }}>{tx("Aç", "Open")}</button>{button(tx("Kaydı sil", "Delete saved design"), <Trash2 size={16} />, () => setConfirmation({ title: tx(`“${item.name}” kaydı silinsin mi?`, `Delete saved design “${item.name}”?`), action: () => { if (!deleteSaved(item.id)) failedSave(); } }))}</div>)}</EditorDialog>}
    {confirmation && <EditorDialog title={tx("İşlemi onayla", "Confirm action")} close={() => setConfirmation(null)}><p>{confirmation.title}</p><div className="editor-dialog-actions"><button onClick={() => setConfirmation(null)}>{tx("Vazgeç", "Cancel")}</button><button className="editor-primary" onClick={() => { confirmation.action(); setConfirmation(null); }}>{tx("Onayla", "Confirm")}</button></div></EditorDialog>}
    </div>
  </>;
}
