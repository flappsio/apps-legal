import { CROSSHAIR_GRADIENT_IDS, CROSSHAIR_GRADIENTS } from "@/lib/crosshairGradients";
import { ANDROID_CROSSHAIR_SHAPES, androidCrosshairPath, isAndroidCrosshairShape } from "@/lib/androidCrosshairShapes";
import { useEffect, useRef, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, Check, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Circle, FileText, Keyboard, Layers, Magnet, MoreHorizontal, PanelLeftClose, Pencil, Redo2, Search, Share2, Shapes, Smartphone, Sparkles, Undo2, Crosshair, Download, FolderOpen, Minus, Plus, Save, Settings2, Square, Trash2, X } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { SEOHead } from "@/components/seo/SEOHead";
import { trackEvent } from "@/lib/analytics";
import { buildCrossioAppLink, buildCrossioWebShareLink, copyCrossioShareLink, CROSSIO_APP_IMPORT_URL, parseCrossioShareLink } from "@/lib/crosshairAppLink";
import { QuickCrosshairPanel } from "@/components/crossio/editor/QuickCrosshairPanel";
import { EditorCanvas } from "@/components/crossio/editor/EditorCanvas";
import { EditorLayerPanel } from "@/components/crossio/editor/EditorLayerPanel";
import { EditorPanelResizer } from "@/components/crossio/editor/EditorPanelResizer";
import { useEditorPanelLayout } from "@/components/crossio/editor/useEditorPanelLayout";
import { canReorderLayerSelection, reorderLayerRows, reorderLayerSelection } from "@/components/crossio/editor/layerStack";
import { ExportCrosshairContent } from "@/components/crossio/editor/ExportCrosshairContent";
import { ColorField, EditorSelect, EffectControl, NumberField, SolidColorSwatches } from "@/components/crossio/editor/EditorFields";
import { useEditorProject } from "@/components/crossio/editor/useEditorProject";
import { bracketCornerLength, clamp, createElements, createProject, CrosshairLayer, CrosshairProject, downloadBlob, ElementType, exportProjectPng, getEdgeStyle, groupLayers, layerBounds, MAX_FILE_BYTES, MAX_LAYERS, moveLayerPositions, parseProject, projectFilename, projectSvg, supportsEdgeStyle, symmetryCopies, uid, ungroupLayers, updateLayer, updateLayers } from "@/lib/crosshairEditor";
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
  const setSelectedId = (id: string | null) => setSelectedIds(id ? [id] : []);
  const location = useLocation();
  const navigate = useNavigate();
  const [tab, setTab] = useState("elements");
  const [libraryTab, setLibraryTab] = useState("elements");
  const [panelOpen, setPanelOpen] = useState(true);
  const [elementQuery, setElementQuery] = useState("");
  const advanced = location.hash === "#advanced";
  const enteredAdvancedFromQuick = useRef(false);
  const panelLayout = useEditorPanelLayout(advanced, panelOpen);
  const [showFileSheet, setShowFileSheet] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [showAndroidBanner, setShowAndroidBanner] = useState(false);
  const [inspectorSection, setInspectorSection] = useState<typeof INSPECTOR_TABS[number]["id"]>("edit");
  const [showShortcuts, setShowShortcuts] = useState(false);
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
  const nameInputRef = useRef<HTMLInputElement>(null);
  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState("");
  const startRename = () => {
    if (!ready) return;
    setNameDraft(project.name);
    setEditingName(true);
    requestAnimationFrame(() => {
      nameInputRef.current?.focus();
      nameInputRef.current?.select();
    });
  };
  const commitRename = () => {
    const trimmed = nameDraft.trim() || "Crosshair";
    if (trimmed !== project.name) setProject(current => ({ ...current, name: trimmed }));
    setEditingName(false);
  };
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const quickPreviewRef = useRef<HTMLDivElement>(null);
  const [quickAiming, setQuickAiming] = useState(false);
  const resetQuickAim = () => {
    if (quickPreviewRef.current) quickPreviewRef.current.style.transform = "translate3d(0, 0, 0)";
    setQuickAiming(false);
  };
  const handleQuickAimMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (advanced || event.pointerType !== "mouse") return;
    if ((event.target as Element)?.closest("button")) {
      if (quickAiming) resetQuickAim();
      return;
    }
    const rect = event.currentTarget.getBoundingClientRect();
    const x = event.clientX - (rect.left + rect.width / 2);
    const y = event.clientY - (rect.top + rect.height / 2);
    if (quickPreviewRef.current) {
      quickPreviewRef.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    }
    if (!quickAiming) setQuickAiming(true);
  };
  const seenIncoming = useRef(false);
  const selectedLayers = project.layers.filter(layer => selectedIds.includes(layer.id));
  const visiblePanel = panelOpen && (tab !== "settings" || selectedLayers.length > 0);
  const selected = selectedLayers.length === 1 ? selectedLayers[0] : undefined;
  const editableLayers = selectedLayers.filter(layer => !layer.locked);
  const batch = selectedLayers.length > 1;
  const allLocked = selectedLayers.length > 0 && editableLayers.length === 0;
  const inspectedLayers = allLocked ? selectedLayers : editableLayers;
  const inspected = inspectedLayers[0];
  const common = <T,>(getValue: (layer: CrosshairLayer) => T): T | null => {
    if (!inspected) return null;
    const value = getValue(inspected);
    return inspectedLayers.every(layer => Object.is(getValue(layer), value)) ? value : null;
  };
  const sameType = inspected && inspectedLayers.every(layer => layer.type === inspected.type);
  const mixedLabel = tx("Farklı değerler", "Mixed values");
  const commonGradient = common(layer => layer.gradient);
  const commonColor = common(layer => layer.color.toLowerCase());
  const neon = common(layer => layer.hasNeon);
  const shadow = common(layer => layer.hasShadow);
  const canArrange = (direction: -1 | 1) => canReorderLayerSelection(project.layers, selectedIds, direction === 1 ? -1 : 1);
  const arrange = (action: -1 | 1 | "front" | "back") => {
    const rowAction = action === 1 ? -1 : action === -1 ? 1 : action;
    setProject(current => reorderLayerSelection(current, selectedIds, rowAction));
  };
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
  const update = (patch: Parameters<typeof updateLayers>[2]) => {
    if (editableLayers.length) setProject(p => updateLayers(p, selectedIds, patch));
  };
  const replaceWith = (next: CrosshairProject) => {
    if (!replace(next)) { failedSave(); return false; }
    setSelectedIds([]);
    openPanel("elements");
    setMessage(tx("Önceki çalışma kayıtlı tasarımlara eklendi.", "Previous work was preserved in saved designs."));
    return true;
  };

  const duplicateSelected = (target?: string | string[]) => {
    const ids = Array.isArray(target) ? target : target ? [target] : selectedIds;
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

  const deleteLayers = (targetIds: string[]) => {
    if (targetIds.length === 0) return;
    setProject(p => ({ ...p, layers: p.layers.filter(l => !targetIds.includes(l.id) || l.locked) }));
    setSelectedIds(current => current.filter(id => !targetIds.includes(id) || project.layers.some(l => l.id === id && l.locked)));
  };

  const deleteSelected = () => deleteLayers(selectedIds);

  const toggleLockSelected = () => {
    if (selectedIds.length === 0) return;
    const anyUnlocked = project.layers.some(l => selectedIds.includes(l.id) && !l.locked);
    setProject(p => ({
      ...p,
      layers: p.layers.map(l => selectedIds.includes(l.id) ? { ...l, locked: anyUnlocked } : l)
    }));
  };

  const handleGroup = (targetIds?: string[]) => {
    const ids = targetIds ?? selectedIds;
    const targets = project.layers.filter(l => ids.includes(l.id));
    const firstGroupId = targets[0]?.groupId;
    const alreadySingleGroup = Boolean(firstGroupId) && targets.every(l => l.groupId === firstGroupId);
    if (targets.length < 2 || alreadySingleGroup || targets.some(l => l.locked)) return;
    setProject(p => groupLayers(p, ids));
  };

  const handleUngroup = (targetIds?: string[]) => {
    const ids = targetIds ?? selectedIds;
    const targetGroupIds = new Set(
      project.layers.filter(l => ids.includes(l.id) && l.groupId).map(l => l.groupId!)
    );
    if (targetGroupIds.size === 0) return;
    const groupMembers = project.layers.filter(l => l.groupId && targetGroupIds.has(l.groupId));
    if (groupMembers.some(l => l.locked)) return;
    setProject(p => ungroupLayers(p, ids));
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

  const positionRange = (axis: "x" | "y") => {
    const positions = inspectedLayers.map(layer => layer[axis]);
    const min = Math.min(...positions);
    const max = Math.max(...positions);
    const center = (min + max) / 2;
    return { center, min: -128 + center - min, max: 128 + center - max };
  };
  const moveSelection = (dx: number, dy: number) => {
    const moves = moveLayerPositions(editableLayers, dx, dy, false);
    if (moves.length) handleMoveLayers(moves, true);
  };
  const alignmentDelta = (axis: "x" | "y", edge: "start" | "middle" | "end") => {
    const extents = editableLayers.map(layer => {
      const { width, height } = layerBounds({ ...layer, outlineWidth: 0 });
      const angle = layer.rotation * Math.PI / 180;
      const [along, across] = axis === "x" ? [width, height] : [height, width];
      const half = (along * Math.abs(Math.cos(angle)) + across * Math.abs(Math.sin(angle))) / 2;
      return [layer[axis] - half, layer[axis] + half];
    });
    const start = Math.min(...extents.map(([from]) => from));
    const end = Math.max(...extents.map(([, to]) => to));
    return edge === "start" ? -128 - start : edge === "end" ? 128 - end : -(start + end) / 2;
  };
  const alignSelection = (axis: "x" | "y", edge: "start" | "middle" | "end") => {
    if (!editableLayers.length || !inspected) return;
    if (!batch) {
      const { width, height } = layerBounds({ ...inspected, outlineWidth: 0 });
      const half = Math.round((axis === "x" ? width : height) / 2);
      update({ [axis]: edge === "start" ? -128 + half : edge === "end" ? 128 - half : 0 });
      return;
    }
    const delta = alignmentDelta(axis, edge);
    moveSelection(axis === "x" ? delta : 0, axis === "y" ? delta : 0);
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
    if (!params.has("z") && !params.has("d") && !params.has("s")) return;
    seenIncoming.current = true;
    (async () => {
      try {
        const shared = await parseCrossioShareLink(location.search);
        if (shared) setIncoming({ project: shared, source: "shared" });
        params.delete("v");
        params.delete("z");
        params.delete("d");
        params.delete("s");
        const cleanSearch = params.toString();
        navigate(location.pathname + (cleanSearch ? `?${cleanSearch}` : "") + location.hash, { replace: true });
      } catch {
        setMessage(isTr ? "Paylaşılan tasarım açılamadı. Bağlantıyı kontrol edip tekrar deneyin." : "Could not open the shared design. Check the link and try again.");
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
      await copyCrossioShareLink(buildCrossioWebShareLink(project, origin));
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
  const numeric = (key: string, label: string, value: number | null, min: number, max: number, step = 1, unit = "px") => <NumberField key={key} label={label} value={value} min={min} max={max} step={step} unit={unit} mixedLabel={mixedLabel} onChange={v => update({ [key]: v } as Partial<CrosshairLayer>)} />;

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
    if (!advanced) {
      enteredAdvancedFromQuick.current = true;
      navigate({ pathname: location.pathname, search: location.search, hash: "#advanced" });
    }
  };
  const closeAdvanced = () => {
    if (!advanced) return;
    if (enteredAdvancedFromQuick.current && typeof window !== "undefined" && (window.history.state?.idx ?? 0) > 0) {
      enteredAdvancedFromQuick.current = false;
      navigate(-1);
    } else {
      navigate({ pathname: location.pathname, search: location.search, hash: "" }, { replace: true });
    }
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
    "Crossio Online Nişangâh Oluşturucu; PUBG Mobile, Call of Duty Mobile, Standoff 2, Valorant ve CS2 için tarayıcıda ücretsiz özel nişangâh tasarlamanızı sağlar. Şeffaf PNG (256–1024 px) indirin, linkle paylaşın veya QR kodla doğrudan Crossio Android uygulamasına aktarın.",
    "Crossio Online Crosshair Maker is a free browser-based custom reticle editor for PUBG Mobile, Call of Duty Mobile, Standoff 2, Valorant, and CS2. Export transparent PNGs (256–1024 px), share via web link, or scan the QR code to open directly in the Crossio Android app."
  );
  const editorFaqs = [
    {
      q: tx("Online crosshair oluşturucu ücretsiz mi ve üyelik gerekiyor mu?", "Is the online crosshair maker free and does it require an account?"),
      a: tx(
        "Evet, tamamen ücretsizdir ve kayıt gerektirmez. Tasarımlarınız tarayıcınızda yerel olarak saklanır; şeffaf PNG indirebilir, paylaşım linki kopyalayabilir veya QR kodla Android'e aktarabilirsiniz.",
        "Yes, it is 100% free with no sign-up required. Your designs stay saved locally in your browser, and you can export transparent PNGs, copy share links, or send them to Android via QR code."
      ),
    },
    {
      q: tx("Oluşturduğum nişangâhı hangi oyunlarda kullanabilirim?", "Which games can I use my custom crosshair in?"),
      a: tx(
        "Crossio Android uygulaması ile PUBG Mobile, Call of Duty Mobile, Standoff 2, Free Fire, Arena Breakout ve Fortnite Mobile dahil tüm mobil FPS oyunlarında ekran üstü (overlay) olarak kullanabilirsiniz. Şeffaf PNG çıktıları ayrıca PC'de OBS yayın katmanı veya harici crosshair araçlarıyla da uyumludur.",
        "With the Crossio Android app, you can display your reticle as an on-screen overlay in PUBG Mobile, Call of Duty Mobile, Standoff 2, Free Fire, Arena Breakout, and other mobile FPS games. Transparent PNG exports also work with PC overlays and OBS streams."
      ),
    },
    {
      q: tx("Web editörde yaptığım tasarımı Android telefonuma nasıl aktarırım?", "How do I transfer my web crosshair design to my Android phone?"),
      a: tx(
        "İndir / Kullan (veya Android'e aktar) butonuna basın ve ekrandaki QR kodu telefon kameranızla okutun. Tasarımınız katmanlarıyla birlikte doğrudan Crossio: Custom Crosshair uygulamasında açılır.",
        "Click Download / Use (or Transfer to Android) and scan the QR code with your phone camera. Your design opens directly inside the Crossio: Custom Crosshair Android app with its layers intact."
      ),
    },
    {
      q: tx("Android'de ekran üstü nişangâh (overlay) kullanmak güvenli mi?", "Is using a custom crosshair overlay on Android safe?"),
      a: tx(
        "Crossio yalnızca standart Android ekran üstü çizim iznini kullanır; oyun dosyalarına, belleğe veya ağ trafiğine müdahale etmez ve root gerektirmez.",
        "Crossio only uses Android's standard screen overlay permission. It does not require root and never reads or modifies game files, memory, or network traffic."
      ),
    },
  ];
  const webAppJsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "name": editorName,
        "alternateName": tx("Crosshair oluşturma aracı", "Custom crosshair generator"),
        "description": editorDescription,
        "url": `https://flappsio.com/crossio/editor${isTr ? "" : "?lang=en"}`,
        "applicationCategory": "DesignApplication",
        "operatingSystem": "WebBrowser",
        "inLanguage": isTr ? "tr" : "en",
        "featureList": isTr
          ? [
              "Hızlı ve çok katmanlı gelişmiş nişangâh editörü",
              "Canlı oyun sahnesi üzerinde fareyle nişan önizlemesi",
              "256x256, 512x512 ve 1024x1024 şeffaf PNG dışa aktarma",
              "QR kod ve uygulama linki ile Crossio Android'e anında aktarım",
              "Akıllı hizalama (Smart Snap), dış çizgi, opaklık ve neon efektleri"
            ]
          : [
              "Quick and multi-layer advanced crosshair editor",
              "Live mouse-follow aiming preview over game backgrounds",
              "256x256, 512x512, and 1024x1024 transparent PNG export",
              "Instant transfer to Crossio Android app via QR code and App Link",
              "Smart snap alignment, outline, opacity, and neon glow controls"
            ],
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        }
      },
      {
        "@type": "FAQPage",
        "mainEntity": editorFaqs.map(item => ({
          "@type": "Question",
          "name": item.q,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": item.a
          }
        }))
      }
    ]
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
      <Link
        to="/crossio"
        className="editor-brand"
        aria-label={advanced ? tx("Hızlı moda dön", "Back to quick mode") : tx("Geri dön", "Go back")}
        title={advanced ? tx("Hızlı moda dön", "Back to quick mode") : tx("Geri dön", "Go back")}
        onClick={(e) => {
          if (advanced) {
            e.preventDefault();
            closeAdvanced();
            return;
          }
          if (typeof window !== "undefined" && (window.history.state?.idx ?? 0) > 0) {
            e.preventDefault();
            navigate(-1);
          }
        }}
      >
        <ArrowLeft size={18} aria-hidden="true" />
      </Link>
      <div className="editor-project-name">
        {editingName ? (
          <input
            ref={nameInputRef}
            id="editor-project-name"
            aria-label={tx("Tasarım adı", "Design name")}
            maxLength={80}
            value={nameDraft}
            onChange={event => setNameDraft(event.target.value)}
            onBlur={commitRename}
            onKeyDown={event => {
              if (event.key === "Enter") { event.preventDefault(); commitRename(); }
              if (event.key === "Escape") { event.preventDefault(); setEditingName(false); }
            }}
          />
        ) : (
          <>
            <span className="editor-project-title" title={project.name} onDoubleClick={startRename}>
              {project.name}
            </span>
            <button
              type="button"
              className="editor-project-rename-btn"
              disabled={!ready}
              aria-label={tx("Proje adını düzenle", "Rename project")}
              title={tx("Proje adını düzenle", "Rename project")}
              onClick={startRename}
            >
              <Pencil size={14} aria-hidden="true" />
            </button>
          </>
        )}
      </div>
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
        <button type="button" className="editor-mode-toggle" onClick={advanced ? closeAdvanced : openAdvanced}>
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
    <div ref={panelLayout.workspace} className="editor-workspace" style={panelLayout.style}
      data-tab={tab} data-library={libraryTab} data-panel-open={panelOpen} data-selection={selectedLayers.length > 0} aria-busy={!ready}>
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
      <aside id="editor-library" className="editor-left">
        <section className="editor-elements"><label className="editor-element-search"><Search size={15} /><input type="search" value={elementQuery} onChange={e => setElementQuery(e.target.value)} placeholder={tx("Şekil ara…", "Search shapes…")} aria-label={tx("Şekil ara", "Search shapes")} /></label><div className="editor-section-heading"><h2>{tx("Eleman ekle", "Add element")}</h2><Plus size={16} /></div><div className="editor-element-grid">{visibleElements.map(element => <button disabled={!ready} key={element.type} onClick={() => add(createElements(element.type, tx(element.tr, element.en)))}>{element.icon}<span>{tx(element.tr, element.en)}</span></button>)}</div>{visibleElements.length === 0 && <p className="editor-empty" role="status">{tx("Şekil bulunamadı. Başka bir ad deneyin.", "No shapes found. Try another name.")}</p>}<p className="editor-hint">{tx("Şekilleri birleştir, kendi nişangâhını oluştur.", "Combine shapes. Make your own reticle.")}</p></section>
        <EditorLayerPanel layers={project.layers} selectedIds={selectedIds} tx={tx}
          onSelect={(ids, additive) => {
            if (!additive) {
              selectLayers(ids);
              return;
            }
            setSelectedIds(current => ids.every(id => current.includes(id))
              ? current.filter(id => !ids.includes(id))
              : [...new Set([...current, ...ids])]);
          }}
          onToggle={(ids, property) => setProject(current => {
            const value = property === "visible"
              ? !current.layers.some(layer => ids.includes(layer.id) && layer.visible)
              : current.layers.some(layer => ids.includes(layer.id) && !layer.locked);
            return {
              ...current,
              layers: current.layers.map(layer => ids.includes(layer.id) ? { ...layer, [property]: value } : layer),
            };
          })}
          onReorder={(keys, target) => setProject(current => reorderLayerRows(current, keys, target.key, target.side))}
          onGroup={ids => handleGroup(ids)}
          onUngroup={ids => handleUngroup(ids)}
          onDuplicate={ids => duplicateSelected(ids)}
          onDelete={(ids, label) => setConfirmation({
            title: tx(`“${label}” silinsin mi?`, `Delete “${label}”?`),
            action: () => deleteLayers(ids),
          })}
        />
      </aside>
      {panelOpen && panelLayout.layout && <EditorPanelResizer side="left" {...panelLayout.layout.left}
        panelId="editor-library" label={tx("Sol panel genişliği", "Left panel width")}
        resetHint={tx("Varsayılan genişlik için çift tıkla", "Double-click to reset width")}
        onResize={(width, save) => panelLayout.resize("left", width, save)} />}
      </>}
      <section className="editor-stage" aria-label={tx("Çalışma alanı", "Workspace")}>
        <h1 className="sr-only">{editorName}</h1>
        <div
          ref={stageContainerRef}
          className="editor-stage-preview"
          data-aiming={!advanced && quickAiming ? "true" : undefined}
          onPointerMove={handleQuickAimMove}
          onPointerLeave={resetQuickAim}
        >
          {previousScene && <div aria-hidden="true" className={`editor-scene-layer editor-scene-${previousScene}`} />}
          <div key={scene} aria-hidden="true" className={`editor-scene-layer editor-scene-${scene}${previousScene ? " editor-scene-enter" : ""}`} />
          {advanced ? <EditorCanvas
            project={project}
            selectedIds={selectedIds}
            onSelect={selectLayers}
            onFitChange={value => { setFitZoom(value); fitZoomRef.current = value; }}
            onMove={handleMoveLayers}
            onDuplicate={duplicateSelected}
            onDelete={deleteSelected}
            onToggleLock={toggleLockSelected}
            onGroup={() => handleGroup()}
            onUngroup={() => handleUngroup()}
            onReorder={arrange}
            onMoveTo={arrange}
            canBringForward={canArrange(1)}
            canSendBackward={canArrange(-1)}
            onCenterAlign={() => {
              if (!editableLayers.length) return;
              if (batch) moveSelection(alignmentDelta("x", "middle"), alignmentDelta("y", "middle"));
              else update({ x: 0, y: 0 });
            }}
            zoom={zoom}
            snap={snap}
            label={tx("Crosshair tuvali. Taşımak için sürükleyin veya ok tuşlarını kullanın.", "Crosshair canvas. Drag or use arrow keys to move.")}
            isTr={isTr}
          /> : <div ref={quickPreviewRef} className="editor-quick-preview" role="img" aria-label={tx("Nişangâh önizlemesi", "Crosshair preview")}
            dangerouslySetInnerHTML={{ __html: projectSvg(project) }} />}
          {!advanced && <span className="editor-quick-aim-hint" aria-hidden="true">{tx("Nişan almak için fareyi gezdir", "Move mouse to aim")}</span>}
          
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
            <label className="editor-floating-snap" title={tx("Akıllı yapışma (merkez ve katmanlar)", "Smart snap (center & layers)")}>
              <input type="checkbox" className="editor-checkbox" aria-label={tx("Akıllı yapışma", "Smart snap")}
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
        onEditLayers={openAdvanced}
        onNewQuick={() => replaceWith(createProject(tx("Yeni tasarım", "New design"), createElements("cross", tx("Artı", "Cross"))))}
        onDownload={downloadPng} onTransfer={() => setShowExport(true)} />}
      {advanced && panelLayout.layout && <EditorPanelResizer side="right" {...panelLayout.layout.right}
        panelId="editor-inspector" label={tx("Sağ panel genişliği", "Right panel width")}
        resetHint={tx("Varsayılan genişlik için çift tıkla", "Double-click to reset width")}
        onResize={(width, save) => panelLayout.resize("right", width, save)} />}
      {advanced && <aside id="editor-inspector" className="editor-properties" data-inspector-section={inspectorSection}
        aria-label={tx("Katman ayarları", "Layer settings")}>
        <Tabs.Root value={inspectorSection} onValueChange={value => {
          const next = INSPECTOR_TABS.find(item => item.id === value);
          if (next) setInspectorSection(next.id);
        }}>
          <div className="editor-inspector-header">
            <div className="editor-inspector-title">
              <h2 title={selected?.name}>{batch ? tx(`${selectedLayers.length} katman`, `${selectedLayers.length} layers`) : selected?.name ?? tx("Özellikler", "Properties")}</h2>
              {selectedLayers.length > 0 && <button type="button" className="crosshair-editor-btn editor-inspector-clear" onClick={() => {
                setSelectedIds([]);
                setTab(libraryTab);
                if (window.innerWidth < 900) setPanelOpen(false);
              }}><X size={14} aria-hidden="true" />{tx("Seçimi kaldır", "Deselect")}</button>}
            </div>
            {inspected && <Tabs.List className="editor-inspector-tabs" aria-label={tx("Katman ayarları", "Layer settings")}>
              {INSPECTOR_TABS.map(item => <Tabs.Trigger key={item.id} value={item.id}>
                {tx(item.tr, item.en)}
              </Tabs.Trigger>)}
            </Tabs.List>}
          </div>
        {inspected ? <Tabs.Content value={inspectorSection} key={inspectorSection} className="editor-inspector-content">
          {allLocked ? <div className="editor-batch-actions">
            <p className="editor-hint">{batch ? tx("Seçili katmanlar kilitli.", "The selected layers are locked.") : tx("Bu katman kilitli.", "This layer is locked.")}</p>
            <button type="button" className="editor-wide-button" onClick={toggleLockSelected}>{tx("Kilidi aç", "Unlock")}</button>
          </div> : batch && <p className="editor-hint editor-batch-hint">{editableLayers.length === selectedLayers.length
            ? tx("Değişiklikler seçili katmanlara uygulanır.", "Changes apply to the selected layers.")
            : tx(`Değişiklikler kilidi açık ${editableLayers.length} katmana uygulanır.`, `Changes apply to ${editableLayers.length} unlocked layers.`)}</p>}
          <fieldset disabled={allLocked} key={selectedIds.join(",")}>
            {selected && <label className="editor-text-field editor-desktop-only-field">{tx("Katman adı", "Layer name")}<input value={selected.name} maxLength={80} onChange={e => update({ name: e.target.value })} onBlur={() => { if (!selected.name.trim()) update({ name: tx("Katman", "Layer") }); }} /></label>}
            <details className="editor-inspector-section" data-section="appearance" key={inspectorSection === "color" ? "color" : "appearance"} open><summary>{tx("Görünüm", "Appearance")}<ChevronDown size={15} /></summary><div>

            <div className="editor-inspector-color">
              <ColorField label={tx("Renk", "Color")} value={commonColor} mixedLabel={mixedLabel} onChange={color => update({ color, gradient: undefined })} />
              <fieldset className="editor-gradient-picker">
                <legend>{tx("Hazır renkler", "Preset colors")}</legend>
                <div className="editor-gradient-swatches">
                  <SolidColorSwatches tx={tx} layer={commonColor && commonGradient === undefined ? { color: commonColor } : undefined} onChange={color => update({ color, gradient: undefined })} />
                </div>
              </fieldset>
              <fieldset className="editor-gradient-picker">
                <legend>{tx("Renk geçişi", "Gradient")}</legend>
                <div className="editor-gradient-swatches">
                  <button type="button" aria-label={tx("Renk geçişini kaldır", "Remove gradient")} aria-pressed={commonGradient === undefined}
                    onClick={() => update({ gradient: undefined })}>
                    <span className={commonColor ? undefined : "editor-mixed-color"} style={{ background: commonColor ?? undefined }} aria-hidden="true" />
                    {commonGradient === undefined && <Check size={13} aria-hidden="true" />}
                  </button>
                  {CROSSHAIR_GRADIENT_IDS.map((id) => {
                    const { colors, direction } = CROSSHAIR_GRADIENTS[id];
                    const angle = { horizontal: "90deg", vertical: "180deg", diagonal: "135deg", reverseDiagonal: "225deg" }[direction];
                    return (
                      <button key={id} type="button" aria-label={colors.join(" → ")} aria-pressed={commonGradient === id}
                        onClick={() => update({ gradient: id })}>
                        <span style={{ background: `linear-gradient(${angle}, ${colors.join(", ")})` }} aria-hidden="true" />
                        {commonGradient === id && <Check size={13} aria-hidden="true" />}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </div>
            <div className="editor-inspector-appearance">
            <NumberField label={tx("Opaklık", "Opacity")} value={common(layer => Math.round(layer.opacity * 100))} min={0} max={100} unit="%" mixedLabel={mixedLabel} onChange={v => update({ opacity: v / 100 })} />
            <ColorField label={tx("Kenarlık", "Outline")} value={common(layer => layer.outlineColor)} mixedLabel={mixedLabel} onChange={outlineColor => update({ outlineColor })} />
            {numeric("outlineWidth", tx("Kenarlık kalınlığı", "Outline width"), common(layer => layer.outlineWidth), 0, 16, 0.5)}
            </div>
            </div></details>
            <details className="editor-inspector-section" data-section="shape" open><summary>{tx("Boyut ve şekil", "Size & shape")}<ChevronDown size={15} /></summary><div>

            {batch && !sameType && <p className="editor-hint">{tx("Seçili şekillerin ortak boyut ayarları gösteriliyor.", "Showing size settings shared by the selected shapes.")}</p>}
            {inspectedLayers.every(layer => "length" in layer) &&
              numeric("length", inspectedLayers.every(layer => layer.type === "line") ? tx("Uzunluk", "Length") : tx("Kol uzunluğu", "Arm length"),
                common(layer => "length" in layer ? layer.length : null), 1, 256)}
            {inspectedLayers.every(layer => layer.type === "cross" || layer.type === "t") &&
              numeric("gap", tx("Merkez boşluğu", "Center gap"), common(layer => layer.gap), 0, 128)}
            {inspectedLayers.every(layer => supportsEdgeStyle(layer.type)) && (
              <fieldset className="editor-edge-style">
                <legend>{tx("Kenar stili", "Edge style")}</legend>
                <div className="editor-edge-style-grid">
                  {([
                    { cap: "butt", tr: "Düz", en: "Flat" },
                    { cap: "round", tr: "Yuvarlak", en: "Rounded" },
                    { cap: "square", tr: "Köşeli", en: "Square" },
                  ] as const).map(({ cap, tr, en }) => {
                    const active = common(getEdgeStyle) === cap;
                    return (
                      <button
                        key={cap}
                        type="button"
                        aria-pressed={active}
                        onClick={() => update({ cap })}
                      >
                        <svg viewBox="0 0 32 20" width="32" height="20" aria-hidden="true">
                          <line x1="21" y1="3" x2="21" y2="17" stroke="currentColor" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="2 2" />
                          <line x1="5" y1="10" x2="21" y2="10" stroke="currentColor" strokeWidth="7" strokeLinecap={cap} />
                          <circle cx="21" cy="10" r="1.7" fill="var(--editor-panel)" />
                        </svg>
                        <span>{tx(tr, en)}</span>
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            )}
            {inspectedLayers.every(layer => "size" in layer) && <NumberField label={tx("Boyut", "Size")} value={common(layer => "size" in layer ? layer.size * 2 : null)}
              min={2} max={256} step={1} unit="px" mixedLabel={mixedLabel} onChange={size => update({ size: size / 2 })} />}
            {inspectedLayers.every(layer => layer.type === "dot" || layer.type === "ring") &&
              numeric("radius", tx("Yarıçap", "Radius"), common(layer => "radius" in layer ? layer.radius : null), 0.5, 128, 0.5)}
            {inspectedLayers.every(layer => layer.type === "triangle" || layer.type === "star") &&
              numeric("radius", tx("Yarıçap", "Radius"), common(layer => "radius" in layer ? layer.radius : null), 1, 128)}
            {inspectedLayers.every(layer => "width" in layer) && <>
              {numeric("width", tx("Genişlik", "Width"), common(layer => "width" in layer ? layer.width : null), 1, 256)}
              {numeric("height", tx("Yükseklik", "Height"), common(layer => "height" in layer ? layer.height : null), 1, 256)}
            </>}
            {sameType && inspected.type === "star" && <>
              {numeric("innerRadius", tx("İç Yarıçap", "Inner Radius"), common(layer => layer.type === "star" ? layer.innerRadius : null), 1, 128)}
              {numeric("points", tx("Köşe Sayısı", "Points"), common(layer => layer.type === "star" ? layer.points : null), 3, 12, 1, "")}
            </>}
            {sameType && isAndroidCrosshairShape(inspected.type) && "gap" in ANDROID_CROSSHAIR_SHAPES[inspected.type] &&
              numeric("gap", inspected.type === "arc" ? tx("Yay açıklığı", "Arc sweep") : tx("Şekil boşluğu", "Shape gap"),
                common(layer => layer.gap), inspected.type === "segmentedRing" ? 4 : 0, inspected.type === "segmentedRing" ? 65 : 100, 1,
                ["arc", "target", "segmentedRing"].includes(inspected.type) ? "%" : "px")}
            {sameType && inspected.type === "brackets" &&
              numeric("cornerLength", tx("Köşe uzunluğu", "Corner length"),
                common(layer => layer.type === "brackets" ? layer.cornerLength : null), 1, 128)}
            {sameType && inspected.type === "brackets" && <NumberField label={tx("Köşe boşluğu", "Corner gap")}
              value={common(layer => layer.type === "brackets"
                ? clamp(Math.round((layer.cornerLength / ((layer.width + layer.height) / 4) - 0.4) * 175), 0, 100) : null)}
              min={0} max={100} unit="%" mixedLabel={mixedLabel}
              onChange={gap => update(layer => layer.type === "brackets"
                ? { gap, cornerLength: bracketCornerLength((layer.width + layer.height) / 2, gap) } : {})} />}
            {inspectedLayers.every(layer => "thickness" in layer) &&
              numeric("thickness", tx("Kalınlık", "Thickness"), common(layer => "thickness" in layer ? layer.thickness : null), 0.5, 64, 0.5)}

            </div></details>
            <details className="editor-inspector-section" data-section="position" key={`position-${inspectorSection}`} open={inspectorSection === "position"}><summary>{tx("Konum ve sıralama", "Position & order")}<ChevronDown size={15} /></summary><div>

            {(["x", "y"] as const).map(axis => {
              const label = axis.toUpperCase();
              if (selected) return numeric(axis, label, selected[axis], -128, 128);
              const { center, min, max } = positionRange(axis);
              return <NumberField key={axis} label={label} value={Math.round(center * 100) / 100} min={min} max={max} unit="px"
                onChange={value => moveSelection(axis === "x" ? value - center : 0, axis === "y" ? value - center : 0)} />;
            })}
            {numeric("rotation", batch ? tx("Katmanların dönüşü", "Layer rotation") : tx("Dönüş", "Rotation"), common(layer => layer.rotation), -360, 360, 1, "°")}

            <div className="canva-pos-section">
              <div className="canva-pos-heading">{tx("Sayfaya Hizala", "Align to Canvas")}</div>
              <div className="canva-pos-grid-2">
                <button type="button" className="canva-pos-btn" title={tx("Sayfanın üstüne hizala", "Align to top")} onClick={() => alignSelection("y", "start")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16M7 8v8a2 2 0 0 0 4 0V8M13 8v5a2 2 0 0 0 4 0V8"/></svg>
                  <span>{tx("Üst", "Top")}</span>
                </button>
                <button type="button" className="canva-pos-btn" title={tx("Sayfanın soluna hizala", "Align to left")} onClick={() => alignSelection("x", "start")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4v16M8 7h8a2 2 0 0 1 0 4H8M8 13h5a2 2 0 0 1 0 4H8"/></svg>
                  <span>{tx("Sol", "Left")}</span>
                </button>
                <button type="button" className="canva-pos-btn" title={tx("Dikey ortaya hizala", "Align middle vertically")} onClick={() => alignSelection("y", "middle")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12h18M9 6v12a2 2 0 0 0 4 0V6a2 2 0 0 0-4 0z"/></svg>
                  <span>{tx("Orta (Dikey)", "Middle")}</span>
                </button>
                <button type="button" className="canva-pos-btn" title={tx("Yatay ortaya hizala", "Align center horizontally")} onClick={() => alignSelection("x", "middle")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v18M6 9h12a2 2 0 0 1 0 4H6a2 2 0 0 1 0-4z"/></svg>
                  <span>{tx("Orta (Yatay)", "Center")}</span>
                </button>
                <button type="button" className="canva-pos-btn" title={tx("Sayfanın altına hizala", "Align to bottom")} onClick={() => alignSelection("y", "end")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 20h16M7 16V8a2 2 0 0 1 4 0v8M13 16v-5a2 2 0 0 1 4 0v5"/></svg>
                  <span>{tx("Alt", "Bottom")}</span>
                </button>
                <button type="button" className="canva-pos-btn" title={tx("Sayfanın sağına hizala", "Align to right")} onClick={() => alignSelection("x", "end")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 4v16M16 7H8a2 2 0 0 0 0 4h8M16 13h-5a2 2 0 0 0 0 4h5"/></svg>
                  <span>{tx("Sağ", "Right")}</span>
                </button>
              </div>

              <div className="canva-pos-heading" style={{ marginTop: '16px' }}>{tx("Katman Sırası", "Arrange Layers")}</div>
              <div className="canva-pos-grid-2">
                <button type="button" className="canva-pos-btn" title={tx("Bir öne taşı", "Bring forward")} disabled={!canArrange(1)} onClick={() => arrange(1)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 6 5 5M12 6 7 11M12 6v12M4 20h16"/></svg>
                  <span>{tx("Bir öne", "Forward")}</span>
                </button>
                <button type="button" className="canva-pos-btn" title={tx("Bir arkaya taşı", "Send backward")} disabled={!canArrange(-1)} onClick={() => arrange(-1)}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 18 5-5M12 18 7 13M12 18V6M4 4h16"/></svg>
                  <span>{tx("Bir arkaya", "Backward")}</span>
                </button>
                <button type="button" className="canva-pos-btn" title={tx("En öne getir", "Bring to front")} disabled={!canArrange(1)} onClick={() => arrange("front")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3 5 5M12 3 7 8M12 3v9M4 16h16M4 20h16"/></svg>
                  <span>{tx("En öne", "To front")}</span>
                </button>
                <button type="button" className="canva-pos-btn" title={tx("En arkaya gönder", "Send to back")} disabled={!canArrange(-1)} onClick={() => arrange("back")}>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 21 5-5M12 21 7 16M12 21v-9M4 8h16M4 4h16"/></svg>
                  <span>{tx("En arkaya", "To back")}</span>
                </button>
              </div>
            </div>
            {batch && <div className="editor-batch-actions">
              {!(selectedLayers[0]?.groupId && selectedLayers.every(layer => layer.groupId === selectedLayers[0].groupId)) && (
                <button type="button" className="editor-wide-button" disabled={editableLayers.length !== selectedLayers.length} onClick={() => handleGroup()}>{tx("Seçilenleri grupla", "Group selection")}</button>
              )}
              {selectedLayers.some(layer => layer.groupId) && <button type="button" className="editor-wide-button" disabled={editableLayers.length !== selectedLayers.length} onClick={() => handleUngroup()}>{tx("Grubu çöz", "Ungroup")}</button>}
              <button type="button" className="editor-wide-button" onClick={toggleLockSelected}>{tx("Kilitle", "Lock selection")}</button>
            </div>}
            </div></details>
            <details className="editor-inspector-section" data-section="effects" key={`effects-${inspectorSection}`} open={inspectorSection === "effects"}><summary>{tx("Efektler", "Effects")}<ChevronDown size={15} /></summary><div>

            <p className="editor-effects-note">{tx("Efektler web önizlemesinde çalışır. Android uygulamasında Premium gerekir.", "Effects work in the web preview. Premium is required in the Android app.")}</p>
            <div className="editor-effects-list">
              <EffectControl label={tx("Neon parlaması", "Neon glow")} icon={<Sparkles size={17} />}
                checked={neon === true} mixed={neon === null} onChange={hasNeon => update({ hasNeon })}>
                <ColorField label={tx("Neon rengi", "Glow color")} value={common(layer => layer.neonColor)} mixedLabel={mixedLabel} onChange={neonColor => update({ neonColor })} />
                {numeric("neonBlur", tx("Yayılım", "Spread"), common(layer => layer.neonBlur), 0, 64, 1)}
              </EffectControl>
              <EffectControl label={tx("Gölge", "Shadow")} icon={<Layers size={17} />}
                checked={shadow === true} mixed={shadow === null} onChange={hasShadow => update({ hasShadow })}>
                <ColorField label={tx("Gölge rengi", "Shadow color")} value={common(layer => layer.shadowColor)} mixedLabel={mixedLabel} onChange={shadowColor => update({ shadowColor })} />
                {numeric("shadowBlur", tx("Yayılım", "Spread"), common(layer => layer.shadowBlur), 0, 64, 1)}
              </EffectControl>
            </div>

            </div></details>
            {selected?.type === "line" && <div className="editor-symmetry-settings"><h3>{tx("Simetrik kopyalar", "Symmetric copies")}</h3><div className="editor-symmetry"><button onClick={() => add(symmetryCopies(selected, 2))}>{tx("2 yön", "2 directions")}</button><button onClick={() => add(symmetryCopies(selected, 4))}>{tx("4 yön", "4 directions")}</button></div><p className="editor-hint">{tx("Tuval merkezi etrafında bağımsız çizgiler oluşturur.", "Creates independent lines around the canvas center.")}</p></div>}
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
    <section className="border-t border-border bg-background px-4 py-8 sm:px-6 sm:py-12" aria-labelledby="editor-about">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:items-start">
          <div className="space-y-3">
            <h2 id="editor-about" className="text-xl font-semibold tracking-tight sm:text-2xl">
              {tx("Ücretsiz Online Crosshair Oluşturucu — Crossio Editör", "Free Online Crosshair Maker — Crossio Editor")}
            </h2>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">{editorDescription}</p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-xs font-medium">
              <Link to={isTr ? "/crossio/gallery" : "/crossio/gallery?lang=en"} className="rounded-full border border-border bg-card px-3 py-1.5 text-foreground transition-colors hover:border-primary/50 hover:text-primary">
                {tx("300+ Hazır Crosshair Galerisi", "300+ Crosshair Gallery")}
              </Link>
              <Link to={isTr ? "/crossio/pro-crosshairs" : "/crossio/pro-crosshairs?lang=en"} className="rounded-full border border-border bg-card px-3 py-1.5 text-foreground transition-colors hover:border-primary/50 hover:text-primary">
                {tx("53 Pro Oyuncu Profili", "53 Pro Player Profiles")}
              </Link>
              <Link to={isTr ? "/crossio/custom-png-crosshair" : "/crossio/custom-png-crosshair?lang=en"} className="rounded-full border border-border bg-card px-3 py-1.5 text-foreground transition-colors hover:border-primary/50 hover:text-primary">
                {tx("Şeffaf PNG’yi Android’de Kullanma", "Use PNG on Android")}
              </Link>
              <a
                href="https://play.google.com/store/apps/details?id=com.hasan.apps.crosshair"
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("play_store_click", { placement: "editor_footer_seo", language: isTr ? "tr" : "en" })}
                className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1.5 text-primary transition-colors hover:bg-primary/20"
              >
                {tx("Crossio Android (Google Play)", "Get Crossio on Google Play")}
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card/50 p-5">
            <h3 className="text-sm font-semibold text-foreground sm:text-base">
              {tx("3 adımda özel nişangâh nasıl yapılır?", "How to make a custom crosshair in 3 steps")}
            </h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-muted-foreground">
              <li>{tx("Hızlı modda artı, nokta, halka, T, elmas veya köşe şeklini seçin; çok katmanlı tasarım için Gelişmiş moda geçin.", "Pick a cross, dot, ring, T-shape, diamond, or brackets preset—or switch to Advanced mode for multi-layer reticles.")}</li>
              <li>{tx("Renk, kalınlık, merkez boşluğu, dış çizgi, opaklık ve neon ayarlarını yapıp oyun arka planlarında fareyle nişan alarak test edin.", "Tune color, thickness, center gap, outline, opacity, and neon glow, then test visibility across game scenes by aiming with your mouse.")}</li>
              <li>{tx("256–1024 px şeffaf PNG indirin, paylaşım linkini kopyalayın veya QR kodu okutup doğrudan Crossio Android uygulamasında açın.", "Download a 256–1024 px transparent PNG, copy a share link, or scan the QR code to open directly in the Crossio Android app.")}</li>
            </ol>
          </div>
        </div>

        <div className="space-y-3">
          <h3 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {tx("Sıkça sorulan sorular", "Frequently asked questions")}
          </h3>
          <div className="grid gap-3 md:grid-cols-2">
            {editorFaqs.map((item) => (
              <details key={item.q} className="group rounded-xl border border-border bg-card/40 px-4 py-3 text-sm">
                <summary className="cursor-pointer font-medium text-foreground marker:text-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring">
                  {item.q}
                </summary>
                <p className="mt-2 leading-relaxed text-muted-foreground">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  </>;
}
