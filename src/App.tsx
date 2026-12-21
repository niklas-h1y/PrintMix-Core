import { useEffect, useRef, useState } from "react";
import {
  AlignCenter, ArrowLeft, ArrowRight, Bold, Check, ChevronDown,
  CircleHelp, Clipboard, Cloud, Download, FilePlus2, Grid3X3, Image,
  LayoutTemplate, MousePointer2, PanelLeftClose,
  Plus, Redo2, Save, Settings2, Shapes, Sparkles, Table2, Type,
  Undo2, ZoomIn, ZoomOut, Copy, Square, Trash2
} from "lucide-react";

type RibbonTab = "Home" | "Insert" | "Layout" | "Design" | "Data" | "Print";
type Page = { id: number; name: string; title: string; subtitle: string };
type CanvasObject = { id: number; type: "text" | "shape"; text: string; x: number; y: number; width: number; height: number; background: string; color: string; fontSize: number };
type DragState = { id: number; mode: "move" | "resize"; startX: number; startY: number; x: number; y: number; width: number; height: number };

const initialPages: Page[] = [
  { id: 1, name: "Cover page", title: "Fractions & Decimals", subtitle: "Mathematics · Practice worksheet" },
  { id: 2, name: "Exercise page", title: "Let's practise", subtitle: "Show your working for each question." }
];

const sampleRows = [
  ["1", "1/2 + 1/4", "3/4", "Easy", "Fractions"],
  ["2", "3/5 + 1/5", "4/5", "Easy", "Fractions"],
  ["3", "2.5 × 4", "10", "Medium", "Decimals"],
  ["4", "12 ÷ 0.5", "24", "Medium", "Decimals"],
  ["5", "3/4 − 1/8", "5/8", "Hard", "Fractions"],
  ["6", "1.25 + 2.75", "4", "Easy", "Decimals"],
  ["7", "5/6 − 1/3", "1/2", "Medium", "Fractions"]
];

const ribbonTabs: RibbonTab[] = ["Home", "Insert", "Layout", "Design", "Data", "Print"];

function App() {
  const [tab, setTab] = useState<RibbonTab>("Home");
  const [pages, setPages] = useState(initialPages);
  const [activePage, setActivePage] = useState(1);
  const [documentName, setDocumentName] = useState("Fractions worksheet");
  const [zoom, setZoom] = useState(85);
  const [saved, setSaved] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showGuides, setShowGuides] = useState(false);
  const [rows, setRows] = useState(sampleRows);
  const [showDataTable, setShowDataTable] = useState(true);
  const [showPrintMixValues, setShowPrintMixValues] = useState(true);
  const [pageImage, setPageImage] = useState("");
  const [pageSize, setPageSize] = useState("A4");
  const [titleBold, setTitleBold] = useState(true);
  const [titleAlign, setTitleAlign] = useState<"left" | "center">("left");
  const [canvasObjects, setCanvasObjects] = useState<CanvasObject[]>([]);
  const [selectedObject, setSelectedObject] = useState<number | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const objectIdRef = useRef(1);
  const historyRef = useRef<{ pages: Page[]; rows: string[][] }[]>([]);
  const futureRef = useRef<{ pages: Page[]; rows: string[][] }[]>([]);
  const imageInputRef = useRef<HTMLInputElement>(null);
  const recordHistory = () => { historyRef.current.push({ pages: structuredClone(pages), rows: structuredClone(rows) }); if (historyRef.current.length > 50) historyRef.current.shift(); futureRef.current = []; };
  const undo = () => { const previous = historyRef.current.pop(); if (!previous) return; futureRef.current.push({ pages: structuredClone(pages), rows: structuredClone(rows) }); setPages(previous.pages); setRows(previous.rows); setSaved(false); };
  const redo = () => { const next = futureRef.current.pop(); if (!next) return; historyRef.current.push({ pages: structuredClone(pages), rows: structuredClone(rows) }); setPages(next.pages); setRows(next.rows); setSaved(false); };

  useEffect(() => {
    const stored = localStorage.getItem("printmix-document");
    if (!stored) return;
    try {
      const project = JSON.parse(stored) as { documentName?: string; pages?: Page[]; rows?: string[][] };
      if (project.documentName) setDocumentName(project.documentName);
      if (Array.isArray(project.pages) && project.pages.length > 0) setPages(project.pages);
      if (Array.isArray(project.rows)) setRows(project.rows);
      if (Array.isArray((project as { objects?: CanvasObject[] }).objects)) { const restored = (project as { objects: CanvasObject[] }).objects; setCanvasObjects(restored); objectIdRef.current = Math.max(0, ...restored.map((item) => item.id)) + 1; }
    } catch (error) {
      console.warn("Could not restore the saved PrintMix project:", error);
    }
  }, []);

  const currentPage = pages.find((page) => page.id === activePage) ?? pages[0];

  const addCanvasObject = (type: CanvasObject["type"]) => {
    const id = objectIdRef.current++;
    setCanvasObjects((items) => [...items, { id, type, text: type === "text" ? "Double-click to edit text" : "", x: 82 + (items.length % 4) * 24, y: 170 + (items.length % 5) * 26, width: type === "text" ? 220 : 150, height: type === "text" ? 48 : 100, background: type === "shape" ? "#e9eaff" : "transparent", color: "#303643", fontSize: 18 }]);
    setSelectedObject(id); setSaved(false);
  };
  const duplicateSelected = () => {
    const original = canvasObjects.find((item) => item.id === selectedObject); if (!original) return;
    const id = objectIdRef.current++; setCanvasObjects((items) => [...items, { ...original, id, x: original.x + 18, y: original.y + 18 }]); setSelectedObject(id); setSaved(false);
  };
  useEffect(() => {
    const move = (event: PointerEvent) => {
      const drag = dragRef.current; if (!drag) return;
      const dx = (event.clientX - drag.startX) / (zoom / 100); const dy = (event.clientY - drag.startY) / (zoom / 100);
      setCanvasObjects((items) => items.map((item) => item.id !== drag.id ? item : drag.mode === "move" ? { ...item, x: Math.max(0, drag.x + dx), y: Math.max(0, drag.y + dy) } : { ...item, width: Math.max(36, drag.width + dx), height: Math.max(28, drag.height + dy) }));
    };
    const stop = () => { if (dragRef.current) { dragRef.current = null; setSaved(false); } };
    const keys = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null; if (target?.isContentEditable || target?.tagName === "INPUT" || target?.tagName === "TEXTAREA") return;
      if ((event.key === "Delete" || event.key === "Backspace") && selectedObject !== null) { setCanvasObjects((items) => items.filter((item) => item.id !== selectedObject)); setSelectedObject(null); setSaved(false); }
      else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "d") { event.preventDefault(); duplicateSelected(); }
      else if (selectedObject !== null && event.key.startsWith("Arrow")) { event.preventDefault(); const step = event.shiftKey ? 10 : 1; setCanvasObjects((items) => items.map((item) => item.id !== selectedObject ? item : ({ ...item, x: Math.max(0, item.x + (event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0)), y: Math.max(0, item.y + (event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0)) }))); setSaved(false); }
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", stop); window.addEventListener("keydown", keys);
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", stop); window.removeEventListener("keydown", keys); };
  }, [zoom, selectedObject, canvasObjects]);

  const updateRowCell = (rowIndex: number, colIndex: number, value: string) => {
    recordHistory();
    setRows((previous) => previous.map((row, index) =>
      index === rowIndex ? row.map((cell, column) => column === colIndex ? value : cell) : row
    ));
    setSaved(false);
  };

  const addPage = () => {
    recordHistory();
    const id = Math.max(...pages.map((page) => page.id)) + 1;
    setPages([...pages, { id, name: `Page ${id}`, title: "New page", subtitle: "Add your content here." }]);
    setActivePage(id);
    setSaved(false);
  };

  const updatePage = (field: "title" | "subtitle", value: string) => {
    recordHistory();
    setPages((previous) => previous.map((page) => page.id === activePage ? { ...page, [field]: value } : page));
    setSaved(false);
  };

  const saveLocally = () => {
    localStorage.setItem("printmix-document", JSON.stringify({ documentName, pages, rows, pageImage, pageSize, objects: canvasObjects }));
    setSaved(true);
  };

  const exportProject = () => {
    const payload = JSON.stringify({ app: "PrintMix", version: 1, documentName, pages, rows, pageImage, pageSize, objects: canvasObjects }, null, 2);
    const url = URL.createObjectURL(new Blob([payload], { type: "application/json" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "printmix-project.json";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const addTextBlock = () => {
    updatePage("subtitle", currentPage.subtitle + "  New text block.");
  };

  const addDataRow = () => { recordHistory(); setRows((previous) => [...previous, ["", "", "", "", ""]]); setSaved(false); };
  const removeDataRow = () => { if (rows.length <= 1) return; recordHistory(); setRows((previous) => previous.slice(0, -1)); setSaved(false); };
  const exportCsv = () => { const csv = [["ID","Question","Answer","Difficulty","Topic"], ...rows].map((row) => row.map((cell) => '"' + String(cell).replace(/"/g, '""') + '"').join(",")).join("\r\n"); const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "printmix-data.csv"; anchor.click(); URL.revokeObjectURL(url); };
  const loadImage = (file?: File) => { if (!file) return; if (!file.type.startsWith("image/")) { window.alert("Please choose an image file."); return; } const reader = new FileReader(); reader.onload = () => { setPageImage(String(reader.result)); setSaved(false); }; reader.readAsDataURL(file); };

  const insertPrintMixValue = (token: string) => {
    updatePage("subtitle", `${currentPage.subtitle} ${token}`.trim());
  };

  return (
    <main className="app-shell">
      <header className="titlebar">
        <div className="brand-lockup">
          <div className="brand-mark"><span /><span /><span /></div>
          <span className="brand-name">printmix</span><span className="brand-core">CORE</span>
        </div>
        <div className="titlebar-divider" />
        <div className="document-title">
          <input aria-label="Document name" value={documentName} onChange={(event) => { setDocumentName(event.target.value); setSaved(false); }} />
          <span className="save-state"><span className={saved ? "status-dot" : "status-dot unsaved"} />{saved ? "All changes saved" : "Unsaved changes"}</span>
        </div>
        <div className="titlebar-actions">
          <button className="icon-button" title="Undo" onClick={undo}><Undo2 size={16} /></button>
          <button className="icon-button" title="Redo" onClick={redo}><Redo2 size={16} /></button>
          <button className="share-button" onClick={saveLocally}><Save size={15} /> Save</button>
          <button className="avatar">N</button>
        </div>
      </header>

      <nav className="modebar" aria-label="Unified workspace">
        <div className="unified-label"><LayoutTemplate size={16} /><strong>Unified Studio</strong><span>Design · Data · Print</span></div>
        <div className="modebar-right"><span className="cloud-indicator"><Cloud size={14} /> Local project</span><button className="icon-button" title="Settings"><Settings2 size={17} /></button><button className="icon-button" title="Help"><CircleHelp size={17} /></button></div>
      </nav>

      <section className="ribbon" aria-label="Editor tools">
        <div className="ribbon-tabs">
          {ribbonTabs.map((name) => <button key={name} className={tab === name ? "ribbon-tab selected" : "ribbon-tab"} onClick={() => setTab(name)}>{name}</button>)}
        </div>
        <div className="ribbon-tools">
          {tab === "Home" && <div className="tool-group">
            <button className="tool-button" onClick={addPage}><FilePlus2 size={18}/><span>New page</span></button>
            <button className="tool-button" onClick={saveLocally}><Save size={18}/><span>Save</span></button>
            <button className="tool-button" onClick={exportProject}><Download size={18}/><span>Export project</span></button>
            <button className="tool-button" onClick={undo}><Undo2 size={18}/><span>Undo</span></button>
            <button className="tool-button" onClick={redo}><Redo2 size={18}/><span>Redo</span></button>
          </div>}
          {tab === "Insert" && <div className="tool-group">
            <button className="tool-button" onClick={addTextBlock}><Type size={18}/><span>Text block</span></button>
            <button className="tool-button" onClick={() => setShowDataTable(true)}><Table2 size={18}/><span>Excel table</span></button>
            <button className="tool-button" onClick={() => { setShowPrintMixValues(true); insertPrintMixValue("{{student.name}}"); }}><Sparkles size={18}/><span>PrintMix value</span></button>
            <button className="tool-button" onClick={() => imageInputRef.current?.click()}><Image size={18}/><span>Insert image</span></button><button className="tool-button" onClick={() => addCanvasObject("text")}><Type size={18}/><span>Text box</span></button><button className="tool-button" onClick={() => addCanvasObject("shape")}><Square size={18}/><span>Rectangle</span></button>
            <input ref={imageInputRef} type="file" accept="image/*" hidden onChange={(event) => loadImage(event.target.files?.[0])}/>
          </div>}
          {tab === "Layout" && <div className="tool-group">
            <button className="tool-button" onClick={() => setZoom(Math.max(50, zoom - 5))}><ZoomOut size={18}/><span>Zoom out</span></button>
            <button className="tool-button" onClick={() => setZoom(Math.min(125, zoom + 5))}><ZoomIn size={18}/><span>Zoom in</span></button>
            <button className="tool-button" onClick={() => setShowGrid(!showGrid)}><Grid3X3 size={18}/><span>Toggle grid</span></button>
            <button className="tool-button" onClick={() => setShowGuides(!showGuides)}><Shapes size={18}/><span>Safe guides</span></button>
            <label className="tool-button">Page size<select aria-label="Page size" value={pageSize} onChange={(event) => { setPageSize(event.target.value); setSaved(false); }}><option value="A4">A4</option><option value="A5">A5</option><option value="Letter">Letter</option></select></label>
          </div>}
          {tab === "Design" && <div className="tool-group">
            <button className="tool-button" onClick={() => setTitleBold(!titleBold)}><Bold size={18}/><span>Toggle bold</span></button>
            <button className="tool-button" onClick={() => setTitleAlign(titleAlign === "left" ? "center" : "left")}><AlignCenter size={18}/><span>Align title</span></button>
            <button className="tool-button" onClick={() => setShowPrintMixValues(!showPrintMixValues)}><Sparkles size={18}/><span>Toggle fields</span></button>
            <button className="tool-button" onClick={() => setShowDataTable(!showDataTable)}><Table2 size={18}/><span>Toggle table</span></button>
          </div>}
          {tab === "Data" && <div className="tool-group">
            <button className="tool-button" onClick={addDataRow}><Plus size={18}/><span>Add row</span></button>
            <button className="tool-button" onClick={removeDataRow} disabled={rows.length <= 1}><Undo2 size={18}/><span>Remove row</span></button>
            <button className="tool-button" onClick={() => setShowDataTable(true)}><Table2 size={18}/><span>Show table</span></button>
            <button className="tool-button" onClick={exportCsv}><Download size={18}/><span>Export CSV</span></button>
          </div>}
          {tab === "Print" && <div className="tool-group">
            <button className="tool-button" onClick={() => window.print()}><Download size={18}/><span>Print / PDF</span></button>
            <button className="tool-button" onClick={exportProject}><Save size={18}/><span>Export project</span></button>
            <button className="tool-button" onClick={() => { setShowGuides(true); window.print(); }}><Check size={18}/><span>Print with guides</span></button>
          </div>}
        </div>
      </section>

      <div className="workspace">
        <aside className="left-sidebar">
          <div className="sidebar-heading"><span>PAGES</span><button className="mini-icon" onClick={addPage}><Plus size={16} /></button></div>
          <div className="page-list">
            {pages.map((page, index) => <button key={page.id} className={activePage === page.id ? "page-card selected" : "page-card"} onClick={() => setActivePage(page.id)}>
              <span className="page-number">{String(index + 1).padStart(2, "0")}</span>
              <span className="page-thumb"><span className="thumb-line strong" /><span className="thumb-line" /><span className="thumb-line short" /><span className="thumb-box" /></span>
              <span className="page-name">{page.name}</span>
            </button>)}
            <button className="add-page" onClick={addPage}><Plus size={15} /> Add page</button>
          </div>
          <div className="sidebar-bottom"><button className="sidebar-link" onClick={() => { setTab("Design"); setShowGuides(true); }}><LayoutTemplate size={15} /> Templates / guides</button><button className="sidebar-link" onClick={() => { setTab("Insert"); imageInputRef.current?.click(); }}><Clipboard size={15} /> Assets / images</button></div>
        </aside>

        <section className="editor-area">
          <div className="canvas-toolbar">
            <div className="breadcrumb"><span>My projects</span><span className="crumb-slash">/</span><strong>{documentName}</strong></div>
            <div className="canvas-actions"><button className="canvas-action active-tool"><MousePointer2 size={15} /> Select</button><button className="canvas-action" onClick={duplicateSelected} disabled={selectedObject === null}><Copy size={14} /> Duplicate</button><button className="canvas-action" onClick={() => { setCanvasObjects((items) => items.filter((item) => item.id !== selectedObject)); setSelectedObject(null); setSaved(false); }} disabled={selectedObject === null}><Trash2 size={14} /> Delete</button><span className="canvas-divider" /><button className="icon-button" onClick={() => setZoom(Math.max(50, zoom - 5))}><ZoomOut size={16} /></button><span className="zoom-label">{zoom}%</span><button className="icon-button" onClick={() => setZoom(Math.min(125, zoom + 5))}><ZoomIn size={16} /></button></div>
          </div>

            <div className={showGrid ? "canvas-stage show-grid" : "canvas-stage"}>
              <div className="stage-ruler"><span>0</span><span>50</span><span>100</span><span>150 mm</span><span>200</span></div>
              <article className={showGuides ? "document-page with-guides" : "document-page"} style={{ transform: `scale(${zoom / 100})` }}>
                <div className="page-topline"><span>PRINTMIX LEARNING SERIES</span><span>MATHEMATICS · 01</span></div>
                <div className="worksheet-content">
                  <div className="worksheet-kicker">PRACTICE WORKSHEET</div>
                  <h1 style={{ fontWeight: titleBold ? 800 : 500, textAlign: titleAlign }} contentEditable suppressContentEditableWarning onBlur={(event) => updatePage("title", event.currentTarget.textContent ?? "")}>{currentPage.title}</h1>
                  <p className="worksheet-subtitle" contentEditable suppressContentEditableWarning onBlur={(event) => updatePage("subtitle", event.currentTarget.textContent ?? "")}>{currentPage.subtitle}</p>
                  {pageImage && <img className="inserted-page-image" src={pageImage} alt="Inserted page content" />}
                  <div className="student-fields"><span>Name <i /></span><span>Date <i /></span><span>Class <i /></span></div>
                  <div className="worksheet-section-title"><span>01</span><strong>Warm-up</strong><small>Complete each question.</small></div>
                  <div className="question-list">
                    {rows.slice(0, 4).map((row, index) => <div className="question-row" key={index}><span className="question-number">{index + 1}.</span><span className="question-text">{row[1] || "Write a question here"}</span><span className="answer-line" /></div>)}
                  </div>
                  {showDataTable && <section className="embedded-data-table"><div className="embedded-table-heading"><strong><Grid3X3 size={13} /> Linked Excel table</strong><span>Live data · {rows.length} rows</span></div><table><thead><tr>{["ID","Question","Answer","Difficulty","Topic"].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{rows.slice(0, 5).map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, colIndex) => <td key={colIndex}><input aria-label={`Embedded table row ${rowIndex + 1} ${["ID","Question","Answer","Difficulty","Topic"][colIndex]}`} value={cell} onChange={(event) => updateRowCell(rowIndex, colIndex, event.target.value)} /></td>)}</tr>)}</tbody></table><div className="embedded-table-footer">Edit cells here — this table is connected to your worksheet data.</div></section>}
                  {showPrintMixValues && <div className="printmix-value-strip"><strong><Sparkles size={13} /> PrintMix fields</strong><span contentEditable suppressContentEditableWarning>{"{{student.name}}"}</span><span>{"{{print.page}}"}</span><span>{"{{data.count}}"}</span><button onClick={() => insertPrintMixValue("{{print.date}}")}>+ Insert date</button></div>}
                  <div className="worksheet-note"><Sparkles size={14} /><span>Take your time. Show your thinking.</span></div>
                </div>
                <footer className="page-footer"><span>PRINTMIX CORE</span><span>PAGE {pages.findIndex((page) => page.id === activePage) + 1}</span></footer>
                {canvasObjects.map((item) => <div key={item.id} className={"canvas-object " + (selectedObject === item.id ? "is-selected " : "") + (item.type === "shape" ? "shape-object" : "text-object")}
                  style={{ left: item.x, top: item.y, width: item.width, height: item.height, background: item.background, color: item.color, fontSize: item.fontSize }}
                  onPointerDown={(event) => { if ((event.target as HTMLElement).dataset.resize) return; event.stopPropagation(); event.preventDefault(); setSelectedObject(item.id); dragRef.current = { id: item.id, mode: "move", startX: event.clientX, startY: event.clientY, x: item.x, y: item.y, width: item.width, height: item.height }; }}
                  onDoubleClick={() => { if (item.type === "text") { const value = window.prompt("Edit text", item.text); if (value !== null) { setCanvasObjects((items) => items.map((entry) => entry.id === item.id ? { ...entry, text: value } : entry)); setSaved(false); } } }}>
                  {item.type === "text" ? item.text : <span className="shape-label">Shape</span>}
                  {selectedObject === item.id && <button className="resize-handle" data-resize="true" aria-label="Resize element" onPointerDown={(event) => { event.stopPropagation(); event.preventDefault(); dragRef.current = { id: item.id, mode: "resize", startX: event.clientX, startY: event.clientY, x: item.x, y: item.y, width: item.width, height: item.height }; }} />}</div>)}
                {showGuides && <div className="safe-guide">SAFE AREA</div>}
              </article>
            </div>
        </section>

        <aside className="right-sidebar">
          <div className="inspector-header"><span>PROPERTIES</span><button className="mini-icon"><PanelLeftClose size={16} /></button></div>
          {selectedObject !== null && <div className="inspector-section"><div className="section-title">Selected element <ChevronDown size={14} /></div><p className="selection-help">Drag to move · drag the bottom-right handle to resize · double-click text to edit.</p><button className="tool-button" onClick={duplicateSelected}><Copy size={16}/> Duplicate element</button><button className="tool-button" onClick={() => { setCanvasObjects((items) => items.filter((item) => item.id !== selectedObject)); setSelectedObject(null); setSaved(false); }}><Trash2 size={16}/> Delete element</button></div>}<div className="inspector-section"><div className="section-title">Page setup <ChevronDown size={14} /></div><label className="field-label">Page size<select value={pageSize} onChange={(event) => { setPageSize(event.target.value); setSaved(false); }}><option value="A4">A4 · 210 × 297 mm</option><option value="A5">A5 · 148 × 210 mm</option><option value="Letter">Letter · 8.5 × 11 in</option></select></label><div className="field-grid"><label className="field-label">Width<input value="210 mm" readOnly /></label><label className="field-label">Height<input value="297 mm" readOnly /></label></div></div>
          <div className="inspector-section"><div className="section-title">Appearance <ChevronDown size={14} /></div><div className="color-row"><span className="color-swatch" /><span>Paper background</span><button className="mini-icon"><ChevronDown size={14} /></button></div><div className="color-row"><span className="color-swatch accent" /><span>Accent color</span><button className="mini-icon"><ChevronDown size={14} /></button></div></div>
          <div className="inspector-section"><div className="section-title">Connected content <ChevronDown size={14} /></div><label className="toggle-row"><span>Show linked Excel table</span><input type="checkbox" checked={showDataTable} onChange={(event) => setShowDataTable(event.target.checked)} /></label><label className="toggle-row"><span>Show PrintMix fields</span><input type="checkbox" checked={showPrintMixValues} onChange={(event) => setShowPrintMixValues(event.target.checked)} /></label></div>
          <div className="inspector-section"><div className="section-title">Layout options <ChevronDown size={14} /></div><label className="toggle-row"><span>Show grid</span><input type="checkbox" checked={showGrid} onChange={(event) => setShowGrid(event.target.checked)} /></label><label className="toggle-row"><span>Show safe guides</span><input type="checkbox" checked={showGuides} onChange={(event) => setShowGuides(event.target.checked)} /></label></div>
          <div className="inspector-tip"><Sparkles size={16} /><div><strong>Print-ready by design</strong><p>Keep important content inside the safe area to avoid trimming.</p></div></div>
        </aside>
      </div>

      <footer className="statusbar"><div className="status-left"><span><Check size={13} /> Ready</span><span>Page {pages.findIndex((page) => page.id === activePage) + 1} of {pages.length}</span><span>{rows.length} linked data rows</span><span>{showGrid ? "Grid on" : "Grid off"}</span></div><div className="status-right"><span>English (US)</span><span className="status-divider" /><span>{zoom}%</span><div className="zoom-track"><span style={{ width: `${zoom}%` }} /></div></div></footer>
    </main>
  );
}

export default App;