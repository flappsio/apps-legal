import { CROSSHAIR_GRADIENT_IDS, CROSSHAIR_GRADIENTS } from "@/lib/crosshairGradients";
import { ANDROID_CROSSHAIR_SHAPES, androidCrosshairPath, isAndroidCrosshairShape } from "@/lib/androidCrosshairShapes";
import { useEffect, useRef, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowDown, ArrowLeft, ArrowUp, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Circle, FileText, Keyboard, Layers, Magnet, MoreHorizontal, PanelLeftClose, Redo2, Search, Share2, Shapes, Smartphone, Sparkles, Undo2, Copy, Crosshair, Download, Eye, EyeOff, FolderOpen, LockKeyhole, Minus, Plus, Save, Settings2, Square, Trash2, UnlockKeyhole, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { trackEvent } from "@/lib/analytics";
import { buildCrossioAppLink, buildCrossioWebShareLink, CROSSIO_APP_IMPORT_URL, parseCrossioShareLink } from "@/lib/crosshairAppLink";
import { QuickCrosshairPanel } from "@/components/crossio/editor/QuickCrosshairPanel";
import { EditorCanvas } from "@/components/crossio/editor/EditorCanvas";
import { ExportCrosshairContent } from "@/components/crossio/editor/ExportCrosshairContent";
import { ColorField, EditorSelect, EffectControl, NumberField, SolidColorSwatches } from "@/components/crossio/editor/EditorFields";
import { useEditorProject } from "@/components/crossio/editor/useEditorProject";
import { bracketCornerLength, clamp, createElements, createProject, CrosshairLayer, CrosshairProject, downloadBlob, ElementType, exportProjectPng, getEdgeStyle, groupLayers, layerBounds, layerSvg, MAX_FILE_BYTES, MAX_LAYERS, moveLayerTo, parseProject, projectFilename, projectSvg, reorderLayer, type StrokeCap, supportsEdgeStyle, symmetryCopies, uid, ungroupLayers, updateLayer } from "@/lib/crosshairEditor";
import "@/components/crossio/editor/editor.css";

const INSPECTOR_TABS = [
  { id: "color", tr: "Renk", en: "Color" },
  { id: "edit", tr: "Düzenle", en: "Edit" },
  { id: "position", tr: "Konum", en: "Position" },
  { id: "effects", tr: "Efektler", en: "Effects" },
] as const;

interface FileAction {
  id: string;
  label: string;
  run: () => void;
  icon?: React.ReactNode;
  shortcut?: string;
  disabled?: boolean;
  danger?: boolean;
}

const SCENES = [
  { id: "desert", tr: "Taş avlu", en: "Sandstone courtyard" },
  { id: "corridor", tr: "Karanlık koridor", en: "Dark corridor" },
  { id: "alley", tr: "Şehir sokağı", en: "Urban alley" },
  { id: "forest", tr: "Yeşil tepeler", en: "Grassy hills" },
  { id: "snow", tr: "Karlı üs", en: "Snowy outpost" },
  { id: "hangar", tr: "Araştırma hangarı", en: "Research hangar" },
  { id: "dark", tr: "Koyu", en: "Dark" },
  { id: "light", tr: "Açık", en: "Light" },
  { id: "transparent", tr: "Şeffaf", en: "Transparent" },
];

function EditorDialog({ title, close, children, sheet = false }: { title: string; close: () => void; children: React.ReactNode; sheet?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return <dialog ref={ref} className={sheet ? "editor-dialog editor-file-sheet" : "editor-dialog"} aria-label={title}
    onCancel={e => { e.preventDefault(); close(); }}
    onClick={event => {
      if (!sheet || event.target !== event.currentTarget) return;
      const box = event.currentTarget.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) close();
    }}>
    <div className="editor-dialog-heading"><h2>{title}</h2><button type="button" onClick={close} aria-label="Kapat / Close"><X size={18} /></button></div>{children}
  </dialog>;
}

export default function CrosshairEditorPage() {
  const { isTr, toggleLanguage } = useLanguage();
  const { toggleTheme } = useTheme();
  const tx = (tr: string, en: string) => isTr ? tr : en;
  const { project, setProject, saved, ready, status, replace, saveNamed, deleteSaved, undo, redo, canUndo, canRedo } = useEditorProject();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const selectedId = selectedIds[0] ?? null;
  const setSelectedId = (id: string | null) => setSelectedIds(id ? [id] : []);
  const [tab, setTab] = useState("elements");
  const [libraryTab, setLibraryTab] = useState("elements");
  const [panelOpen, setPanelOpen] = useState(true);
  const [elementQuery, setElementQuery] = useState("");
  const [advanced, setAdvanced] = useState(false);
  const [showFileSheet, setShowFileSheet] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showAndroidBanner, setShowAndroidBanner] = useState(false);
  const [inspectorSection, setInspectorSection] = useState<typeof INSPECTOR_TABS[number]["id"]>("edit");
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [multiSelect, setMultiSelect] = useState(false);
  const [fitZoom, setFitZoom] = useState(1);
  const fitZoomRef = useRef(1);
  const openPanel = (next: string) => {
    const isMobile = typeof window !== "undefined" && window.innerWidth < 900;
    if (isMobile && panelOpen && tab === next) {
      setPanelOpen(false);
      return;
    }
    setTab(next);
    setLibraryTab(next);
    setPanelOpen(true);
  };
  const [zoom, setZoom] = useState<number | "fit">("fit");
  const [snap, setSnap] = useState(true);
  const [{ scene, previousScene }, setScene] = useState({ scene: "desert", previousScene: "" });
  const activeScene = SCENES.find(option => option.id === scene);
  const changeScene = (direction: -1 | 1) => setScene(({ scene }) => {
    const index = SCENES.findIndex(option => option.id === scene);
    return { scene: SCENES[(index + direction + SCENES.length) % SCENES.length].id, previousScene: scene };
  });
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
  const visiblePanel = panelOpen && (tab !== "settings" || selectedLayers.length > 0);
  const selected = selectedLayers.length === 1 ? selectedLayers[0] : undefined;
  const editableLayers = selectedLayers.filter(layer => !layer.locked);
  const allLocked = selectedLayers.length > 0 && editableLayers.length === 0;
  const actualZoom = zoom === "fit" ? fitZoom : zoom;
  const changeZoom = (delta: number) => setZoom(z => clamp(Math.round(((z === "fit" ? fitZoom : z) + delta) * 100) / 100, 0.25, 4));
  const selectLayers = (ids: string[]) => {
    setSelectedIds(ids);
    if (ids.length > 0 && window.innerWidth < 900) {
      setTab("settings");
      setPanelOpen(true);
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
    if (!advanced || !el) return;

    const handleWheel = (e: WheelEvent) => {
      if ((!e.ctrlKey && !e.metaKey) || e.deltaY === 0) return;
      e.preventDefault();
      e.stopPropagation();
      const unit = e.deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 :
        e.deltaMode === WheelEvent.DOM_DELTA_PAGE ? el.clientHeight : 1;
      const pixels = clamp(e.deltaY * unit, -60, 60);
      const factor = Math.exp(-pixels * 0.002);
      setZoom(previous => {
        const current = previous === "fit" ? fitZoomRef.current : previous;
        const next = clamp(current * factor, 0.25, 4);
        return next === current ? previous : next;
      });
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
    };
  }, [advanced]);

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

      if (!advanced && !((e.ctrlKey || e.metaKey) && ["z", "y"].includes(e.key.toLowerCase()))) return;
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
  }, [advanced, selectedIds, project, ready, undo, redo, canUndo, canRedo, saved, isTr]);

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
    setInspectorSection("edit");
    if (window.innerWidth < 900) {
      setTab("settings");
      setPanelOpen(true);
    }
  };
  const visibleElements = elements.filter(element => tx(element.tr, element.en).toLocaleLowerCase(isTr ? "tr" : "en").includes(elementQuery.toLocaleLowerCase(isTr ? "tr" : "en")));
  const button = (label: string, icon: React.ReactNode, action: () => void, disabled = false) => <button type="button" title={label} aria-label={label} onClick={action} disabled={disabled}>{icon}</button>;
  const numeric = (key: string, label: string, value: number, min: number, max: number, step = 1, unit = "px") => <NumberField key={key} label={label} value={value} min={min} max={max} step={step} unit={unit} onChange={v => update({ [key]: v } as Partial<CrosshairLayer>)} />;

  const quickLayer = ready && project.layers.length === 1 && !project.layers[0].locked && project.layers[0].visible
    ? project.layers[0] : undefined;
  const needsLayerEditor = ready && project.layers.length > 0 && !quickLayer;
  const openAdvanced = () => {
    if (needsLayerEditor) {
      setTab("layers");
      setLibraryTab("layers");
      setPanelOpen(true);
    } else if (quickLayer) {
      setSelectedId(quickLayer.id);
      if (window.innerWidth < 900) setTab("settings");
      setInspectorSection("edit");
      setPanelOpen(true);
    }
    setAdvanced(true);
  };
  const canExport = ready && project.layers.some(layer => layer.visible);
  const downloadPng = async () => {
    if (!canExport || exporting) return;
    setExporting(true);
    try {
      await exportProjectPng(project, size);
      trackEvent("editor_export_png", { size_px: size, layer_count: project.layers.length });
      setShowExport(false);
      setMessage(tx("Şeffaf PNG indirildi.", "Transparent PNG downloaded."));
    } catch {
      setShowExport(false);
      setMessage(tx("PNG oluşturulamadı. Tekrar deneyin.", "PNG export failed. Please try again."));
    } finally {
      setExporting(false);
    }
  };
  const choosePreset = (type: ElementType, name: string) => {
    if (quickLayer?.type === type) return;
    setProject(current => {
      const [layer] = current.layers;
      if (current.layers.length > 1 || layer?.locked || layer?.visible === false) return current;
      const [preset] = createElements(type, name, layer?.color);
      return { ...current, layers: layer ? [{
        ...preset, id: layer.id, x: layer.x, y: layer.y, rotation: layer.rotation,
        gradient: layer.gradient, opacity: layer.opacity,
        outlineColor: layer.outlineColor, outlineWidth: layer.outlineWidth,
        hasNeon: layer.hasNeon, neonColor: layer.neonColor, neonBlur: layer.neonBlur,
        hasShadow: layer.hasShadow, shadowColor: layer.shadowColor, shadowBlur: layer.shadowBlur,
      }] : [preset] };
    });
  };

  const projectNameInput = (id: string) => <input id={id} disabled={!ready} aria-label={tx("Tasarım adı", "Design name")}
    maxLength={80} value={project.name}
    onChange={event => setProject(current => ({ ...current, name: event.target.value }))}
    onBlur={() => { if (!project.name.trim()) setProject(current => ({ ...current, name: "Crosshair" })); }} />;
  const fileActionGroups: FileAction[][] = [
    [
      { id: "new", icon: <Plus size={16} />, label: tx("Yeni tasarım", "New design"), run: () => setConfirmation({ title: tx("Yeni tasarım oluşturulsun mu? Mevcut çalışma saklanacak.", "Create a new design? Current work will be preserved."), action: () => replaceWith(createProject(tx("Yeni tasarım", "New design"), [])) }) },
      { id: "saved", icon: <FolderOpen size={16} />, label: tx("Kayıtlı tasarımlar", "Saved designs"), run: () => setShowSaved(true) },
      { id: "open", icon: <FolderOpen size={16} />, label: tx("Proje dosyası aç", "Open project file"), run: () => fileRef.current?.click() },
    ],
    [
      { id: "save", icon: <Save size={16} />, label: tx("Tasarımlarıma kaydet", "Save to my designs"), shortcut: "⌘ / Ctrl S", run: () => { if (saveNamed()) setMessage(tx("Tasarım kaydedildi.", "Design saved.")); else failedSave(); } },
      { id: "share", icon: <Share2 size={16} />, label: tx("Paylaşım linki kopyala", "Copy share link"), run: handleQuickShareLink },
      { id: "download", icon: <Download size={16} />, label: tx("Düzenlenebilir proje indir", "Download editable project"), run: () => downloadBlob(new Blob([JSON.stringify(project, null, 2)], { type: "application/json" }), `${projectFilename(project)}.crossio.json`) },
      { id: "shortcuts", icon: <Keyboard size={16} />, label: tx("Klavye kısayolları", "Keyboard shortcuts"), run: () => setShowShortcuts(true) },
    ],
    [
      { id: "language", label: tx("Switch to English", "Türkçeye geç"), run: toggleLanguage },
      { id: "theme", label: tx("Temayı değiştir", "Change theme"), run: toggleTheme },
    ],
    [
      { id: "clear", icon: <Trash2 size={16} />, label: tx("Tuvali temizle", "Clear canvas"), disabled: !project.layers.length, danger: true, run: () => setConfirmation({ title: tx("Tuval temizlensin mi? Mevcut çalışma kayıtlı tasarımlara eklenecek.", "Clear the canvas? Current work will be added to saved designs."), action: () => replaceWith(createProject(project.name, [])) }) },
    ],
  ];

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
    <div className="crosshair-editor" data-mode={advanced ? "advanced" : "quick"} id="editor-workspace">
    <SEOHead 
      title={`${editorName} | Crossio`}
      description={editorDescription}
      canonicalPath="/crossio/editor"
      jsonLd={webAppJsonLd}
    />
    <header className="editor-header">
      <Link to="/crossio" className="editor-brand" aria-label={tx("Crossio’ya dön", "Back to Crossio")}>
          <ArrowLeft size={18} aria-hidden="true" />
          <span className="editor-brand-name m-0 text-sm font-semibold leading-none">{tx("Crossio Editör", "Crossio Editor")}</span>
        </Link>
      <div className="editor-project-name">{projectNameInput("editor-project-name")}</div>
      <div className="editor-toolbar-actions">
        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild><button type="button" className="editor-file-trigger" disabled={!ready} aria-label={tx("Dosya", "File")}><FileText size={16} /><span>{tx("Dosya", "File")}</span><ChevronDown size={14} /></button></DropdownMenu.Trigger>
          <DropdownMenu.Portal><DropdownMenu.Content className="editor-file-menu" align="end" sideOffset={8} collisionPadding={12}>
            {fileActionGroups.map((group, index) => (
              <DropdownMenu.Group key={group[0].id}>
                {index > 0 && <DropdownMenu.Separator />}
                {group.map(action => <DropdownMenu.Item key={action.id} onSelect={action.run} disabled={action.disabled}
                  className={action.danger ? "editor-menu-danger" : undefined}>
                  {action.icon}{action.label}{action.shortcut && <small>{action.shortcut}</small>}
                </DropdownMenu.Item>)}
              </DropdownMenu.Group>
            ))}
          </DropdownMenu.Content></DropdownMenu.Portal>
        </DropdownMenu.Root>
        <div className="editor-history-actions">
          {button(tx("Geri al (⌘ / Ctrl Z)", "Undo (⌘ / Ctrl Z)"), <Undo2 size={16} />, undo, !ready || !canUndo)}
          {button(tx("Yinele (⌘ / Ctrl Shift Z)", "Redo (⌘ / Ctrl Shift Z)"), <Redo2 size={16} />, redo, !ready || !canRedo)}
        </div>
        <button type="button" className="editor-mobile-file-trigger" aria-label={tx("Proje seçenekleri", "Project options")}
          aria-haspopup="dialog" disabled={!ready} onClick={() => setShowFileSheet(true)}>
          <MoreHorizontal size={20} aria-hidden="true" />
        </button>
        <button type="button" className="editor-mode-toggle" onClick={advanced ? () => setAdvanced(false) : openAdvanced}>
          <Settings2 size={16} aria-hidden="true" />
          {advanced
            ? needsLayerEditor ? tx("Önizleme", "Preview") : tx("Hızlı düzenle", "Quick edit")
            : tx("Gelişmiş", "Advanced")}
        </button>
        {advanced && <button type="button" className="editor-primary editor-export-trigger" disabled={!ready}
          aria-label={tx("İndir / Kullan", "Download / Use")} onClick={() => setShowExport(true)}>
          <Download size={16} /><span>{tx("İndir / Kullan", "Download / Use")}</span>
        </button>}
        {!advanced && <button type="button" className="editor-primary editor-mobile-download"
          aria-label={tx("PNG indir", "Download PNG")} disabled={!canExport || exporting} onClick={downloadPng}>
          <Download size={17} aria-hidden="true" />
        </button>}
      </div>
    </header>
    <input ref={fileRef} type="file" accept=".json,.crossio.json,application/json" hidden onChange={async e => {
      const file = e.target.files?.[0]; e.target.value = "";
      if (!file) return;
      if (!file.name.toLowerCase().endsWith(".json") || file.size > MAX_FILE_BYTES) { setMessage(tx("En fazla 1 MB boyutunda bir JSON proje dosyası seçin.", "Choose a JSON project file up to 1 MB.")); return; }
      try { const next = parseProject(JSON.parse(await file.text())); setConfirmation({ title: tx("Proje açılsın mı? Mevcut çalışma saklanacak.", "Open this project? Current work will be preserved."), action: () => replaceWith({ ...next, id: uid() }) }); }
      catch { setMessage(tx("Geçersiz veya desteklenmeyen proje dosyası. Çalışmanız değiştirilmedi.", "Invalid or unsupported project file. Your work was not changed.")); }
    }} />
    {(message || status === "error") && <div className="editor-notice" role="status"><span>{message || tx("Yerel depolamaya erişilemiyor. Çalışmanızı proje dosyası olarak indirin; kayıtları korumak için tasarım değiştirme kapalı.", "Local storage is unavailable. Download your project file; design replacement is disabled to protect existing work.")}</span>{message && button(tx("Bildirimi kapat", "Dismiss notification"), <X size={16} />, () => setMessage(""))}</div>}
    {advanced && showAndroidBanner && (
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
      {advanced && <>
      <nav className="editor-tool-rail" aria-label={tx("Editör araçları", "Editor tools")}>
        <div className="editor-tool-rail-scroll">
          <button aria-pressed={panelOpen && tab === "elements"} onClick={() => openPanel("elements")}><Shapes size={21} /><span>{tx("Şekiller", "Shapes")}</span></button>
          <button aria-pressed={panelOpen && tab === "layers"} onClick={() => openPanel("layers")}><Layers size={21} /><span>{tx("Katmanlar", "Layers")}</span></button>
          <button onClick={() => setShowSaved(true)} disabled={!ready}><FolderOpen size={21} /><span>{tx("Tasarımlar", "Designs")}</span></button>
        </div>
        {selectedLayers.length > 0 && <button type="button" className="editor-mobile-properties" aria-pressed={panelOpen && tab === "settings"}
          onClick={() => { setTab("settings"); setPanelOpen(true); }}>
          <Settings2 size={18} /><span>{tx("Ayarlar", "Settings")}</span>
        </button>}
        <button type="button" className="editor-panel-toggle"
          aria-label={visiblePanel ? tx("Paneli gizle", "Hide panel") : tx("Paneli göster", "Show panel")}
          aria-expanded={visiblePanel} onClick={() => {
            if (tab === "settings" && !selectedLayers.length) setTab(libraryTab);
            setPanelOpen(!visiblePanel);
          }}>
          <PanelLeftClose className="editor-panel-toggle-desktop" size={21} aria-hidden="true"
            style={{ transform: visiblePanel ? undefined : "scaleX(-1)" }} />
          {visiblePanel
            ? <ChevronDown className="editor-panel-toggle-mobile" size={21} aria-hidden="true" />
            : <ChevronUp className="editor-panel-toggle-mobile" size={21} aria-hidden="true" />}
        </button>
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
                  if (!isShift && window.innerWidth < 900) {
                    setTab("settings");
                    setPanelOpen(true);
                  }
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
      </>}
      <section className="editor-stage" aria-label={tx("Çalışma alanı", "Workspace")}>
        <h1 className={advanced ? "sr-only" : "editor-quick-title"}>{editorName}</h1>
        <div ref={stageContainerRef} className="editor-stage-preview">
          {previousScene && <div aria-hidden="true" className={`editor-scene-layer editor-scene-${previousScene}`} />}
          <div key={scene} aria-hidden="true" className={`editor-scene-layer editor-scene-${scene}${previousScene ? " editor-scene-enter" : ""}`} />
          {advanced ? <EditorCanvas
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
            label={tx("Crosshair tuvali. Taşımak için sürükleyin veya ok tuşlarını kullanın.", "Crosshair canvas. Drag or use arrow keys to move.")}
            isTr={isTr}
          /> : <div className="editor-quick-preview" role="img" aria-label={tx("Nişangâh önizlemesi", "Crosshair preview")}
            dangerouslySetInnerHTML={{ __html: projectSvg(project) }} />}
          
          {advanced && ready && !project.layers.length && <div className="editor-canvas-start"><Crosshair size={28} /><h2>{tx("İlk nişangâhını oluştur", "Create your first crosshair")}</h2><p>{tx("Bir şekille başla, rengini ve boyutunu ayarla.", "Start with a shape, then adjust its color and size.")}</p><button className="crosshair-editor-btn editor-primary" onClick={() => add(createElements("cross", tx("Nişangâh", "Crosshair")))}><Plus size={16} />{tx("Nişangâh ekle", "Add crosshair")}</button></div>}
          <button type="button" className="editor-scene-arrow editor-scene-arrow-prev"
            aria-label={tx("Önceki arka plan", "Previous background")} onClick={() => changeScene(-1)}>
            <ChevronLeft size={20} aria-hidden="true" />
          </button>
          <button type="button" className="editor-scene-arrow editor-scene-arrow-next"
            aria-label={tx("Sonraki arka plan", "Next background")} onClick={() => changeScene(1)}>
            <ChevronRight size={20} aria-hidden="true" />
          </button>
          <span className={advanced ? "sr-only" : "editor-quick-scene-label"} role="status">{activeScene && tx(activeScene.tr, activeScene.en)}</span>
          {advanced && <div className="editor-stage-floating-controls">
            <label className="editor-floating-snap" title={tx("1 px yapışma", "1 px snap")}>
              <input type="checkbox" className="editor-checkbox" aria-label={tx("1 px yapışma", "1 px snap")}
                checked={snap} onChange={e => setSnap(e.target.checked)} />
              <span className="editor-checkbox-mark" aria-hidden="true"><Magnet size={14} /></span>
            </label>
            <span className="editor-floating-divider" aria-hidden="true" />
            <button type="button" className="editor-floating-btn" title={tx("Küçült", "Zoom out")} disabled={actualZoom <= 0.25} aria-label={tx("Küçült", "Zoom out")} onClick={() => changeZoom(-0.25)}>
              <Minus size={14} />
            </button>
            <button type="button" className="editor-floating-zoom"
              title={zoom === "fit" ? tx("%100’e dön", "Reset to 100%") : tx("Tuvale sığdır", "Fit canvas")}
              aria-label={`${Math.round(actualZoom * 100)}%. ${zoom === "fit" ? tx("%100’e dön", "Reset to 100%") : tx("Tuvale sığdır", "Fit canvas")}`}
              onClick={() => setZoom(z => z === "fit" ? 1 : "fit")}>
              {Math.round(actualZoom * 100)}%
            </button>
            <button type="button" className="editor-floating-btn" title={tx("Büyüt", "Zoom in")} disabled={actualZoom >= 4} aria-label={tx("Büyüt", "Zoom in")} onClick={() => changeZoom(0.25)}>
              <Plus size={14} />
            </button>
          </div>}
        </div>
      </section>
      {!advanced && <QuickCrosshairPanel tx={tx} layer={quickLayer} canChoosePreset={ready && (!project.layers.length || !!quickLayer)}
        canExport={canExport} exporting={exporting} size={size} setSize={setSize} onPreset={choosePreset}
        onPatch={patch => { if (quickLayer) setProject(current => updateLayer(current, quickLayer.id, patch)); }}
        onEditLayers={openAdvanced} onDownload={downloadPng} onTransfer={() => setShowExport(true)} />}
      {advanced && <aside className="editor-properties" data-inspector-section={inspectorSection}
        aria-label={tx("Katman ayarları", "Layer settings")}>
        <Tabs.Root value={inspectorSection} onValueChange={value => {
          const next = INSPECTOR_TABS.find(item => item.id === value);
          if (next) setInspectorSection(next.id);
        }}>
          <div className="editor-inspector-header">
            <div className="editor-inspector-title">
              <h2 title={selected?.name}>{selected?.name ?? tx("Özellikler", "Properties")}</h2>
              {selectedLayers.length > 0 && <button type="button" className="crosshair-editor-btn editor-inspector-clear" onClick={() => {
                setSelectedIds([]);
                setTab(libraryTab);
                if (window.innerWidth < 900) setPanelOpen(false);
              }}><X size={14} aria-hidden="true" />{tx("Seçimi kaldır", "Deselect")}</button>}
            </div>
            {selected && <Tabs.List className="editor-inspector-tabs" aria-label={tx("Katman ayarları", "Layer settings")}>
              {INSPECTOR_TABS.map(item => <Tabs.Trigger key={item.id} value={item.id}>
                {tx(item.tr, item.en)}
              </Tabs.Trigger>)}
            </Tabs.List>}
          </div>
        {selectedLayers.length > 1 ? <div className="editor-multi-selection">
          <Layers size={28} /><h3>{tx(`${selectedLayers.length} katman seçili`, `${selectedLayers.length} layers selected`)}</h3>
          <p className="editor-hint">{tx("Birlikte taşıyabilir, çoğaltabilir veya gruplayabilirsiniz. Ayrıntıları değiştirmek için tek katman seçin.", "Move, duplicate, or group them together. Select one layer to edit its details.")}</p>
          <button className="editor-wide-button" disabled={editableLayers.length !== selectedLayers.length} onClick={handleGroup}>{tx("Seçilenleri grupla", "Group selection")}</button>
          {selectedLayers.some(layer => layer.groupId) && <button className="editor-wide-button" disabled={editableLayers.length !== selectedLayers.length} onClick={handleUngroup}>{tx("Grubu çöz", "Ungroup")}</button>}
          <button className="editor-wide-button" onClick={toggleLockSelected}>{allLocked ? tx("Kilitleri aç", "Unlock selection") : tx("Kilitle", "Lock selection")}</button>
          <button className="editor-wide-button" onClick={() => { setMultiSelect(true); openPanel("layers"); }}>{tx("Katmanlardan seçim yap", "Choose from layers")}</button>
        </div> : selected ? <Tabs.Content value={inspectorSection} key={inspectorSection} className="editor-inspector-content">
          {selected.locked && <p className="editor-hint">{tx("Bu katman kilitli. Düzenlemek için katman listesinden kilidi aç.", "This layer is locked. Unlock it in the layer list to edit.")}</p>}
          <fieldset disabled={selected.locked}>
            <label className="editor-text-field editor-desktop-only-field">{tx("Katman adı", "Layer name")}<input value={selected.name} maxLength={80} onChange={e => update({ name: e.target.value })} onBlur={() => { if (!selected.name.trim()) update({ name: tx("Katman", "Layer") }); }} /></label>
            <details className="editor-inspector-section" data-section="appearance" key={inspectorSection === "color" ? "color" : "appearance"} open><summary>{tx("Görünüm", "Appearance")}<ChevronDown size={15} /></summary><div>

            <div className="editor-inspector-color">
              <ColorField label={tx("Renk", "Color")} value={selected.color} onChange={color => update({ color, gradient: undefined })} />
              <fieldset className="editor-gradient-picker">
                <legend>{tx("Hazır renkler", "Preset colors")}</legend>
                <div className="editor-gradient-swatches">
                  <SolidColorSwatches tx={tx} layer={selected} onChange={color => update({ color, gradient: undefined })} />
                </div>
              </fieldset>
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
            <div className="editor-inspector-appearance">
            <NumberField label={tx("Opaklık", "Opacity")} value={Math.round(selected.opacity * 100)} min={0} max={100} unit="%" onChange={v => update({ opacity: v / 100 })} />
            <ColorField label={tx("Kenarlık", "Outline")} value={selected.outlineColor} onChange={outlineColor => update({ outlineColor })} />
            {numeric("outlineWidth", tx("Kenarlık kalınlığı", "Outline width"), selected.outlineWidth, 0, 16, 0.5)}
            </div>
            </div></details>
            <details className="editor-inspector-section" data-section="shape" open><summary>{tx("Boyut ve şekil", "Size & shape")}<ChevronDown size={15} /></summary><div>

            {selected.type === "line" && numeric("length", tx("Uzunluk", "Length"), selected.length, 1, 256)}
            {(selected.type === "cross" || selected.type === "t") && <>
              {numeric("length", tx("Kol uzunluğu", "Arm length"), selected.length, 1, 256, 1)}
              {numeric("gap", tx("Merkez boşluğu", "Center gap"), selected.gap, 0, 128, 1)}
            </>}
            {supportsEdgeStyle(selected.type) && <label className="editor-select-field">
              {tx("Kenar stili", "Edge style")}
              <EditorSelect value={getEdgeStyle(selected)} onChange={event => update({ cap: event.target.value as StrokeCap })}>
                <option value="round">{tx("Yuvarlak", "Rounded")}</option>
                <option value="square">{tx("Köşeli", "Square")}</option>
                <option value="butt">{tx("Düz", "Flat")}</option>
              </EditorSelect>
            </label>}
            {"size" in selected && <NumberField label={tx("Boyut", "Size")} value={selected.size * 2}
              min={2} max={256} step={1} unit="px" onChange={size => update({ size: size / 2 })} />}
            {(selected.type === "dot" || selected.type === "ring") && numeric("radius", tx("Yarıçap", "Radius"), selected.radius, 0.5, 128, 0.5)}
            {selected.type === "rectangle" && <>{numeric("width", tx("Genişlik", "Width"), selected.width, 1, 256)}{numeric("height", tx("Yükseklik", "Height"), selected.height, 1, 256)}</>}
            {(selected.type === "triangle" || selected.type === "star") && numeric("radius", tx("Yarıçap", "Radius"), selected.radius, 1, 128, 1)}
            {selected.type === "star" && <>{numeric("innerRadius", tx("İç Yarıçap", "Inner Radius"), selected.innerRadius, 1, 128, 1)}{numeric("points", tx("Köşe Sayısı", "Points"), selected.points, 3, 12, 1, "")}</>}
            {isAndroidCrosshairShape(selected.type) && "gap" in ANDROID_CROSSHAIR_SHAPES[selected.type] &&
              numeric("gap", selected.type === "arc" ? tx("Yay açıklığı", "Arc sweep") : tx("Şekil boşluğu", "Shape gap"), selected.gap, selected.type === "segmentedRing" ? 4 : 0, selected.type === "segmentedRing" ? 65 : 100, 1,
                ["arc", "target", "segmentedRing"].includes(selected.type) ? "%" : "px")}
            {selected.type === "brackets" && <>
              {numeric("width", tx("Genişlik", "Width"), selected.width, 1, 256)}
              {numeric("height", tx("Yükseklik", "Height"), selected.height, 1, 256)}
              {numeric("cornerLength", tx("Köşe uzunluğu", "Corner length"), selected.cornerLength, 1, 128)}
              <NumberField label={tx("Köşe boşluğu", "Corner gap")}
                value={clamp(Math.round((selected.cornerLength / ((selected.width + selected.height) / 4) - 0.4) * 175), 0, 100)}
                min={0} max={100} unit="%" onChange={gap => update({ gap, cornerLength: bracketCornerLength((selected.width + selected.height) / 2, gap) })} />
            </>}
            {"thickness" in selected && numeric("thickness", tx("Kalınlık", "Thickness"), selected.thickness, 0.5, 64, 0.5)}

            </div></details>
            <details className="editor-inspector-section" data-section="position" key={`position-${inspectorSection}`} open={inspectorSection === "position"}><summary>{tx("Konum ve sıralama", "Position & order")}<ChevronDown size={15} /></summary><div>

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
            <details className="editor-inspector-section" data-section="effects" key={`effects-${inspectorSection}`} open={inspectorSection === "effects"}><summary>{tx("Efektler", "Effects")}<ChevronDown size={15} /></summary><div>

            <p className="editor-effects-note">{tx("Efektler web önizlemesinde çalışır. Android uygulamasında Premium gerekir.", "Effects work in the web preview. Premium is required in the Android app.")}</p>
            <div className="editor-effects-list">
              <EffectControl label={tx("Neon parlaması", "Neon glow")} icon={<Sparkles size={17} />}
                checked={selected.hasNeon} onChange={hasNeon => update({ hasNeon })}>
                <ColorField label={tx("Neon rengi", "Glow color")} value={selected.neonColor} onChange={neonColor => update({ neonColor })} />
                {numeric("neonBlur", tx("Yayılım", "Spread"), selected.neonBlur, 0, 64, 1)}
              </EffectControl>
              <EffectControl label={tx("Gölge", "Shadow")} icon={<Layers size={17} />}
                checked={selected.hasShadow} onChange={hasShadow => update({ hasShadow })}>
                <ColorField label={tx("Gölge rengi", "Shadow color")} value={selected.shadowColor} onChange={shadowColor => update({ shadowColor })} />
                {numeric("shadowBlur", tx("Yayılım", "Spread"), selected.shadowBlur, 0, 64, 1)}
              </EffectControl>
            </div>

            </div></details>
            {selected.type === "line" && <div className="editor-symmetry-settings"><h3>{tx("Simetrik kopyalar", "Symmetric copies")}</h3><div className="editor-symmetry"><button onClick={() => add(symmetryCopies(selected, 2))}>{tx("2 yön", "2 directions")}</button><button onClick={() => add(symmetryCopies(selected, 4))}>{tx("4 yön", "4 directions")}</button></div><p className="editor-hint">{tx("Tuval merkezi etrafında bağımsız çizgiler oluşturur.", "Creates independent lines around the canvas center.")}</p></div>}
          </fieldset>
        </Tabs.Content> : <div className="editor-empty">
          <Crosshair size={24} aria-hidden="true" />
          <p>{tx("Ayarlarını görmek için tuvalden veya listeden bir katman seç.", "Select a layer on the canvas or in the list to view its settings.")}</p>
        </div>}
        </Tabs.Root>
      </aside>}
    </div>
    {showFileSheet && <EditorDialog sheet title={tx("Proje seçenekleri", "Project options")} close={() => setShowFileSheet(false)}>
      <label className="editor-text-field" htmlFor="editor-sheet-project-name">
        {tx("Tasarım adı", "Design name")}{projectNameInput("editor-sheet-project-name")}
      </label>
      {!advanced && <label className="editor-select-field">
        {tx("PNG boyutu", "PNG size")}
        <EditorSelect value={size} onChange={event => setSize(Number(event.target.value) as typeof size)}>
          {[256, 512, 1024].map(value => <option key={value} value={value}>{value} × {value}</option>)}
        </EditorSelect>
      </label>}
      {fileActionGroups.map(group => <div className="editor-file-sheet-group" key={group[0].id}>
        {group.map(action => <button type="button" key={action.id} disabled={action.disabled}
          className={action.danger ? "editor-menu-danger" : undefined} onClick={() => {
            setShowFileSheet(false);
            action.run();
          }}>{action.icon}{action.label}</button>)}
      </div>)}
    </EditorDialog>}
    {showExport && <EditorDialog title={advanced ? tx("Tasarımını kullan", "Use your design") : tx("Android’e aktar", "Transfer to Android")} close={() => { if (!exporting) setShowExport(false); }}>
      <ExportCrosshairContent
        project={project}
        size={size}
        setSize={setSize}
        exporting={exporting}
        onDownloadPng={downloadPng}
        androidOnly={!advanced}
        isTr={isTr}
        tx={tx}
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
    <section className="border-t border-border bg-background px-4 py-5 sm:px-6 sm:py-7" aria-labelledby="editor-about">
      <div className="mx-auto max-w-7xl">
        <h2 id="editor-about" className="text-xl font-semibold tracking-tight">{tx("Editör hakkında", "About the editor")}</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">{editorDescription}</p>
        <details className="mt-2 max-w-2xl text-sm">
          <summary className="w-fit cursor-pointer rounded py-2 font-medium text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
            {tx("Nişangâh nasıl oluşturulur?", "How do I make a crosshair?")}
          </summary>
          <ol className="list-decimal space-y-1 py-2 pl-5 text-muted-foreground">
            <li>{tx("Artı, nokta, halka veya başka bir hazır şekil seçin.", "Choose a cross, dot, ring, or another preset.")}</li>
            <li>{tx("Renk, kalınlık ve konumu ayarlayın.", "Adjust the color, thickness, and position.")}</li>
            <li>{tx("Şeffaf PNG indirin veya düzenlenebilir proje dosyasını kaydedin.", "Download a transparent PNG or save the editable project file.")}</li>
          </ol>
          <Link to={isTr ? "/crossio/custom-png-crosshair" : "/crossio/custom-png-crosshair?lang=en"} className="inline-flex py-2 font-medium text-primary underline underline-offset-4">
            {tx("PNG’yi Android’de kullanma", "Use your PNG on Android")}
          </Link>
        </details>
      </div>
    </section>
  </>;
}
