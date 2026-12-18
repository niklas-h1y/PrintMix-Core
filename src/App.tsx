import { useEffect, useMemo, useState } from "react";
import {
  AlignCenter, AlignLeft, ArrowLeft, ArrowRight, Bold, Check, ChevronDown,
  CircleHelp, Clipboard, Cloud, Download, FilePlus2, Grid3X3, Image,
  LayoutTemplate, MoreHorizontal, MousePointer2, Palette, PanelLeftClose,
  Plus, Printer, Redo2, Save, Settings2, Shapes, Sparkles, Table2, Type,
  Underline, Undo2, ZoomIn, ZoomOut
} from "lucide-react";

type Mode = "design" | "data" | "print";
type RibbonTab = "Home" | "Insert" | "Layout" | "Design" | "Data" | "Print";
type Page = { id: number; name: string; title: string; subtitle: string };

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
  const [mode, setMode] = useState<Mode>("design");
  const [tab, setTab] = useState<RibbonTab>("Home");
  const [pages, setPages] = useState(initialPages);
  const [activePage, setActivePage] = useState(1);
  const [documentName, setDocumentName] = useState("Fractions worksheet");
  const [zoom, setZoom] = useState(85);
  const [selectedCell, setSelectedCell] = useState("B2");
  const [saved, setSaved] = useState(true);
  const [showGrid, setShowGrid] = useState(true);
  const [showGuides, setShowGuides] = useState(false);
  const [rows, setRows] = useState(sampleRows);
  const [showDataTable, setShowDataTable] = useState(true);
  const [showPrintMixValues, setShowPrintMixValues] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("printmix-document");
    if (!stored) return;
    try {
      const project = JSON.parse(stored) as { documentName?: string; pages?: Page[]; rows?: string[][] };
      if (project.documentName) setDocumentName(project.documentName);
      if (Array.isArray(project.pages) && project.pages.length > 0) setPages(project.pages);
      if (Array.isArray(project.rows)) setRows(project.rows);
    } catch (error) {
      console.warn("Could not restore the saved PrintMix project:", error);
    }
  }, []);

  const currentPage = pages.find((page) => page.id === activePage) ?? pages[0];

  const formulaValue = useMemo(() => {
    const match = selectedCell.match(/^([A-Z]+)(\d+)$/);
    if (!match) return "";
    const col = match[1].charCodeAt(0) - 65;
    const row = Number(match[2]) - 2;
    return rows[row]?.[col] ?? "";
  }, [selectedCell, rows]);

  const updateRowCell = (rowIndex: number, colIndex: number, value: string) => {
    setRows((previous) => previous.map((row, index) =>
      index === rowIndex ? row.map((cell, column) => column === colIndex ? value : cell) : row
    ));
    setSaved(false);
  };

  const addPage = () => {
    const id = Math.max(...pages.map((page) => page.id)) + 1;
    setPages([...pages, { id, name: `Page ${id}`, title: "New page", subtitle: "Add your content here." }]);
    setActivePage(id);
    setSaved(false);
  };

  const updatePage = (field: "title" | "subtitle", value: string) => {
    setPages((previous) => previous.map((page) => page.id === activePage ? { ...page, [field]: value } : page));
    setSaved(false);
  };

  const saveLocally = () => {
    localStorage.setItem("printmix-document", JSON.stringify({ documentName, pages, rows }));
    setSaved(true);
  };

  const exportProject = () => {
    const payload = JSON.stringify({ app: "PrintMix", version: 1, documentName, pages, rows }, null, 2);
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
          <button className="icon-button" title="Undo"><Undo2 size={16} /></button>
          <button className="icon-button" title="Redo"><Redo2 size={16} /></button>
          <button className="share-button" onClick={saveLocally}><Save size={15} /> Save</button>
          <button className="avatar">N</button>
        </div>
      </header>

      <nav className="modebar" aria-label="Workspace modes">
        <div className="mode-tabs">
          <button className={mode === "design" ? "mode-tab active" : "mode-tab"} onClick={() => { setMode("design"); setTab("Home"); }}><LayoutTemplate size={16} /> Design Studio</button>
          <button className={mode === "data" ? "mode-tab active" : "mode-tab"} onClick={() => { setMode("data"); setTab("Data"); }}><Grid3X3 size={16} /> Data Studio</button>
          <button className={mode === "print" ? "mode-tab active" : "mode-tab"} onClick={() => { setMode("print"); setTab("Print"); }}><Printer size={16} /> Print Studio</button>
        </div>
        <div className="modebar-right"><span className="cloud-indicator"><Cloud size={14} /> Local project</span><button className="icon-button" title="Settings"><Settings2 size={17} /></button><button className="icon-button" title="Help"><CircleHelp size={17} /></button></div>
      </nav>

      <section className="ribbon" aria-label="Editor tools">
        <div className="ribbon-tabs">
          {ribbonTabs.map((name) => <button key={name} className={tab === name ? "ribbon-tab selected" : "ribbon-tab"} onClick={() => setTab(name)}>{name}</button>)}
        </div>
        <div className="ribbon-tools">
          <div className="tool-group">
            <button className="tool-button" onClick={addPage}><FilePlus2 size={18} /><span>New page</span></button>
            <button className="tool-button" onClick={saveLocally}><Save size={18} /><span>Save</span></button>
            <button className="tool-button" onClick={exportProject}><Download size={18} /><span>Export</span></button>
          </div>
          <div className="tool-separator" />
          <div className="tool-group">
            <button className="tool-button" onClick={addTextBlock}><Type size={18} /><span>Text</span></button>
            <button className="tool-button" onClick={() => setShowDataTable(!showDataTable)}><Table2 size={18} /><span>{showDataTable ? "Hide table" : "Excel table"}</span></button>\n            <button className="tool-button" onClick={() => insertPrintMixValue("{{student.name}}")}><Sparkles size={18} /><span>PrintMix value</span></button>
            <button className="tool-button" onClick={() => setShowGuides(!showGuides)}><Shapes size={18} /><span>Guides</span></button>
            <button className="tool-button" onClick={() => setTab("Insert")}><Image size={18} /><span>Image</span></button>
          </div>
          <div className="tool-separator" />
          <div className="tool-group compact-tools">
            <button className="tool-button" title="Bold"><Bold size={17} /></button>
            <button className="tool-button" title="Underline"><Underline size={17} /></button>
            <button className="tool-button" title="Align left"><AlignLeft size={17} /></button>
            <button className="tool-button" title="Align center"><AlignCenter size={17} /></button>
            <button className="tool-button" title="Color"><Palette size={17} /></button>
          </div>
          <div className="ribbon-spacer" />
          <button className="more-tools"><MoreHorizontal size={19} /></button>
        </div>
      </section>

      <div className="workspace">
        <aside className="left-sidebar">
          <div className="sidebar-heading"><span>{mode === "data" ? "WORKBOOK" : "PAGES"}</span><button className="mini-icon" onClick={addPage}><Plus size={16} /></button></div>
          {mode === "data" ? (
            <div className="sheet-list"><button className="sheet-item selected"><Grid3X3 size={15} /> Questions <MoreHorizontal size={15} /></button><button className="sheet-item"><Grid3X3 size={15} /> Answer key</button><button className="sheet-item"><Plus size={15} /> Add sheet</button></div>
          ) : (
            <div className="page-list">
              {pages.map((page, index) => <button key={page.id} className={activePage === page.id ? "page-card selected" : "page-card"} onClick={() => setActivePage(page.id)}>
                <span className="page-number">{String(index + 1).padStart(2, "0")}</span>
                <span className="page-thumb"><span className="thumb-line strong" /><span className="thumb-line" /><span className="thumb-line short" /><span className="thumb-box" /></span>
                <span className="page-name">{page.name}</span>
              </button>)}
              <button className="add-page" onClick={addPage}><Plus size={15} /> Add page</button>
            </div>
          )}
          <div className="sidebar-bottom"><button className="sidebar-link"><LayoutTemplate size={15} /> Templates</button><button className="sidebar-link"><Clipboard size={15} /> Assets</button></div>
        </aside>

        <section className="editor-area">
          <div className="canvas-toolbar">
            <div className="breadcrumb"><span>My projects</span><span className="crumb-slash">/</span><strong>{documentName}</strong></div>
            <div className="canvas-actions"><button className="canvas-action"><MousePointer2 size={15} /> Select</button><button className="canvas-action"><ArrowLeft size={15} /><ArrowRight size={15} /></button><span className="canvas-divider" /><button className="icon-button" onClick={() => setZoom(Math.max(50, zoom - 5))}><ZoomOut size={16} /></button><span className="zoom-label">{zoom}%</span><button className="icon-button" onClick={() => setZoom(Math.min(125, zoom + 5))}><ZoomIn size={16} /></button></div>
          </div>

          {mode === "data" ? (
            <div className="data-workspace">
              <div className="sheet-heading"><div><span className="eyebrow">DATA STUDIO / QUESTIONS</span><h1>Question bank</h1><p>Organize your content, then connect it to your printable pages.</p></div><button className="primary-button" onClick={() => setRows([...rows, ["", "", "", "Easy", ""]])}><Plus size={15} /> Add row</button></div>
              <div className="formula-bar"><span className="cell-reference">{selectedCell}</span><span className="fx">fx</span><input aria-label="Selected cell value" value={formulaValue} onChange={(event) => {
                const match = selectedCell.match(/^([A-Z]+)(\d+)$/); if (!match) return;
                const col = match[1].charCodeAt(0) - 65; const row = Number(match[2]) - 2;
                if (row >= 0 && row < rows.length && col >= 0 && col < 5) updateRowCell(row, col, event.target.value);
              }} /></div>
              <div className="spreadsheet-wrap"><table className="spreadsheet"><thead><tr><th className="row-head">#</th>{["ID", "Question", "Answer", "Difficulty", "Topic"].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{rows.map((row, rowIndex) => <tr key={rowIndex}><td className="row-head">{rowIndex + 1}</td>{row.map((cell, colIndex) => {
                const ref = `${String.fromCharCode(65 + colIndex)}${rowIndex + 2}`;
                return <td key={colIndex}><input aria-label={`Cell ${ref}`} className={selectedCell === ref ? "cell-input active-cell" : "cell-input"} value={cell} onFocus={() => setSelectedCell(ref)} onChange={(event) => updateRowCell(rowIndex, colIndex, event.target.value)} /></td>;
              })}</tr>)}</tbody></table></div>
              <div className="sheet-status"><span>{rows.length} records</span><span>All changes stay in this project</span></div>
            </div>
          ) : (
            <div className={mode === "print" ? "canvas-stage print-stage" : "canvas-stage"}>
              <div className="stage-ruler"><span>0</span><span>50</span><span>100</span><span>150 mm</span><span>200</span></div>
              <article className={showGuides ? "document-page with-guides" : "document-page"} style={{ transform: `scale(${zoom / 100})` }}>
                <div className="page-topline"><span>PRINTMIX LEARNING SERIES</span><span>MATHEMATICS · 01</span></div>
                <div className="worksheet-content">
                  <div className="worksheet-kicker">PRACTICE WORKSHEET</div>
                  <h1 contentEditable suppressContentEditableWarning onBlur={(event) => updatePage("title", event.currentTarget.textContent ?? "")}>{currentPage.title}</h1>
                  <p className="worksheet-subtitle" contentEditable suppressContentEditableWarning onBlur={(event) => updatePage("subtitle", event.currentTarget.textContent ?? "")}>{currentPage.subtitle}</p>
                  <div className="student-fields"><span>Name <i /></span><span>Date <i /></span><span>Class <i /></span></div>
                  <div className="worksheet-section-title"><span>01</span><strong>Warm-up</strong><small>Complete each question.</small></div>
                  <div className="question-list">
                    {rows.slice(0, 4).map((row, index) => <div className="question-row" key={index}><span className="question-number">{index + 1}.</span><span className="question-text">{row[1] || "Write a question here"}</span><span className="answer-line" /></div>)}
                  </div>
                  {showDataTable && <section className="embedded-data-table"><div className="embedded-table-heading"><strong><Grid3X3 size={13} /> Linked Excel table</strong><span>Live data · {rows.length} rows</span></div><table><thead><tr>{["ID","Question","Answer","Difficulty","Topic"].map((heading) => <th key={heading}>{heading}</th>)}</tr></thead><tbody>{rows.slice(0, 5).map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, colIndex) => <td key={colIndex}><input aria-label={`Embedded table row ${rowIndex + 1} ${["ID","Question","Answer","Difficulty","Topic"][colIndex]}`} value={cell} onChange={(event) => updateRowCell(rowIndex, colIndex, event.target.value)} /></td>)}</tr>)}</tbody></table><div className="embedded-table-footer">Edit cells here or in the Data tab — both views update the same data.</div></section>}\n                  {showPrintMixValues && <div className="printmix-value-strip"><strong><Sparkles size={13} /> PrintMix fields</strong><span contentEditable suppressContentEditableWarning>{"{{student.name}}"}</span><span>{"{{print.page}}"}</span><span>{"{{data.count}}"}</span><button onClick={() => insertPrintMixValue("{{print.date}}")}>+ Insert date</button></div>}\n                  <div className="worksheet-note"><Sparkles size={14} /><span>Take your time. Show your thinking.</span></div>
                </div>
                <footer className="page-footer"><span>PRINTMIX CORE</span><span>PAGE {pages.findIndex((page) => page.id === activePage) + 1}</span></footer>
                {showGuides && <div className="safe-guide">SAFE AREA</div>}
              </article>
              {mode === "print" && <div className="print-inspector"><div className="inspector-title">Print setup</div><label>Paper size<select defaultValue="A4"><option>A4</option><option>Letter</option><option>A5</option></select></label><label>Orientation<select defaultValue="Portrait"><option>Portrait</option><option>Landscape</option></select></label><label>Margins<select defaultValue="Normal"><option>Normal</option><option>Narrow</option><option>Wide</option></select></label><div className="print-check"><Check size={14} /> Layout ready for preview</div><button className="primary-button full-width" onClick={() => window.print()}><Printer size={15} /> Print document</button></div>}
            </div>
          )}
        </section>

        <aside className="right-sidebar">
          <div className="inspector-header"><span>PROPERTIES</span><button className="mini-icon"><PanelLeftClose size={16} /></button></div>
          <div className="inspector-section"><div className="section-title">Page setup <ChevronDown size={14} /></div><label className="field-label">Page size<select defaultValue="A4"><option>A4 · 210 × 297 mm</option><option>A5 · 148 × 210 mm</option><option>Letter · 8.5 × 11 in</option></select></label><div className="field-grid"><label className="field-label">Width<input value="210 mm" readOnly /></label><label className="field-label">Height<input value="297 mm" readOnly /></label></div></div>
          <div className="inspector-section"><div className="section-title">Appearance <ChevronDown size={14} /></div><div className="color-row"><span className="color-swatch" /><span>Paper background</span><button className="mini-icon"><ChevronDown size={14} /></button></div><div className="color-row"><span className="color-swatch accent" /><span>Accent color</span><button className="mini-icon"><ChevronDown size={14} /></button></div></div>
          <div className="inspector-section"><div className="section-title">Connected content <ChevronDown size={14} /></div><label className="toggle-row"><span>Show linked Excel table</span><input type="checkbox" checked={showDataTable} onChange={(event) => setShowDataTable(event.target.checked)} /></label><label className="toggle-row"><span>Show PrintMix fields</span><input type="checkbox" checked={showPrintMixValues} onChange={(event) => setShowPrintMixValues(event.target.checked)} /></label></div>\n          <div className="inspector-section"><div className="section-title">Layout options <ChevronDown size={14} /></div><label className="toggle-row"><span>Show grid</span><input type="checkbox" checked={showGrid} onChange={(event) => setShowGrid(event.target.checked)} /></label><label className="toggle-row"><span>Show safe guides</span><input type="checkbox" checked={showGuides} onChange={(event) => setShowGuides(event.target.checked)} /></label></div>
          <div className="inspector-tip"><Sparkles size={16} /><div><strong>Print-ready by design</strong><p>Keep important content inside the safe area to avoid trimming.</p></div></div>
        </aside>
      </div>

      <footer className="statusbar"><div className="status-left"><span><Check size={13} /> Ready</span><span>Page {pages.findIndex((page) => page.id === activePage) + 1} of {pages.length}</span><span>{rows.length} linked data rows</span><span>{showGrid ? "Grid on" : "Grid off"}</span></div><div className="status-right"><span>English (US)</span><span className="status-divider" /><span>{zoom}%</span><div className="zoom-track"><span style={{ width: `${zoom}%` }} /></div></div></footer>
    </main>
  );
}

export default App;