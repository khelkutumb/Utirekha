import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import QRCode from "qrcode";
import type { ToolDefinition } from "./data";
import { Check, Copy, Download, RefreshCw, RotateCcw, Shuffle, Sparkles } from "lucide-react";

function copyText(value: string) {
  if (!value) return;
  if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(value).catch(() => fallbackCopy(value));
  else fallbackCopy(value);
}
function fallbackCopy(value: string) {
  const el = document.createElement("textarea"); el.value = value; el.style.position = "fixed"; el.style.opacity = "0";
  document.body.appendChild(el); el.select(); document.execCommand("copy"); el.remove();
}
function downloadText(name: string, text: string, type = "text/plain;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}
function CopyAction({ value, label = "Copy" }: { value: string; label?: string }) {
  const [done, setDone] = useState(false);
  return <button className="button button-quiet button-small" type="button" onClick={() => { copyText(value); setDone(true); window.setTimeout(() => setDone(false), 1300); }}>{done ? <Check size={14} /> : <Copy size={14} />} {done ? "Copied" : label}</button>;
}
function DownloadAction({ value, name, mime }: { value: string; name: string; mime?: string }) {
  return <button className="button button-quiet button-small" type="button" disabled={!value} onClick={() => downloadText(name, value, mime)}><Download size={14} /> Download</button>;
}
function Panel({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return <section className="tool-panel"><div className="tool-panel-heading"><div><h3>{title}</h3>{description && <p>{description}</p>}</div></div>{children}</section>;
}
function TextArea({ label, value, onChange, placeholder, rows = 6 }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return <label className="field"><span className="field-label">{label}</span><textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} spellCheck={false} /></label>;
}
function Input({ label, value, onChange, type = "text", min, max }: { label: string; value: string | number; onChange: (v: string) => void; type?: string; min?: number; max?: number }) {
  return <label className="field"><span className="field-label">{label}</span><input type={type} value={value} min={min} max={max} onChange={(e) => onChange(e.target.value)} /></label>;
}
function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return <label className="field"><span className="field-label">{label}</span><select value={value} onChange={(e) => onChange(e.target.value)}>{options.map((v) => <option key={v} value={v}>{v}</option>)}</select></label>;
}
function Actions({ children }: { children: ReactNode }) { return <div className="tool-actions">{children}</div>; }
function Notice({ children, error = false }: { children: ReactNode; error?: boolean }) { return <div className={error ? "notice notice-error" : "notice"}>{children}</div>; }
function Output({ value, empty = "Your result will appear here." }: { value: string; empty?: string }) {
  return <div className="output-box"><pre>{value || empty}</pre>{value && <div className="output-tools"><CopyAction value={value} /><DownloadAction value={value} name="utirekha-result.txt" /></div>}</div>;
}
function shuffled<T,>(values: T[]): T[] {
  const copy = [...values];
  for (let i = copy.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [copy[i], copy[j]] = [copy[j], copy[i]]; }
  return copy;
}
function cleanLines(value: string) { return value.split(/\r?\n/).map((v) => v.trim()).filter(Boolean); }
function secureInt(max: number) {
  if (max < 1 || !Number.isSafeInteger(max)) throw new Error("Invalid range.");
  const limit = 0x100000000 - (0x100000000 % max); const a = new Uint32Array(1);
  do { crypto.getRandomValues(a); } while (a[0] >= limit);
  return a[0] % max;
}
function CaseText(value: string, mode: string) {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (mode === "upper") return value.toUpperCase();
  if (mode === "lower") return value.toLowerCase();
  if (mode === "title") {
    const small = ["a", "an", "the", "and", "but", "or", "for", "nor", "on", "in", "at", "to", "from", "by", "of"];
    return words.map((w, i) => i > 0 && i < words.length - 1 && small.includes(w.toLowerCase()) ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
  }
  if (mode === "sentence") return value.toLowerCase().replace(/(^\s*\p{L}|[.!?]\s+\p{L})/gu, (m) => m.toUpperCase());
  const tokens = words.map((w) => w.replace(/[^\p{L}\p{N}]/gu, "")).filter(Boolean);
  if (mode === "camel") return tokens.map((w, i) => i ? w[0].toUpperCase() + w.slice(1).toLowerCase() : w.toLowerCase()).join("");
  if (mode === "pascal") return tokens.map((w) => w[0].toUpperCase() + w.slice(1).toLowerCase()).join("");
  if (mode === "snake") return tokens.map((w) => w.toLowerCase()).join("_");
  if (mode === "kebab") return tokens.map((w) => w.toLowerCase()).join("-");
  return value;
}
function Workspace({ tool }: { tool: ToolDefinition }) {
  switch (tool.id) {
    case "random-team-generator": return <RandomTeams />;
    case "random-name-picker": return <NamePicker />;
    case "random-number-generator": return <RandomNumbers />;
    case "coin-flip": return <CoinFlip />;
    case "dice-roller": return <DiceRoller />;
    case "random-wheel": return <RandomWheel />;
    case "uuid-generator": return <UUIDGenerator />;
    case "uuid-validator": return <UUIDValidator />;
    case "json-formatter": return <JSONUtility format />;
    case "json-validator": return <JSONUtility format={false} />;
    case "json-to-csv": return <JSONCSV />;
    case "text-encoder-decoder": return <Encoder />;
    case "password-generator": return <PasswordGenerator />;
    case "password-strength-checker": return <PasswordChecker />;
    case "word-counter": return <Counter kind="word" />;
    case "character-counter": return <Counter kind="character" />;
    case "sentence-counter": return <Counter kind="sentence" />;
    case "case-converter": return <CaseConverter />;
    case "uppercase-converter": return <SimpleCase mode="upper" />;
    case "lowercase-converter": return <SimpleCase mode="lower" />;
    case "title-case-converter": return <SimpleCase mode="title" />;
    case "remove-duplicate-lines": return <DuplicateLines />;
    case "remove-extra-spaces": return <ExtraSpaces />;
    case "text-reverser": return <ReverseText />;
    case "line-sorter": return <LineSorter />;
    case "text-comparison": return <TextCompare />;
    case "lorem-ipsum-generator": return <LoremGenerator />;
    case "random-date-generator": return <RandomDates />;
    case "random-color-generator": return <RandomColor />;
    case "qr-code-generator": return <QRGenerator />;
    case "hash-generator": return <HashGenerator />;
    case "timestamp-converter": return <TimestampConverter />;
    case "stopwatch": return <Stopwatch />;
    case "countdown-timer": return <Countdown />;
    default: return <Notice error>This tool is not available.</Notice>;
  }
}

function RandomTeams() {
  const [names, setNames] = useState(""); const [count, setCount] = useState("2"); const [teams, setTeams] = useState<string[][]>([]); const [error, setError] = useState("");
  const generate = () => {
    const people = cleanLines(names); const n = Number(count);
    if (people.length < 2 || !Number.isInteger(n) || n < 1 || n > people.length) { setError("Add at least two names and choose a team count from 1 to the number of participants."); setTeams([]); return; }
    const result = Array.from({ length: n }, () => [] as string[]);
    shuffled(people).forEach((person, i) => result[i % n].push(person)); setTeams(result); setError("");
  };
  const result = teams.map((team, i) => "Team " + (i + 1) + "\n" + team.map((p) => "• " + p).join("\n")).join("\n\n");
  return <div className="workspace-grid"><Panel title="Participants" description="Enter one participant per line."><TextArea label="Names" value={names} onChange={setNames} rows={8} placeholder={"Alex\nJordan\nTaylor\nMorgan"} /><Input label="Number of teams" value={count} onChange={setCount} type="number" min={1} max={100} /><Actions><button className="button button-primary" onClick={generate}><Shuffle size={15} /> Generate teams</button><button className="button button-quiet" onClick={() => { setTeams([]); setError(""); }}>Reset</button></Actions>{error && <Notice error>{error}</Notice>}</Panel><Panel title="Balanced teams" description={teams.length ? teams.length + " teams · " + cleanLines(names).length + " participants" : "Your team assignments will appear here."}>{teams.length ? <div className="team-results">{teams.map((team, i) => <div className="team-card" key={i}><div className="team-card-head"><strong>Team {i + 1}</strong><span>{team.length} members</span></div>{team.map((p, j) => <div className="team-person" key={j}>{p}</div>)}</div>)}</div> : <div className="empty-state"><span className="empty-icon">✳</span><p>Add participants and generate your teams.</p></div>}{teams.length > 0 && <Actions><CopyAction value={result} label="Copy teams" /><DownloadAction value={result} name="utirekha-teams.txt" /></Actions>}</Panel></div>;
}
function NamePicker() {
  const [names, setNames] = useState(""); const [qty, setQty] = useState("1"); const [remove, setRemove] = useState(true); const [winners, setWinners] = useState<string[]>([]); const [error, setError] = useState("");
  const draw = () => { const list = cleanLines(names); const n = Number(qty); if (!list.length || !Number.isInteger(n) || n < 1 || n > list.length) { setError("Add names and choose a winner count within the available list."); return; } const picked = shuffled(list).slice(0, n); setWinners(picked); if (remove) setNames(list.filter((name) => !picked.includes(name)).join("\n")); setError(""); };
  return <div className="workspace-grid"><Panel title="Name list" description="Paste a list or enter one name per line."><TextArea label="Names" value={names} onChange={setNames} rows={8} placeholder={"Avery\nBlake\nCasey\nDrew"} /><Input label="Number of winners" value={qty} onChange={setQty} type="number" min={1} max={100} /><label className="check-field"><input type="checkbox" checked={remove} onChange={(e) => setRemove(e.target.checked)} /> Remove winners from the list</label><Actions><button className="button button-primary" onClick={draw}><Sparkles size={15} /> Pick winner</button><button className="button button-quiet" onClick={() => { setNames(""); setWinners([]); setError(""); }}>Reset</button></Actions>{error && <Notice error>{error}</Notice>}</Panel><Panel title="Selected winner">{winners.length ? <div className="winner-list">{winners.map((w, i) => <div className="winner-item" key={i}><span className="winner-number">{i + 1}</span><strong>{w}</strong></div>)}</div> : <div className="empty-state"><span className="empty-icon">✳</span><p>Your selected name will appear here.</p></div>}{winners.length > 0 && <Actions><CopyAction value={winners.join("\n")} label="Copy winners" /><button className="button button-quiet" onClick={draw}><RefreshCw size={14} /> Draw again</button></Actions>}</Panel></div>;
}
function RandomNumbers() {
  const [min, setMin] = useState("1"); const [max, setMax] = useState("100"); const [qty, setQty] = useState("1"); const [unique, setUnique] = useState(false); const [result, setResult] = useState<number[]>([]); const [error, setError] = useState("");
  const generate = () => { const a = Number(min), b = Number(max), n = Number(qty); if (![a,b,n].every(Number.isSafeInteger) || b < a || n < 1 || n > 1000 || b - a + 1 > 1000000) { setError("Use whole numbers, a valid range and 1–1,000 results. The range must not exceed one million values."); return; } const size = b - a + 1; if (unique && n > size) { setError("The range does not contain enough unique numbers."); return; } if (unique) setResult(shuffled(Array.from({ length: size }, (_, i) => a + i)).slice(0, n)); else setResult(Array.from({ length: n }, () => a + Math.floor(Math.random() * size))); setError(""); };
  return <div className="workspace-single"><Panel title="Number settings" description="Choose a range and how many numbers to create."><div className="field-grid"><Input label="Minimum" value={min} onChange={setMin} type="number" /><Input label="Maximum" value={max} onChange={setMax} type="number" /><Input label="Number of results" value={qty} onChange={setQty} type="number" min={1} max={1000} /></div><label className="check-field"><input type="checkbox" checked={unique} onChange={(e) => setUnique(e.target.checked)} /> Unique numbers only</label><Actions><button className="button button-primary" onClick={generate}><Sparkles size={15} /> Generate</button><button className="button button-quiet" onClick={() => { setResult([]); setError(""); }}>Reset</button></Actions>{error && <Notice error>{error}</Notice>}</Panel><Panel title="Generated numbers">{result.length ? <div className="number-results">{result.map((n, i) => <span className="number-chip" key={i}>{n}</span>)}</div> : <div className="empty-state"><span className="empty-icon">#</span><p>Your numbers will appear here.</p></div>}{result.length > 0 && <Actions><CopyAction value={result.join(", ")} label="Copy numbers" /><DownloadAction value={result.join("\n")} name="random-numbers.txt" /></Actions>}</Panel></div>;
}
function CoinFlip() {
  const [qty, setQty] = useState("1"); const [results, setResults] = useState<string[]>([]);
  const flip = () => setResults(Array.from({ length: Math.max(1, Math.min(100, Number(qty) || 1)) }, () => Math.random() < .5 ? "Heads" : "Tails"));
  const heads = results.filter((v) => v === "Heads").length;
  return <div className="workspace-single"><Panel title="Flip a coin" description="Casual heads-or-tails flips for quick decisions."><Input label="Number of flips" value={qty} onChange={setQty} type="number" min={1} max={100} /><Actions><button className="button button-primary" onClick={flip}><RefreshCw size={15} /> Flip coin</button><button className="button button-quiet" onClick={() => setResults([])}>Clear history</button></Actions></Panel>{results.length > 0 && <Panel title="Flip history"><div className="coin-summary"><div><strong>{heads}</strong><span>Heads</span></div><div><strong>{results.length - heads}</strong><span>Tails</span></div></div><div className="coin-history">{results.map((v, i) => <span className="coin-pill" key={i}>{i + 1}. {v}</span>)}</div><CopyAction value={results.map((v, i) => (i + 1) + ". " + v).join("\n")} label="Copy results" /></Panel>}</div>;
}
function DiceRoller() {
  const [sides, setSides] = useState("6"); const [qty, setQty] = useState("1"); const [rolls, setRolls] = useState<number[]>([]);
  const roll = () => { const s = Math.max(2, Math.min(1000, Number(sides) || 6)); const n = Math.max(1, Math.min(50, Number(qty) || 1)); setRolls(Array.from({ length: n }, () => Math.floor(Math.random() * s) + 1)); };
  return <div className="workspace-single"><Panel title="Dice settings" description="Roll standard or custom-sided dice."><div className="field-grid"><Input label="Number of dice" value={qty} onChange={setQty} type="number" min={1} max={50} /><Input label="Sides per die" value={sides} onChange={setSides} type="number" min={2} max={1000} /></div><div className="quick-options">{[4,6,8,10,12,20,100].map((n) => <button className={"chip-button " + (sides === String(n) ? "active" : "")} key={n} onClick={() => setSides(String(n))}>d{n}</button>)}</div><Actions><button className="button button-primary" onClick={roll}>⚄ Roll dice</button><button className="button button-quiet" onClick={() => setRolls([])}>Reset</button></Actions></Panel><Panel title="Roll results">{rolls.length ? <><div className="dice-results">{rolls.map((n, i) => <div className="die" key={i}><span>d{sides}</span><strong>{n}</strong></div>)}</div><div className="total-line"><span>Total</span><strong>{rolls.reduce((a,b) => a+b,0)}</strong></div><CopyAction value={"Rolls: " + rolls.join(", ") + "\nTotal: " + rolls.reduce((a,b) => a+b,0)} label="Copy results" /></> : <div className="empty-state"><span className="empty-icon">⚄</span><p>Your dice results will appear here.</p></div>}</Panel></div>;
}
function RandomWheel() {
  const [entries, setEntries] = useState("Pizza\nSushi\nTacos\nPasta");
  const [winner, setWinner] = useState("");
  const [rotation, setRotation] = useState(0);
  const [busy, setBusy] = useState(false);
  const list = cleanLines(entries).slice(0, 24);
  const background = list.length
    ? "conic-gradient(" + list.map((_, i) => (i % 2 ? "#242424" : "#f0f0f0") + " " + (i * 360 / list.length) + "deg " + ((i + 1) * 360 / list.length) + "deg").join(", ") + ")"
    : "var(--surface-2)";
  const spin = () => {
    if (list.length < 2 || busy) return;
    const index = Math.floor(Math.random() * list.length);
    const target = (360 - (index + 0.5) * 360 / list.length) % 360;
    const current = ((rotation % 360) + 360) % 360;
    setWinner("");
    setBusy(true);
    setRotation(rotation + 1440 + ((target - current + 360) % 360));
    window.setTimeout(() => { setWinner(list[index]); setBusy(false); }, 3200);
  };
  const removeWinner = () => {
    if (!winner) return;
    const next = [...list];
    const index = next.indexOf(winner);
    if (index >= 0) next.splice(index, 1);
    setEntries(next.join("\n"));
    setWinner("");
  };
  const reset = () => { setEntries("Pizza\nSushi\nTacos\nPasta"); setWinner(""); setRotation(0); };
  return <div className="workspace-grid">
    <Panel title="Wheel entries" description="Add one option per line. Up to 24 entries.">
      <TextArea label="Options" value={entries} onChange={(v) => { setEntries(v); setWinner(""); }} rows={7} />
      <p className="field-help">{list.length} / 24 options</p>
      <Actions>
        <button className="button button-primary" disabled={busy || list.length < 2} onClick={spin}><RefreshCw size={15} /> {busy ? "Spinning…" : "Spin the wheel"}</button>
        <button className="button button-quiet" disabled={busy} onClick={reset}><RotateCcw size={14} /> Reset wheel</button>
      </Actions>
      {list.length < 2 && <Notice error>Add at least two options to spin the wheel.</Notice>}
    </Panel>
    <Panel title="The wheel">
      <div className="wheel-stage">
        <div className="wheel-pointer" />
        <div className="wheel-disc" style={{ transform: "rotate(" + rotation + "deg)", background }}>
          {list.map((item, i) => <div className={"wheel-option " + (i % 2 ? "wheel-dark" : "wheel-light")} key={i} style={{ transform: "rotate(" + (i * 360 / list.length) + "deg)" }}><span>{item.slice(0, 18)}</span></div>)}
        </div>
      </div>
      {winner && <div className="winner-banner"><span>Selected result</span><strong>{winner}</strong><button className="button button-quiet button-small" onClick={removeWinner}><TrashIcon /> Remove selected entry</button></div>}
    </Panel>
  </div>;
}
function TrashIcon() { return <span aria-hidden="true">×</span>; }

function makeUuid7() {
  const bytes = new Uint8Array(16); crypto.getRandomValues(bytes); let stamp = BigInt(Date.now());
  for (let i = 5; i >= 0; i--) { bytes[i] = Number(stamp & 255n); stamp >>= 8n; }
  bytes[6] = (bytes[6] & 15) | 112; bytes[8] = (bytes[8] & 63) | 128;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return hex.slice(0,8) + "-" + hex.slice(8,12) + "-" + hex.slice(12,16) + "-" + hex.slice(16,20) + "-" + hex.slice(20);
}
function UUIDGenerator() {
  const [version, setVersion] = useState("4"); const [qty, setQty] = useState("1"); const [items, setItems] = useState<string[]>([]);
  const generate = () => setItems(Array.from({ length: Math.max(1, Math.min(100, Number(qty) || 1)) }, () => version === "7" ? makeUuid7() : crypto.randomUUID()));
  return <div className="workspace-single"><Panel title="UUID settings" description="Supports UUID version 4 and time-ordered version 7."><div className="field-grid"><Select label="Version" value={version} onChange={setVersion} options={["4","7"]} /><Input label="Quantity" value={qty} onChange={setQty} type="number" min={1} max={100} /></div><Actions><button className="button button-primary" onClick={generate}><Sparkles size={15} /> Generate UUIDs</button></Actions></Panel><Panel title="Generated UUIDs">{items.length ? <div className="uuid-list">{items.map((v) => <div className="uuid-row" key={v}><code>{v}</code><CopyAction value={v} /></div>)}</div> : <div className="empty-state"><p>Your UUIDs will appear here.</p></div>}{items.length > 0 && <Actions><CopyAction value={items.join("\n")} label="Copy all" /><DownloadAction value={items.join("\n")} name="utirekha-uuids.txt" /></Actions>}</Panel></div>;
}
function UUIDValidator() {
  const [value, setValue] = useState(""); const valid = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value.trim());
  return <div className="workspace-single"><Panel title="Validate UUID" description="Paste a UUID to check its format, version and variant."><TextArea label="UUID value" value={value} onChange={setValue} rows={3} placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx" />{value.trim() && <Notice error={!valid}>{valid ? "Valid UUID · version " + value.trim()[14] + " · RFC variant" : "This value does not match the supported UUID structure."}</Notice>}<Actions><button className="button button-quiet" onClick={() => setValue("")}>Clear</button></Actions></Panel></div>;
}
function JSONUtility({ format }: { format: boolean }) {
  const [input, setInput] = useState(""); const [output, setOutput] = useState(""); const [indent, setIndent] = useState("2"); const [error, setError] = useState("");
  const run = (minify = false) => { try { const parsed = JSON.parse(input); setOutput(format ? JSON.stringify(parsed, null, minify ? 0 : indent === "tab" ? "\t" : Number(indent)) : "Valid JSON. The input parses successfully."); setError(""); } catch (e) { setOutput(""); setError(e instanceof Error ? e.message : "Invalid JSON."); } };
  return <div className="workspace-single"><Panel title={format ? "JSON editor" : "JSON input"} description="JSON is parsed locally in your browser."><TextArea label="Input JSON" value={input} onChange={setInput} rows={9} placeholder={'{\n  "name": "Utirekha",\n  "tools": 34\n}'} />{format && <Select label="Indentation" value={indent} onChange={setIndent} options={["2","4","tab"]} />}<Actions><button className="button button-primary" onClick={() => run(false)}>{format ? "Format JSON" : "Validate JSON"}</button>{format && <button className="button button-secondary" onClick={() => run(true)}>Minify</button>}<button className="button button-quiet" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Reset</button></Actions>{error && <Notice error>{error}</Notice>}</Panel><Panel title={format ? "Formatted output" : "Validation result"}><Output value={output} />{output && <Actions><CopyAction value={output} /><DownloadAction value={output} name={format ? "formatted.json" : "json-validation.txt"} /></Actions>}</Panel></div>;
}
function JSONCSV() {
  const [input, setInput] = useState(""); const [output, setOutput] = useState(""); const [error, setError] = useState("");
  const run = () => { try { const rows = JSON.parse(input); if (!Array.isArray(rows) || !rows.length || !rows.every((r) => r && typeof r === "object" && !Array.isArray(r))) throw new Error("Input must be a non-empty array of JSON objects."); const keys = Array.from(new Set(rows.flatMap((r: Record<string, unknown>) => Object.keys(r)))); const cell = (v: unknown) => { const s = v == null ? "" : typeof v === "object" ? JSON.stringify(v) : String(v); return /[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }; setOutput([keys.map(cell).join(","), ...rows.map((r: Record<string, unknown>) => keys.map((k) => cell(r[k])).join(","))].join("\r\n")); setError(""); } catch (e) { setOutput(""); setError(e instanceof Error ? e.message : "Unable to convert JSON."); } };
  return <div className="workspace-single"><Panel title="JSON input" description="Provide an array of objects. Each object becomes one CSV row."><TextArea label="JSON" value={input} onChange={setInput} rows={9} placeholder={'[\n  { "name": "Avery", "score": 92 },\n  { "name": "Jordan", "score": 87 }\n]'} /><Actions><button className="button button-primary" onClick={run}>Convert to CSV</button><button className="button button-quiet" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Reset</button></Actions>{error && <Notice error>{error}</Notice>}</Panel><Panel title="CSV output"><Output value={output} />{output && <Actions><CopyAction value={output} /><DownloadAction value={output} name="converted.csv" mime="text/csv;charset=utf-8" /></Actions>}</Panel></div>;
}
function Encoder() {
  const [input, setInput] = useState(""); const [kind, setKind] = useState("Base64"); const [action, setAction] = useState("Encode"); const [output, setOutput] = useState(""); const [error, setError] = useState("");
  const run = () => { try { let value = ""; if (kind === "Base64") { if (action === "Encode") { const bytes = new TextEncoder().encode(input); let binary = ""; bytes.forEach((b) => binary += String.fromCharCode(b)); value = btoa(binary); } else { const bytes = Uint8Array.from(atob(input.trim()), (c) => c.charCodeAt(0)); value = new TextDecoder("utf-8", { fatal: true }).decode(bytes); } } else value = action === "Encode" ? encodeURIComponent(input) : decodeURIComponent(input); setOutput(value); setError(""); } catch { setOutput(""); setError("Could not decode this input. Check the format and try again."); } };
  return <div className="workspace-single"><Panel title="Text encoder and decoder" description="Encoding is not encryption. Transformed text is processed in your browser."><div className="field-grid"><Select label="Format" value={kind} onChange={(v) => { setKind(v); setOutput(""); }} options={["Base64","URL component"]} /><Select label="Action" value={action} onChange={(v) => { setAction(v); setOutput(""); }} options={["Encode","Decode"]} /></div><TextArea label="Input text" value={input} onChange={setInput} rows={6} /><Actions><button className="button button-primary" onClick={run}>{action} text</button><button className="button button-quiet" onClick={() => { setInput(""); setOutput(""); setError(""); }}>Reset</button></Actions>{error && <Notice error>{error}</Notice>}</Panel><Panel title="Output"><Output value={output} />{output && <Actions><CopyAction value={output} /><DownloadAction value={output} name="encoded-text.txt" /></Actions>}</Panel></div>;
}
function PasswordGenerator() {
  const [length, setLength] = useState(16); const [upper, setUpper] = useState(true); const [lower, setLower] = useState(true); const [numbers, setNumbers] = useState(true); const [symbols, setSymbols] = useState(true); const [exclude, setExclude] = useState(false); const [qty, setQty] = useState("1"); const [results, setResults] = useState<string[]>([]); const [error, setError] = useState("");
  const generate = () => {
    let sets = [upper ? "ABCDEFGHIJKLMNOPQRSTUVWXYZ" : "", lower ? "abcdefghijklmnopqrstuvwxyz" : "", numbers ? "0123456789" : "", symbols ? "!@#$%^&*()-_=+[]{};:,.?/" : ""].filter(Boolean);
    if (exclude) sets = sets.map((s) => s.replace(/[Il1O0o]/g, ""));
    if (!sets.length) { setError("Select at least one character set."); return; }
    if (length < sets.length) { setError("Length must be at least the number of selected character sets."); return; }
    const alphabet = sets.join("");
    const make = () => { const chars = sets.map((s) => s[secureInt(s.length)]); while (chars.length < length) chars.push(alphabet[secureInt(alphabet.length)]); return shuffled(chars).join(""); };
    setResults(Array.from({ length: Math.max(1, Math.min(20, Number(qty) || 1)) }, make)); setError("");
  };
  return <div className="workspace-single"><Panel title="Customize your password" description="Uses the browser cryptographic random number generator."><div className="length-control"><div className="range-heading"><label htmlFor="pass-length">Length</label><strong>{length}</strong></div><input id="pass-length" type="range" min={8} max={128} value={length} onChange={(e) => setLength(Number(e.target.value))} /></div><div className="checks-grid">{[[upper,setUpper,"Uppercase letters"],[lower,setLower,"Lowercase letters"],[numbers,setNumbers,"Numbers"],[symbols,setSymbols,"Symbols"],[exclude,setExclude,"Exclude ambiguous characters"]].map(([checked, setter, label]) => <label className="check-field" key={String(label)}><input type="checkbox" checked={checked as boolean} onChange={(e) => (setter as (v:boolean)=>void)(e.target.checked)} /> {label as string}</label>)}</div><Input label="Number of passwords" value={qty} onChange={setQty} type="number" min={1} max={20} /><Actions><button className="button button-primary" onClick={generate}><RefreshCw size={15} /> Generate password</button><button className="button button-quiet" onClick={() => { setResults([]); setError(""); }}>Clear</button></Actions>{error && <Notice error>{error}</Notice>}</Panel><Panel title="Your password">{results.length ? <div className="password-list">{results.map((v) => <div className="password-row" key={v}><code>{v}</code><CopyAction value={v} /></div>)}</div> : <div className="empty-state"><p>Your generated passwords will appear here.</p></div>}{results.length > 0 && <Notice>Generated in this browser. Passwords are not saved by Utirekha.</Notice>}</Panel></div>;
}
function PasswordChecker() {
  const [password, setPassword] = useState("");
  const tests = [{label:"At least 12 characters",pass:password.length >= 12},{label:"At least 16 characters",pass:password.length >= 16},{label:"Uppercase and lowercase letters",pass:/[a-z]/.test(password) && /[A-Z]/.test(password)},{label:"Contains numbers",pass:/\d/.test(password)},{label:"Contains symbols",pass:/[^a-zA-Z0-9]/.test(password)},{label:"No long repeated-character runs",pass:!/(.)\1{3,}/.test(password)}];
  const score = tests.filter((t) => t.pass).length;
  return <div className="workspace-single"><Panel title="Password characteristics" description="Your input is evaluated locally. It is not transmitted, saved or checked against breach databases."><label className="field"><span className="field-label">Password to inspect</span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" placeholder="Type or paste a password" /></label><div className="strength-heading"><strong>{password ? score <= 2 ? "Needs improvement" : score <= 4 ? "Fair characteristics" : score === 5 ? "Good characteristics" : "Strong characteristics" : "Waiting for input"}</strong><span>{password ? score + " / 6 checks" : "—"}</span></div><div className="strength-meter">{tests.map((t) => <span key={t.label} className={password && t.pass ? "filled" : ""} />)}</div><div className="checklist">{tests.map((t) => <div key={t.label}><span>{t.label}</span><strong>{password ? t.pass ? "Pass" : "Review" : "—"}</strong></div>)}</div><Notice>This is a simple heuristic, not a guarantee of security or a breach check.</Notice></Panel></div>;
}
function Counter({ kind }: { kind: "word" | "character" | "sentence" }) {
  const [text, setText] = useState(""); const words = text.trim() ? text.trim().split(/\s+/u).length : 0; const chars = Array.from(text).length; const compact = Array.from(text.replace(/\s/g, "")).length; const sentences = text.trim() ? (text.trim().match(/[^.!?]+[.!?]+|[^.!?]+$/g) || []).filter((v) => v.trim()).length : 0; const lines = text ? text.split(/\r?\n/).length : 0;
  const rows = kind === "word" ? [["Words",String(words)],["Characters",String(chars)],["Without spaces",String(compact)],["Lines",String(lines)],["Reading time",words ? "About " + Math.max(1,Math.ceil(words/200)) + " min" : "0 min"]] : kind === "character" ? [["Characters",String(chars)],["Without spaces",String(compact)],["Words",String(words)],["Lines",String(lines)]] : [["Sentences",String(sentences)],["Words",String(words)],["Average words per sentence",sentences ? (words/sentences).toFixed(1) : "0"]];
  return <div className="workspace-grid"><Panel title="Your text" description="Statistics update automatically as you type."><TextArea label="Text" value={text} onChange={setText} rows={11} placeholder="Start typing or paste text here…" /><Actions><button className="button button-quiet" onClick={() => setText("")}>Clear text</button><CopyAction value={text} label="Copy text" /></Actions></Panel><Panel title="Live statistics"><div className="stat-grid">{rows.map(([label,value]) => <div className="stat-card" key={label}><strong>{value}</strong><span>{label}</span></div>)}</div></Panel></div>;
}
function CaseConverter() {
  const [input, setInput] = useState(""); const [mode, setMode] = useState("title"); const output = CaseText(input, mode);
  return <div className="workspace-single"><Panel title="Convert text case" description="Choose a case style and copy the converted result."><TextArea label="Input text" value={input} onChange={setInput} rows={7} /><Select label="Case style" value={mode} onChange={setMode} options={["upper","lower","title","sentence","camel","pascal","snake","kebab"]} /><Output value={output} /><Actions><CopyAction value={output} /><button className="button button-quiet" onClick={() => setInput("")}>Reset</button></Actions></Panel></div>;
}
function SimpleCase({ mode }: { mode: "upper" | "lower" | "title" }) {
  const [input, setInput] = useState(""); const output = CaseText(input, mode);
  return <div className="workspace-single"><Panel title="Text input and result" description="Your changes are applied as you type."><TextArea label="Input text" value={input} onChange={setInput} rows={7} /><Output value={output} /><Actions><CopyAction value={output} /><button className="button button-quiet" onClick={() => setInput("")}>Reset</button></Actions></Panel></div>;
}
function DuplicateLines() {
  const [input, setInput] = useState(""); const output = useMemo(() => { const seen = new Set<string>(); return input.split(/\r?\n/).filter((line) => { if (seen.has(line)) return false; seen.add(line); return true; }).join("\n"); }, [input]);
  return <div className="workspace-single"><Panel title="Remove duplicate lines" description="The first exact occurrence is kept, preserving original order."><TextArea label="Input text" value={input} onChange={setInput} rows={8} placeholder={"Apple\nBanana\nApple\nOrange"} /><Output value={output} /><Actions><CopyAction value={output} /><DownloadAction value={output} name="unique-lines.txt" /><button className="button button-quiet" onClick={() => setInput("")}>Reset</button></Actions></Panel></div>;
}
function ExtraSpaces() {
  const [input, setInput] = useState(""); const output = input.split(/\r?\n/).map((line) => line.trim().replace(/[\t ]+/g, " ")).join("\n").replace(/\n{3,}/g, "\n\n");
  return <div className="workspace-single"><Panel title="Clean extra spaces" description="Trims line edges and collapses repeated spaces or tabs."><TextArea label="Input text" value={input} onChange={setInput} rows={8} /><Output value={output} /><Actions><CopyAction value={output} /><button className="button button-quiet" onClick={() => setInput("")}>Reset</button></Actions></Panel></div>;
}
function ReverseText() {
  const [input, setInput] = useState(""); const output = Array.from(input).reverse().join("");
  return <div className="workspace-single"><Panel title="Reverse text" description="Reverses characters while keeping most emoji and accented characters intact."><TextArea label="Input text" value={input} onChange={setInput} rows={7} /><Output value={output} /><Actions><CopyAction value={output} /><button className="button button-quiet" onClick={() => setInput("")}>Reset</button></Actions></Panel></div>;
}
function LineSorter() {
  const [input, setInput] = useState(""); const [direction, setDirection] = useState("Ascending"); const [sensitive, setSensitive] = useState(false); const output = input.split(/\r?\n/).sort((a,b) => { const d = a.localeCompare(b, undefined, { sensitivity:sensitive ? "variant" : "base", numeric:true }); return direction === "Ascending" ? d : -d; }).join("\n");
  return <div className="workspace-single"><Panel title="Sort lines" description="Sort alphabetically or numerically while preserving duplicate lines."><TextArea label="Input lines" value={input} onChange={setInput} rows={8} placeholder={"Pear\nApple\nOrange\nBanana"} /><div className="field-grid"><Select label="Order" value={direction} onChange={setDirection} options={["Ascending","Descending"]} /><label className="check-field check-field-bottom"><input type="checkbox" checked={sensitive} onChange={(e) => setSensitive(e.target.checked)} /> Case-sensitive</label></div><Output value={output} /><Actions><CopyAction value={output} /><DownloadAction value={output} name="sorted-lines.txt" /></Actions></Panel></div>;
}
function TextCompare() {
  const [a, setA] = useState(""); const [b, setB] = useState(""); const left = a.split(/\r?\n/), right = b.split(/\r?\n/); const count = Math.max(left.length,right.length); const rows = Array.from({length:count},(_,i) => ({n:i+1,a:left[i] || "",b:right[i] || "",same:(left[i] || "") === (right[i] || "")})); const changed = rows.filter((r) => !r.same).length;
  return <div className="workspace-single"><Panel title="Compare two texts" description="A simple line-by-line comparison highlights changed lines at matching positions."><div className="compare-inputs"><TextArea label="Original text" value={a} onChange={setA} rows={7} /><TextArea label="Modified text" value={b} onChange={setB} rows={7} /></div><p className="compare-summary">{changed} changed · {count-changed} matching lines</p><div className="diff-list">{rows.map((r) => <div className={"diff-row " + (r.same ? "diff-same" : "diff-changed")} key={r.n}><span>{r.n}</span><code>{r.a || " "}</code><code>{r.b || " "}</code></div>)}</div><Actions><CopyAction value={rows.map((r) => r.n + ". " + r.a + " -> " + r.b).join("\n")} label="Copy comparison" /></Actions></Panel></div>;
}
function LoremGenerator() {
  const [paragraphs, setParagraphs] = useState("3"); const [sentences, setSentences] = useState("4"); const [output, setOutput] = useState("");
  const samples = ["Lorem ipsum dolor sit amet, consectetur adipiscing elit.","Integer non erat sed neque luctus cursus.","Aenean euismod, nibh vitae interdum mattis, ligula sapien tincidunt justo.","Vivamus in turpis id odio facilisis consequat.","Praesent sed lorem at justo posuere posuere."];
  const generate = () => { const p = Math.max(1,Math.min(10,Number(paragraphs)||3)); const s = Math.max(1,Math.min(12,Number(sentences)||4)); setOutput(Array.from({length:p},(_,i) => Array.from({length:s},(_,j) => samples[(i*2+j)%samples.length]).join(" ")).join("\n\n")); };
  return <div className="workspace-single"><Panel title="Placeholder text settings"><div className="field-grid"><Input label="Paragraphs" value={paragraphs} onChange={setParagraphs} type="number" min={1} max={10} /><Input label="Sentences per paragraph" value={sentences} onChange={setSentences} type="number" min={1} max={12} /></div><Actions><button className="button button-primary" onClick={generate}><Sparkles size={15} /> Generate text</button></Actions><Output value={output} /><Actions><CopyAction value={output} /><DownloadAction value={output} name="lorem-ipsum.txt" /></Actions></Panel></div>;
}
function RandomDates() {
  const now = new Date(); const local = (d:Date) => new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,10);
  const [start,setStart] = useState(local(now)); const [end,setEnd] = useState(local(new Date(now.getTime()+365*86400000))); const [qty,setQty] = useState("1"); const [results,setResults] = useState<string[]>([]); const [error,setError] = useState("");
  const generate = () => { const a = new Date(start+"T00:00:00").getTime(), b = new Date(end+"T23:59:59").getTime(), n=Number(qty); if (!Number.isFinite(a) || !Number.isFinite(b) || b<a || !Number.isInteger(n) || n<1 || n>100) { setError("Choose a valid range and 1–100 results."); return; } setResults(Array.from({length:n},() => new Date(a+Math.random()*(b-a)).toLocaleDateString(undefined,{year:"numeric",month:"long",day:"numeric"}))); setError(""); };
  return <div className="workspace-single"><Panel title="Date range" description="Generated dates stay within your selected limits."><div className="field-grid"><Input label="Start date" value={start} onChange={setStart} type="date" /><Input label="End date" value={end} onChange={setEnd} type="date" /><Input label="Number of dates" value={qty} onChange={setQty} type="number" min={1} max={100} /></div><Actions><button className="button button-primary" onClick={generate}>Generate dates</button></Actions>{error && <Notice error>{error}</Notice>}</Panel><Panel title="Generated dates">{results.length ? <div className="date-list">{results.map((v,i) => <div key={i}><span>{String(i+1).padStart(2,"0")}</span><strong>{v}</strong></div>)}</div> : <div className="empty-state"><p>Your dates will appear here.</p></div>}{results.length>0 && <Actions><CopyAction value={results.join("\n")} /><DownloadAction value={results.join("\n")} name="random-dates.txt" /></Actions>}</Panel></div>;
}
function RandomColor() {
  const [hex,setHex] = useState("#8f8f8f"); const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16); const max=Math.max(r,g,b)/255, min=Math.min(r,g,b)/255, d=max-min; let h=0; if(d) { if(max===r/255) h=60*(((g-b)/255/d)%6); else if(max===g/255) h=60*((b-r)/255/d+2); else h=60*((r-g)/255/d+4); } const l=(max+min)/2, s=d ? d/(1-Math.abs(2*l-1)) : 0;
  const generate=()=>setHex("#"+Array.from({length:3},()=>Math.floor(Math.random()*256).toString(16).padStart(2,"0")).join(""));
  return <div className="workspace-single"><Panel title="Random color" description="Generate a color and copy the HEX, RGB or HSL value."><div className="color-preview" style={{background:hex}}><span>{hex.toUpperCase()}</span></div><div className="color-values"><div><span>HEX</span><code>{hex.toUpperCase()}</code><CopyAction value={hex.toUpperCase()} /></div><div><span>RGB</span><code>rgb({r}, {g}, {b})</code><CopyAction value={"rgb("+r+", "+g+", "+b+")"} /></div><div><span>HSL</span><code>hsl({Math.round((h+360)%360)}, {Math.round(s*100)}%, {Math.round(l*100)}%)</code><CopyAction value={"hsl("+Math.round((h+360)%360)+", "+Math.round(s*100)+"%, "+Math.round(l*100)+"%)"} /></div></div><Actions><button className="button button-primary" onClick={generate}><RefreshCw size={15} /> Generate another</button></Actions></Panel></div>;
}
function QRGenerator() {
  const [input,setInput]=useState("https://utirekha.pages.dev"); const [url,setUrl]=useState(""); const [error,setError]=useState("");
  useEffect(()=>{let alive=true;if(!input.trim()){setUrl("");return;} QRCode.toDataURL(input,{width:360,margin:2,errorCorrectionLevel:"M",color:{dark:"#080808",light:"#ffffff"}}).then((v)=>{if(alive){setUrl(v);setError("");}}).catch(()=>{if(alive){setUrl("");setError("This content could not be encoded as a QR code.");}});return()=>{alive=false;};},[input]);
  return <div className="workspace-grid"><Panel title="QR content" description="Enter text or a URL. The QR code is created locally."><TextArea label="Text or URL" value={input} onChange={setInput} rows={5} placeholder="Enter text or a website address…" /><p className="field-help">{input.length} characters</p>{error && <Notice error>{error}</Notice>}<Actions><CopyAction value={input} label="Copy content" /><button className="button button-quiet" onClick={()=>setInput("")}>Clear</button></Actions></Panel><Panel title="Your QR code">{url ? <div className="qr-preview"><img src={url} alt="Generated QR code" /><button className="button button-primary" onClick={()=>{const a=document.createElement("a");a.href=url;a.download="utirekha-qr-code.png";a.click();}}><Download size={15}/> Download PNG</button></div> : <div className="empty-state"><p>Enter text to generate your QR code.</p></div>}</Panel></div>;
}
function HashGenerator() {
  const [input,setInput]=useState(""); const [algorithm,setAlgorithm]=useState("SHA-256"); const [digest,setDigest]=useState(""); const [error,setError]=useState(""); const [busy,setBusy]=useState(false);
  const generate=async()=>{try{setBusy(true);const data=new TextEncoder().encode(input);const value=await crypto.subtle.digest(algorithm,data);setDigest(Array.from(new Uint8Array(value),(b)=>b.toString(16).padStart(2,"0")).join(""));setError("");}catch{setError("Web Crypto is unavailable. Open this page over HTTPS and try again.");setDigest("");}finally{setBusy(false);}};
  return <div className="workspace-single"><Panel title="Create a hash digest" description="Hashing is one-way and is not encryption. Your input stays in this browser."><TextArea label="Text to hash" value={input} onChange={setInput} rows={6} /><Select label="Algorithm" value={algorithm} onChange={setAlgorithm} options={["SHA-1","SHA-256","SHA-384","SHA-512"]} /><Actions><button className="button button-primary" onClick={generate} disabled={busy}>{busy?"Generating…":"Generate hash"}</button><button className="button button-quiet" onClick={()=>{setInput("");setDigest("");setError("");}}>Reset</button></Actions>{error && <Notice error>{error}</Notice>}</Panel><Panel title="Digest"><Output value={digest} />{digest && <Actions><CopyAction value={digest} /><DownloadAction value={digest} name="hash.txt" /></Actions>}</Panel></div>;
}
function TimestampConverter() {
  const [stamp,setStamp]=useState(String(Math.floor(Date.now()/1000)));const [unit,setUnit]=useState("Seconds");const [date,setDate]=useState(new Date().toISOString().slice(0,16));const n=Number(stamp), parsed=new Date(n*(unit==="Seconds"?1000:1)), valid=Number.isFinite(n)&&Number.isFinite(parsed.getTime());
  const convert=()=>{const d=new Date(date);if(Number.isFinite(d.getTime()))setStamp(String(unit==="Seconds"?Math.floor(d.getTime()/1000):d.getTime()));};
  return <div className="workspace-grid"><Panel title="Timestamp to date"><Select label="Unit" value={unit} onChange={setUnit} options={["Seconds","Milliseconds"]}/><Input label="Unix timestamp" value={stamp} onChange={setStamp} type="number"/><div className="date-conversion"><span>Local date and time</span><strong>{valid?parsed.toLocaleString():"Invalid timestamp"}</strong><span>UTC</span><strong>{valid?parsed.toISOString():"—"}</strong></div><CopyAction value={valid?parsed.toISOString():""} label="Copy ISO date"/></Panel><Panel title="Date to timestamp"><Input label="Local date and time" value={date} onChange={setDate} type="datetime-local"/><Actions><button className="button button-primary" onClick={convert}>Convert date</button></Actions><div className="date-conversion"><span>Unix timestamp ({unit.toLowerCase()})</span><strong>{stamp}</strong></div><CopyAction value={stamp} label="Copy timestamp"/></Panel></div>;
}
function Stopwatch() {
  const [elapsed,setElapsed]=useState(0);const [running,setRunning]=useState(false);const [laps,setLaps]=useState<number[]>([]);const start=useRef(0);
  useEffect(()=>{if(!running)return;const id=window.setInterval(()=>setElapsed(Date.now()-start.current),30);return()=>window.clearInterval(id);},[running]);
  const format=(ms:number)=>{const cs=Math.floor(ms/10)%100;const sec=Math.floor(ms/1000)%60;const min=Math.floor(ms/60000)%60;const hr=Math.floor(ms/3600000);return [hr,min,sec].map((n)=>String(n).padStart(2,"0")).join(":")+"."+String(cs).padStart(2,"0");};
  return <div className="workspace-single"><Panel title="Stopwatch" description="Measure elapsed time and capture lap times."><div className="timer-display">{format(elapsed)}</div><Actions>{running?<button className="button button-primary" onClick={()=>{setElapsed(Date.now()-start.current);setRunning(false);}}>Pause</button>:<button className="button button-primary" onClick={()=>{start.current=Date.now()-elapsed;setRunning(true);}}>{elapsed?"Resume":"Start"}</button>}{running&&<button className="button button-secondary" onClick={()=>setLaps((p)=>[elapsed,...p])}>Lap</button>}<button className="button button-quiet" onClick={()=>{setRunning(false);setElapsed(0);setLaps([]);}}>Reset</button></Actions>{laps.length>0&&<div className="lap-list"><h4>Lap times</h4>{laps.map((v,i)=><div key={i}><span>Lap {laps.length-i}</span><strong>{format(v - (laps[i + 1] ?? 0))}</strong></div>)}</div>}</Panel></div>;
}
function Countdown() {
  const [minutes,setMinutes]=useState("5");const [seconds,setSeconds]=useState("0");const [remaining,setRemaining]=useState(300);const [running,setRunning]=useState(false);const [set,setSet]=useState(false);
  useEffect(()=>{if(!running)return;const id=window.setInterval(()=>setRemaining((v)=>{if(v<=1){setRunning(false);return 0;}return v-1;}),1000);return()=>window.clearInterval(id);},[running]);
  const setDuration=()=>{const n=Math.max(1,Math.min(359999,(Number(minutes)||0)*60+(Number(seconds)||0)));setRemaining(n);setSet(true);setRunning(false);};
  const display=[Math.floor(remaining/3600),Math.floor((remaining%3600)/60),remaining%60].map((v)=>String(v).padStart(2,"0")).join(":");
  return <div className="workspace-single"><Panel title="Countdown timer" description="Set a duration and count down to zero."><div className="field-grid"><Input label="Minutes" value={minutes} onChange={setMinutes} type="number" min={0}/><Input label="Seconds" value={seconds} onChange={setSeconds} type="number" min={0} max={59}/></div><Actions><button className="button button-secondary" onClick={setDuration}>Set duration</button></Actions><div className={"timer-display "+(remaining===0&&set?"timer-finished":"")}>{display}</div><Actions>{running?<button className="button button-primary" onClick={()=>setRunning(false)}>Pause</button>:<button className="button button-primary" onClick={()=>{if(remaining===0)setDuration();else setRunning(true);}}>{remaining===0?"Restart":"Start"}</button>}<button className="button button-quiet" onClick={()=>{setRunning(false);setDuration();}}>Reset</button></Actions>{remaining===0&&set&&<Notice>Time is up.</Notice>}</Panel></div>;
}

export default function ToolWorkspace({ tool }: { tool: ToolDefinition }) { return <Workspace tool={tool} />; }
