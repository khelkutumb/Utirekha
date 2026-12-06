import { lazy, Suspense, useEffect, useMemo, useState } from "react";
import type { FormEvent } from "react";
import { Link, NavLink, Route, Routes, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  ALargeSmall, AlignJustify, AlignLeft, ArrowDownAZ, ArrowRight, ArrowUpRight, BadgeCheck, Binary,
  Braces, CalendarDays, CaseUpper, Check, CheckCircle2, ChevronDown, ChevronRight, CircleDot, Clock3,
  Code2, Coins, Copy, Dices, Download, Eye, EyeOff, FileCheck2, FileText, Fingerprint, Gift, Github,
  Globe2, Grid3X3, Hash, Heading, Headphones, Hourglass, Info, ListMinus, LockKeyhole, Mail,
  Minus, MonitorSmartphone, Moon, Menu, Columns2, Palette, Play, Plus, QrCode, Quote, Repeat, ScrollText, Search,
  SearchX, ShieldCheck, Sparkles, Sun, Table, TextCursorInput, Timer, Type, UserRound, UsersRound,
  WandSparkles, X, Zap
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
const ToolWorkspace = lazy(() => import("./ToolWorkspaces"));
import { categories, categoryBySlug, tools, toolById, toolsInCategory } from "./data";
import type { CategoryId, ToolDefinition } from "./data";
import AdsterraIntegration from "./components/AdsterraIntegration";
import "./components/ads.css";

const siteOrigin = "https://utirekha.pages.dev";
const iconMap: Record<string, LucideIcon> = {
  ALargeSmall, AlignJustify, AlignLeft, ArrowDownAZ, ArrowRight, ArrowUpRight, BadgeCheck, Binary,
  Braces, CalendarDays, CaseUpper, Check, CheckCircle2, ChevronDown, ChevronRight, CircleDot, Clock3,
  Code2, Coins, Copy, Dices, Download, Eye, EyeOff, FileCheck2, FileText, Fingerprint, Gift, Github,
  Globe2, Grid3X3, Hash, Heading, Headphones, Hourglass, Info, ListMinus, LockKeyhole, Mail,
  Minus, MonitorSmartphone, Moon, Menu, Columns2, Palette, Play, Plus, QrCode, Quote, Repeat, ScrollText, Search,
  SearchX, ShieldCheck, Sparkles, Sun, Table, TextCursorInput, Timer, Type, UserRound, UsersRound,
  WandSparkles, X, Zap
};
function Icon({ name, size = 20, strokeWidth = 1.8 }: { name: string; size?: number; strokeWidth?: number }) {
  const Component = iconMap[name] || Sparkles;
  return <Component size={size} strokeWidth={strokeWidth} aria-hidden="true" />;
}
function PageMeta({ title, description, path }: { title: string; description: string; path: string }) {
  useEffect(() => {
    document.title = title + " | Utirekha";
    let meta = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
    if (!meta) { meta = document.createElement("meta"); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = description;
    let og = document.querySelector('meta[property="og:title"]') as HTMLMetaElement | null;
    if (!og) { og = document.createElement("meta"); og.setAttribute("property","og:title"); document.head.appendChild(og); }
    og.content = title + " | Utirekha";
    let ogDesc = document.querySelector('meta[property="og:description"]') as HTMLMetaElement | null;
    if (!ogDesc) { ogDesc = document.createElement("meta"); ogDesc.setAttribute("property","og:description"); document.head.appendChild(ogDesc); }
    ogDesc.content = description;
    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonical) { canonical = document.createElement("link"); canonical.rel = "canonical"; document.head.appendChild(canonical); }
    canonical.href = siteOrigin + (path === "/" ? "/" : path.replace(/\/+$/u, "") + "/");
    return () => {};
  }, [title, description, path]);
  return null;
}
function Brand() {
  return <Link to="/" className="brand" aria-label="Utirekha home"><span className="brand-mark">u</span><span>Utirekha</span></Link>;
}
function Header({ theme, setTheme }: { theme: "dark" | "light"; setTheme: (v: "dark" | "light") => void }) {
  const [mobile, setMobile] = useState(false); const [searchOpen, setSearchOpen] = useState(false); const [search, setSearch] = useState(""); const navigate = useNavigate();
  const matches = useMemo(() => tools.filter((tool) => (tool.name + " " + tool.description + " " + tool.keywords.join(" ")).toLowerCase().includes(search.toLowerCase())).slice(0,5), [search]);
  const close = () => { setMobile(false); setSearchOpen(false); };
  return <header className="site-header"><div className="header-inner"><Brand /><nav className={"main-nav " + (mobile ? "nav-open" : "")} aria-label="Main navigation">
    <NavLink to="/" end onClick={close}>Home</NavLink>
    {categories.map((category) => <div className="nav-dropdown" key={category.id}><NavLink to={"/" + category.slug} onClick={close}>{category.name}<Icon name="ChevronDown" size={12} /></NavLink><div className="dropdown-menu"><div className="dropdown-title">{category.name}</div>{toolsInCategory(category.id).slice(0,6).map((tool) => <Link key={tool.id} to={"/tools/" + tool.id} onClick={close}>{tool.name}</Link>)}<Link className="dropdown-all" to={"/" + category.slug} onClick={close}>Explore category <Icon name="ArrowUpRight" size={13} /></Link></div></div>)}
    <NavLink to="/all-tools" onClick={close}>All Tools</NavLink>
  </nav><div className="header-actions"><button className="icon-button" aria-label="Search tools" onClick={() => setSearchOpen(!searchOpen)}><Icon name="Search" size={17} /></button><button className="theme-toggle" onClick={() => setTheme(theme === "dark" ? "light" : "dark")} aria-label={"Switch to " + (theme === "dark" ? "light" : "dark") + " theme"}><Icon name={theme === "dark" ? "Sun" : "Moon"} size={15} /><span className="toggle-dot" /></button><Link className="button button-outline header-cta" to="/all-tools">Get Started <Icon name="ArrowUpRight" size={14} /></Link><button className="icon-button mobile-menu-button" aria-label="Toggle navigation" onClick={() => setMobile(!mobile)}><Icon name={mobile ? "X" : "Menu"} size={19} /></button></div></div>
    {searchOpen && <div className="search-popover"><form className="search-popover-form" onSubmit={(e) => { e.preventDefault(); navigate("/all-tools?q=" + encodeURIComponent(search)); close(); }}><Icon name="Search" size={17} /><input autoFocus value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search all tools…" /><button type="button" className="icon-button" onClick={close}><Icon name="X" size={16} /></button></form>{search && <div className="search-results">{matches.length ? matches.map((tool) => <Link to={"/tools/" + tool.id} onClick={close} key={tool.id}><Icon name={tool.icon} size={16} /><span><strong>{tool.name}</strong><small>{tool.shortDescription}</small></span><Icon name="ArrowUpRight" size={14} /></Link>) : <p>No matching tools. Try another search.</p>}</div>}</div>}
  </header>;
}
function Footer() {
  return <footer className="site-footer"><div className="footer-main"><div className="footer-brand-block"><Brand /><p>Smart tools. Smarter you.</p><span className="footer-note">A practical utility hub for everyday work.</span></div><div className="footer-column"><h4>Explore</h4><Link to="/all-tools">All Tools</Link>{categories.map((c) => <Link to={"/" + c.slug} key={c.id}>{c.name}</Link>)}</div><div className="footer-column"><h4>Company</h4><Link to="/about">About Us</Link><Link to="/contact">Contact</Link><Link to="/help">Help &amp; Support</Link><Link to="/help#report">Report an Issue</Link><a href="mailto:khelkutumb@gmail.com?subject=Utirekha%20support">Email support</a></div><div className="footer-column"><h4>Legal</h4><Link to="/privacy-policy">Privacy Policy</Link><Link to="/terms-and-conditions">Terms &amp; Conditions</Link><Link to="/disclaimer">Disclaimer</Link><Link to="/cookie-policy">Cookie Policy</Link><button type="button" className="footer-ad-settings" onClick={() => window.dispatchEvent(new Event("utirekha:open-ad-settings"))}>Ad settings</button></div><div className="footer-social"><a href="https://github.com/khelkutumb/Utirekha" target="_blank" rel="noreferrer" aria-label="Utirekha source repository"><Icon name="Github" size={18}/></a></div></div><div className="footer-bottom"><span>© {new Date().getFullYear()} Utirekha. All rights reserved.</span><span>Built for a smarter web. <i /> Free to use <i /> No sign-up required</span></div></footer>;
}
function SiteShell({ theme, setTheme }: { theme: "dark" | "light"; setTheme: (v: "dark" | "light") => void }) {
  return <><AdsterraIntegration/><Header theme={theme} setTheme={setTheme}/><main><Routes>
    <Route path="/" element={<HomePage/>}/>
    <Route path="/all-tools" element={<AllToolsPage/>}/>
    <Route path="/tools/:toolId" element={<ToolPage/>}/>
    <Route path="/:categorySlug" element={<CategoryPage/>}/>
    <Route path="/about" element={<StaticPage page="about"/>}/>
    <Route path="/contact" element={<StaticPage page="contact"/>}/>
    <Route path="/help" element={<StaticPage page="help"/>}/>
    <Route path="/privacy-policy" element={<StaticPage page="privacy"/>}/>
    <Route path="/terms-and-conditions" element={<StaticPage page="terms"/>}/>
    <Route path="/disclaimer" element={<StaticPage page="disclaimer"/>}/>
    <Route path="/cookie-policy" element={<StaticPage page="cookies"/>}/>
    <Route path="*" element={<NotFound/>}/>
  </Routes></main><Footer/></>;
}
function App() {
  const [theme,setTheme] = useState<"dark"|"light">(() => { try { return (localStorage.getItem("utirekha-theme") ?? localStorage.getItem("utivora-theme")) === "light" ? "light" : "dark"; } catch { return "dark"; } });
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem("utirekha-theme",theme); } catch {} },[theme]);
  return <SiteShell theme={theme} setTheme={setTheme}/>;
}
function HeroArtwork() {
  return <div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-platform"/><div className="hero-core"><span>u</span><i>UTIREKHA</i></div><div className="float-tile tile-code"><Icon name="Code2" size={34}/></div><div className="float-tile tile-grid"><Icon name="Grid3X3" size={30}/></div><div className="float-tile tile-lock"><Icon name="LockKeyhole" size={28}/></div><div className="float-tile tile-hash"><Icon name="Hash" size={32}/></div><span className="art-dot dot-a"/><span className="art-dot dot-b"/><span className="art-star star-a">✳</span><span className="art-star star-b">✦</span></div>;
}
function SearchHero({ initial = "" }: { initial?: string }) {
  const [query,setQuery] = useState(initial); const navigate = useNavigate();
  return <form className="hero-search" onSubmit={(e) => {e.preventDefault();navigate("/all-tools?q="+encodeURIComponent(query));}}><Icon name="Search" size={18}/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search for any tool…" aria-label="Search tools"/><button type="submit" aria-label="Search"><Icon name="ArrowRight" size={18}/></button></form>;
}
function HomePage() {
  const popular = tools.filter((tool)=>tool.popular);
  const featured = toolById("password-generator")!;
  return <><PageMeta title="Everything you need. One powerful utility hub" description="Explore 34 free, browser-first tools for random choices, developers, text, generators and password security." path="/"/>
    <section className="hero-section page-container"><div className="hero-copy"><span className="eyebrow-pill"><Icon name="Zap" size={13}/> {tools.length} useful online tools</span><h1>Everything You Need.<br/><span>One Powerful</span> Utility Hub.</h1><p className="hero-description">Smart tools for everyday tasks. Generate, convert, organize and simplify — all in one place.</p><SearchHero/><div className="popular-searches"><span>Popular searches:</span><div>{["JSON Formatter","Password Generator","QR Code Generator","Word Counter"].map((label)=>{const tool=tools.find((t)=>t.name===label);return tool?<Link to={"/tools/"+tool.id} key={label}>{label}</Link>:null;})}</div></div><div className="trust-row"><div><Icon name="ShieldCheck" size={18}/><span><strong>Browser-first</strong><small>Where supported</small></span></div><div><Icon name="UsersRound" size={18}/><span><strong>No sign-up</strong><small>Start using tools</small></span></div><div><Icon name="Gift" size={18}/><span><strong>Free to use</strong><small>No account needed</small></span></div></div></div><HeroArtwork/></section>
    <section className="section-block page-container category-section"><div className="section-intro"><span className="section-kicker">Explore categories</span><h2>Find the Right Tool.<br/>Get Things Done.</h2><p>Everything organized into simple categories. Discover the right utility for every task.</p><Link className="button button-outline" to="/all-tools">Explore all categories <Icon name="ArrowRight" size={15}/></Link></div><div className="category-grid">{categories.map((category,index)=><CategoryCard category={category} index={index} key={category.id}/>)}</div></section>
    <section className="section-block popular-section"><div className="page-container"><div className="section-heading-row"><div><span className="section-kicker">Popular tools</span><h2>Tools People Actually Need.</h2><p>Quick access to powerful utilities. No complicated setup. Just open and use.</p></div><Link className="button button-outline desktop-only" to="/all-tools">View all tools <Icon name="ArrowRight" size={15}/></Link></div><div className="popular-layout"><div className="popular-tools-grid">{popular.slice(0,12).map((tool)=><ToolRowCard tool={tool} key={tool.id}/>)}</div><FeaturedTool tool={featured}/></div><div className="mobile-center"><Link className="button button-outline" to="/all-tools">View all tools <Icon name="ArrowRight" size={15}/></Link></div></div></section>
    <section className="section-block simplicity-section page-container"><div className="simplicity-copy"><span className="section-kicker">Built for simplicity</span><h2>Less Complexity.<br/>More Productivity.</h2><p>A fast, secure and easy-to-use platform with useful features for everyone.</p><div className="benefit-list"><div><Icon name="LockKeyhole"/><span><strong>Privacy first</strong><small>Your private inputs stay in your browser where local processing is supported.</small></span></div><div><Icon name="Zap"/><span><strong>Lightweight fast</strong><small>Get results quickly without unnecessary steps.</small></span></div><div><Icon name="MonitorSmartphone"/><span><strong>Works everywhere</strong><small>Use your favourite utilities across modern devices.</small></span></div><div><Icon name="UsersRound"/><span><strong>No account required</strong><small>Open a tool and get started immediately.</small></span></div></div></div><div className="steps-copy"><span className="section-kicker">How it works</span><h2>Three Steps. That's It.</h2><div className="steps-grid"><div><span className="step-number">01</span><span className="step-icon"><Icon name="Search" size={25}/></span><strong>Find your tool.</strong></div><i>→</i><div><span className="step-number">02</span><span className="step-icon"><Icon name="Play" size={24}/></span><strong>Enter your information.</strong></div><i>→</i><div><span className="step-number">03</span><span className="step-icon"><Icon name="Check" size={25}/></span><strong>Get your result.</strong></div></div></div></section>
    <section className="cta-wrap page-container"><div className="cta-art"><span>u</span><i/><b/></div><div><span className="section-kicker">Make everyday easier</span><h2>Your Next Useful Tool<br/>Is Just One Click Away.</h2><p>Explore Utirekha and make everyday tasks simpler.</p></div><Link className="button button-primary" to="/all-tools">Explore all tools <Icon name="ArrowRight" size={15}/></Link></section>
  </>;
}
function CategoryCard({ category,index }: { category: typeof categories[number]; index:number }) {
  const count=toolsInCategory(category.id).length;
  return <Link to={"/"+category.slug} className="category-card">
    <span className="category-card-top"><span className="category-card-icon"><Icon name={category.icon} size={27}/></span></span>
    <strong>{category.name}</strong><p>{category.description}</p>
    <span className="category-card-bottom"><small>{count} {count===1?"tool":"tools"}</small><span className="card-arrow"><Icon name="ArrowUpRight" size={15}/></span></span>
  </Link>;
}
function ToolCard({ tool }: { tool: ToolDefinition }) {
  return <Link to={"/tools/"+tool.id} className="tool-card">
    <span className="tool-card-icon"><Icon name={tool.icon} size={20}/></span>
    <span className="tool-card-content"><strong>{tool.name}</strong><small>{tool.shortDescription}</small></span>
    <span className="card-arrow"><Icon name="ArrowUpRight" size={15}/></span>
  </Link>;
}
function ToolRowCard({tool}:{tool:ToolDefinition}) {
  return <Link to={"/tools/"+tool.id} className="tool-row-card"><span><Icon name={tool.icon} size={19}/></span><strong>{tool.name}</strong><i><Icon name="ArrowUpRight" size={14}/></i></Link>;
}
function FeaturedTool({tool}:{tool:ToolDefinition}) {
  const [length,setLength] = useState(16);
  const [upper,setUpper]=useState(true);
  const [lower,setLower]=useState(true);
  const [nums,setNums]=useState(true);
  const [symbols,setSymbols]=useState(true);
  const [password,setPassword]=useState("");
  const [visible,setVisible]=useState(false);
  const [copied,setCopied]=useState(false);
  const secureIndex=(max:number) => {
    const range=0x100000000;
    const limit=range-(range%max);
    const bytes=new Uint32Array(1);
    do { crypto.getRandomValues(bytes); } while(bytes[0]>=limit);
    return bytes[0]%max;
  };
  const generate=()=>{
    const sets=[
      upper?"ABCDEFGHJKLMNPQRSTUVWXYZ":"",
      lower?"abcdefghijkmnopqrstuvwxyz":"",
      nums?"23456789":"",
      symbols?"!@#$%&*+-=?":""
    ].filter(Boolean);
    if(!sets.length){setPassword("");return;}
    const pool=sets.join("");
    const chars=sets.map((set)=>set[secureIndex(set.length)]);
    while(chars.length<length)chars.push(pool[secureIndex(pool.length)]);
    for(let i=chars.length-1;i>0;i--){const j=secureIndex(i+1);[chars[i],chars[j]]=[chars[j],chars[i]];}
    setPassword(chars.join(""));
    setVisible(false);
    setCopied(false);
  };
  const copyPassword=async()=>{
    if(!password)return;
    try {
      if(navigator.clipboard?.writeText) await navigator.clipboard.writeText(password);
      else throw new Error("Clipboard unavailable");
      setCopied(true);
    } catch {
      const field=document.createElement("textarea");
      field.value=password;field.style.position="fixed";field.style.opacity="0";
      document.body.appendChild(field);field.select();const copiedOk=document.execCommand("copy");field.remove();
      setCopied(copiedOk);
    }
  };
  return <div className="featured-tool"><div className="featured-label"><span><Icon name="Sparkles" size={12}/> Featured tool</span><Icon name="ShieldCheck" size={28}/></div><h3>{tool.name}</h3><p>Create strong random passwords with customizable options.</p><div className="feature-length"><label htmlFor="feature-len">Length: {length}</label><input id="feature-len" type="range" min="8" max="64" value={length} onChange={(e)=>setLength(Number(e.target.value))}/></div><div className="feature-checks"><label><input type="checkbox" checked={upper} onChange={(e)=>setUpper(e.target.checked)}/> Uppercase</label><label><input type="checkbox" checked={lower} onChange={(e)=>setLower(e.target.checked)}/> Lowercase</label><label><input type="checkbox" checked={nums} onChange={(e)=>setNums(e.target.checked)}/> Numbers</label><label><input type="checkbox" checked={symbols} onChange={(e)=>setSymbols(e.target.checked)}/> Symbols</label></div><button className="button button-primary feature-generate" onClick={generate}>Generate password <Icon name="ArrowRight" size={14}/></button><div className="feature-result"><code>{password ? visible ? password : "•".repeat(password.length) : "Your password will appear here"}</code><button className="icon-button" onClick={()=>setVisible(!visible)} aria-label="Toggle password visibility"><Icon name={visible?"EyeOff":"Eye"} size={15}/></button><button className="icon-button" onClick={copyPassword} disabled={!password} aria-label="Copy password"><Icon name={copied?"Check":"Copy"} size={15}/></button></div><Link to={"/tools/"+tool.id} className="feature-open">Open full tool <Icon name="ArrowUpRight" size={13}/></Link></div>;
}
function AllToolsPage() {
  const [params,setParams] = useSearchParams();const [query,setQuery] = useState(params.get("q")||"");const [category,setCategory]=useState("All categories");const [sort,setSort]=useState("Popular first");
  useEffect(()=>{setQuery(params.get("q")||"");},[params]);
  const shown = useMemo(()=>tools.filter((t)=>{const q=query.toLowerCase();const inText=(t.name+" "+t.description+" "+t.keywords.join(" ")).toLowerCase().includes(q);return inText&&(category==="All categories"||categories.find((c)=>c.name===category)?.id===t.category);}).sort((a,b)=>sort==="A to Z"?a.name.localeCompare(b.name):sort==="Z to A"?b.name.localeCompare(a.name):Number(Boolean(b.popular))-Number(Boolean(a.popular))||a.name.localeCompare(b.name)),[query,category,sort]);
  return <><PageMeta title="Explore all online tools" description="Browse every Utirekha utility by category or search for a browser-first tool." path="/all-tools"/><PageBanner eyebrow="All tools" title="Explore Our Complete Collection." description={"Discover "+tools.length+" useful tools, organized for your convenience."} icon="Grid3X3"/><section className="page-container directory-section"><div className="directory-controls"><div className="directory-search"><Icon name="Search" size={17}/><input value={query} onChange={(e)=>setQuery(e.target.value)} placeholder="Search for tools…"/>{query&&<button className="icon-button" onClick={()=>setQuery("")}><Icon name="X" size={14}/></button>}</div><SelectHtml label="Category" value={category} onChange={setCategory} options={["All categories",...categories.map((c)=>c.name)]}/><SelectHtml label="Sort" value={sort} onChange={setSort} options={["Popular first","A to Z","Z to A"]}/></div><div className="directory-summary"><span>{shown.length} tools found</span><span>Every tool has its own page</span></div>{shown.length?<div className="tool-directory-grid">{shown.map((tool)=><ToolCard tool={tool} key={tool.id}/>)}</div>:<div className="empty-directory"><Icon name="SearchX" size={30}/><h3>No tools found</h3><p>Try another search term or choose a different category.</p><button className="button button-outline" onClick={()=>{setQuery("");setCategory("All categories");}}>Clear filters</button></div>}</section></>;
}
function SelectHtml({label,value,onChange,options}:{label:string;value:string;onChange:(v:string)=>void;options:string[]}) {
  return <label className="filter-select"><span>{label}</span><select value={value} onChange={(e)=>onChange(e.target.value)}>{options.map((v)=><option key={v}>{v}</option>)}</select><Icon name="ChevronDown" size={13}/></label>;
}
function PageBanner({eyebrow,title,description,icon}:{eyebrow:string;title:string;description:string;icon:string}) {
  return <section className="page-banner page-container"><div><span className="eyebrow-pill">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div><div className="banner-art"><span className="banner-orbit"/><span className="banner-icon"><Icon name={icon} size={52}/></span><b/><i/></div></section>;
}
function CategoryPage() {
  const {categorySlug=""}=useParams();const category=categoryBySlug(categorySlug);
  if(!category)return <NotFound/>;
  const list=toolsInCategory(category.id);
  return <><PageMeta title={category.name+" — free online tools"} description={category.description+" Browse every "+category.name.toLowerCase()+" utility on Utirekha."} path={"/"+category.slug}/><PageBanner eyebrow={category.name} title={category.name+" for Every Need."} description={category.description} icon={category.icon}/><section className="page-container category-tools-section"><div className="category-filter-pills"><Link className="chip-button" to="/all-tools">All</Link>{categories.map((c)=><Link className={"chip-button "+(c.id===category.id?"active":"")} to={"/"+c.slug} key={c.id}>{c.name}</Link>)}</div><div className="tool-directory-grid">{list.map((tool)=><ToolCard tool={tool} key={tool.id}/>)}</div><div className="category-bottom-cta"><div><h2>Need another utility?</h2><p>Explore the complete Utirekha collection.</p></div><Link className="button button-outline" to="/all-tools">View all tools <Icon name="ArrowRight" size={15}/></Link></div></section></>;
}
function ToolPage() {
  const {toolId=""}=useParams();const tool=toolById(toolId);
  if(!tool)return <NotFound/>;
  const category=categories.find((c)=>c.id===tool.category)!;const related=tools.filter((t)=>t.category===tool.category&&t.id!==tool.id).slice(0,3);
  return <><PageMeta title={tool.name+" — free online utility"} description={tool.description+" Use this free browser-based tool on Utirekha."} path={"/tools/"+tool.id}/><section className="tool-hero page-container"><div className="breadcrumbs"><Link to="/">Home</Link><Icon name="ChevronRight" size={12}/><Link to={"/"+category.slug}>{category.name}</Link><Icon name="ChevronRight" size={12}/><span>{tool.name}</span></div><div className="tool-hero-row"><div><span className="eyebrow-pill">{category.name}</span><h1>{tool.name}</h1><p>{tool.description}</p><div className="tool-hero-points"><span><Icon name="ShieldCheck" size={14}/> Browser-first</span><span><Icon name="Zap" size={14}/> Instant results</span><span><Icon name="UserRound" size={14}/> No sign-up</span></div></div><div className="tool-hero-icon"><Icon name={tool.icon} size={46}/></div></div></section><section className="page-container tool-workspace-section"><Suspense fallback={<div className="tool-panel loading-panel">Loading utility…</div>}><ToolWorkspace tool={tool}/></Suspense></section><section className="page-container tool-info-section"><div className="tool-info-grid"><div><span className="section-kicker">How to use it</span><h2>Simple steps.<br/>Useful results.</h2><ol className="instruction-list"><li><span>01</span><div><strong>Enter your information</strong><p>Use the fields above to provide the values or text this tool needs.</p></div></li><li><span>02</span><div><strong>Run the tool</strong><p>Choose the action to process your input and see the result immediately.</p></div></li><li><span>03</span><div><strong>Copy or download</strong><p>Take the output with you. Nothing is saved to an Utirekha account.</p></div></li></ol></div><div className="privacy-card"><Icon name="LockKeyhole" size={24}/><h3>Your inputs stay yours.</h3><p>{tool.category==="security"||tool.category==="developer"||tool.category==="text"?"This utility processes the information you enter in your browser. Passwords and private text are not sent to Utirekha.":"This utility runs in your browser. Your entries are used to create the result and are not uploaded to an Utirekha database."}</p><span><Icon name="CheckCircle2" size={15}/> No account required</span><span><Icon name="CheckCircle2" size={15}/> No tool-input database</span></div></div></section><section className="page-container faq-section"><span className="section-kicker">Questions &amp; answers</span><h2>Frequently Asked Questions</h2><div className="faq-list"><FaqItem question={"How do I use "+tool.name+"?"} answer={tool.shortDescription+" Enter your values in the tool above and follow the on-screen controls. The result can be copied or downloaded where supported."}/><FaqItem question="Is my input uploaded or stored?" answer="No. Utirekha's utility processing is designed to run in your browser. The current tool does not send your input to an Utirekha application database or save it to an account."/><FaqItem question="Do I need to create an account?" answer="No. All currently published Utirekha tools are available without registration."/><FaqItem question="Can I use this tool on a phone?" answer="Yes. The interface is responsive and designed for current desktop, tablet and mobile browsers."/><FaqItem question="Are the results guaranteed to be secure or suitable for every purpose?" answer="Use each tool for its stated purpose. Casual random tools are not cryptographically secure. Security-related feedback is informational and does not guarantee safety." /></div></section>{related.length>0&&<section className="page-container related-section"><div className="section-heading-row"><div><span className="section-kicker">Keep exploring</span><h2>Related Tools</h2></div><Link className="text-link" to={"/"+category.slug}>More {category.name.toLowerCase()} <Icon name="ArrowUpRight" size={14}/></Link></div><div className="tool-directory-grid related-grid">{related.map((t)=><ToolCard tool={t} key={t.id}/>)}</div></section>}</>;
}
function FaqItem({question,answer}:{question:string;answer:string}) {
  const [open,setOpen]=useState(false);
  return <div className={"faq-item "+(open?"faq-open":"")}><button onClick={()=>setOpen(!open)} aria-expanded={open}><span>{question}</span><Icon name={open?"Minus":"Plus"} size={17}/></button>{open&&<p>{answer}</p>}</div>;
}
const pageCopy:Record<string,{title:string;description:string;eyebrow:string}> = {
  about:{title:"Built for a Smarter Web.",description:"Utirekha is a practical online utility platform designed to make everyday tasks faster, clearer and easier.",eyebrow:"About Utirekha"},
  contact:{title:"Get in Touch.",description:"Find the right support path, share feedback and help us make Utirekha better.",eyebrow:"Contact"},
  help:{title:"Need Help? We're Here.",description:"Find answers, learn how the tools work and understand how to report a problem.",eyebrow:"Help & Support"},
  privacy:{title:"Your Privacy Comes First.",description:"Learn how Utirekha handles tool inputs, browser processing and basic site operations.",eyebrow:"Privacy Policy"},
  terms:{title:"Terms & Conditions.",description:"The terms that apply when you access or use the Utirekha website and utilities.",eyebrow:"Legal"},
  disclaimer:{title:"Use Tools with Context.",description:"Important notes about accuracy, security, suitability and the limits of online utilities.",eyebrow:"Disclaimer"},
  cookies:{title:"Cookie Policy.",description:"Information about cookies and local browser preferences used by Utirekha.",eyebrow:"Legal"}
};
function StaticPage({page}:{page:string}) {
  const data=pageCopy[page]||pageCopy.about;
  return <><PageMeta title={data.title} description={data.description} path={"/"+(page==="privacy"?"privacy-policy":page==="terms"?"terms-and-conditions":page==="cookies"?"cookie-policy":page)}/><PageBanner eyebrow={data.eyebrow} title={data.title} description={data.description} icon={page==="privacy"?"ShieldCheck":page==="help"?"Headphones":page==="contact"?"Mail":page==="terms"?"ScrollText":"Info"}/><section className="page-container static-content">{page==="about"?<AboutContent/>:page==="contact"?<ContactContent/>:page==="help"?<HelpContent/>:page==="privacy"?<PrivacyContent/>:page==="terms"?<TermsContent/>:page==="disclaimer"?<DisclaimerContent/>:<CookieContent/>}</section></>;
}
function AboutContent() {
  return <><div className="static-lead"><span className="section-kicker">Our purpose</span><h2>Useful utilities, without the unnecessary steps.</h2><p>Utirekha brings everyday tools together in one accessible place. From quick random choices to developer helpers, text utilities and password generation, the goal is to make small tasks feel simple.</p></div><div className="static-feature-grid"><div><Icon name="Zap"/><h3>Fast by design</h3><p>Lightweight interfaces and browser processing keep many tasks responsive.</p></div><div><Icon name="ShieldCheck"/><h3>Privacy-minded</h3><p>Tool inputs are processed locally where supported, without requiring an account.</p></div><div><Icon name="Globe2"/><h3>Open to everyone</h3><p>Use Utirekha from modern phones, tablets and desktop browsers.</p></div></div><div className="static-two-col"><div><h2>What you'll find</h2><p>Tools for teams and random choices, generators for everyday tasks, developer utilities, text helpers and security-focused password utilities. Each tool has its own dedicated page, instructions and related tools.</p></div><div><h2>Our approach</h2><p>We aim for clear outputs, honest limitations and a straightforward experience. We do not require users to sign up just to use ordinary utilities.</p></div></div><Link className="button button-primary" to="/all-tools">Explore all tools <Icon name="ArrowRight" size={15}/></Link></>;
}
function ContactContent() {
  const [name,setName]=useState("");const [email,setEmail]=useState("");const [topic,setTopic]=useState("General feedback");const [message,setMessage]=useState("");const [prepared,setPrepared]=useState(false);
  const result="Utirekha support message\n\nName: "+name+"\nEmail: "+email+"\nTopic: "+topic+"\n\n"+message;
  const submit=(e:FormEvent)=>{e.preventDefault();if(!name.trim()||!email.includes("@")||!message.trim())return;setPrepared(true);const subject=encodeURIComponent("Utirekha "+topic.toLowerCase());const body=encodeURIComponent(result+"\n\nPage: "+window.location.href);window.location.href="mailto:khelkutumb@gmail.com?subject="+subject+"&body="+body;};
  return <><div className="static-lead"><span className="section-kicker">Contact & feedback</span><h2>Tell us what could be better.</h2><p>Use this local form to prepare a clear message about a tool, bug or suggestion.</p></div><div className="contact-layout"><form className="contact-form" onSubmit={submit}><div className="field-grid"><label className="field"><span className="field-label">Your name</span><input required value={name} onChange={(e)=>setName(e.target.value)} placeholder="Name"/></label><label className="field"><span className="field-label">Email address</span><input type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="you@example.com"/></label></div><SelectHtml label="Topic" value={topic} onChange={setTopic} options={["General feedback","Bug report","Tool suggestion","Privacy question","Other"]}/><label className="field"><span className="field-label">Message</span><textarea required rows={7} value={message} onChange={(e)=>setMessage(e.target.value)} placeholder="Tell us what happened or what you'd like to see…"/></label><button className="button button-primary" type="submit">Prepare message <Icon name="ArrowRight" size={15}/></button>{prepared&&<div className="prepared-message"><NoticeMessage/> <CopyActionInline text={result}/><button className="button button-quiet button-small" type="button" onClick={()=>downloadTextLocal("utirekha-message.txt",result)}><Icon name="Download" size={14}/> Download message</button></div>}</form><aside className="contact-note"><Icon name="Info" size={22}/><h3>Message delivery</h3><p>This form opens your email app with a message addressed to Utirekha support. Review it and send it from your email account. Nothing is submitted to a website inbox.</p><div className="contact-note-row"><Icon name="Mail" size={16}/><span>Email: <a href="mailto:khelkutumb@gmail.com">khelkutumb@gmail.com</a></span></div></aside></div></>;
}
function NoticeMessage(){return <p className="notice">Your message is ready. Copy or download it to send it yourself.</p>;}
function CopyActionInline({text}:{text:string}){const [copied,setCopied]=useState(false);return <button className="button button-primary button-small" type="button" onClick={()=>{if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).catch(()=>{});setCopied(true);}}><Icon name="Copy" size={14}/>{copied?"Copied":"Copy message"}</button>;}
function downloadTextLocal(name:string,text:string){const url=URL.createObjectURL(new Blob([text],{type:"text/plain"}));const a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url);}
function HelpContent() {
  return <><div className="help-grid"><div><span className="section-kicker">Get started</span><h2>Answers to common questions.</h2><p>Every tool has a dedicated page with instructions, input guidance and related tools.</p><Link className="button button-outline" to="/all-tools">Browse all tools <Icon name="ArrowRight" size={14}/></Link></div><div className="help-illustration"><Icon name="Headphones" size={52}/><span>Support &amp; guidance</span></div></div><div className="faq-list help-faq"><FaqItem question="Do I need an account?" answer="No. Utirekha tools are open to use without registration."/><FaqItem question="Does Utirekha upload the text I enter?" answer="The tools are designed for local browser processing. Tool inputs are not intentionally sent to an Utirekha database."/><FaqItem question="Can I use the tools on my phone?" answer="Yes. Utirekha is responsive and works in modern mobile and desktop browsers."/><FaqItem question="Why does a tool not work in my browser?" answer="Some functions require a modern browser feature such as Web Crypto or Clipboard access. Make sure the page is served over HTTPS, update your browser and try again."/><FaqItem question="Are random results cryptographically secure?" answer="No. Random team assignments, number picks, coin flips, dice and wheel results are intended for casual use only."/><FaqItem question="How can I report a problem?" answer="Use the contact page to prepare a report with the tool name, browser details and steps to reproduce. The current form prepares a message locally and does not send it automatically."/><FaqItem question="Can I request a new utility?" answer="Yes. Prepare a feature suggestion through the contact page and describe the task it should solve." /></div><div id="report" className="report-cta"><div><h3>Found something that needs attention?</h3><p>Include the tool name and steps to reproduce the issue.</p><p>Prefer email? <a href="mailto:khelkutumb@gmail.com?subject=Utirekha%20problem%20report">khelkutumb@gmail.com</a></p></div><Link className="button button-primary" to="/contact">Report an issue <Icon name="ArrowRight" size={14}/></Link></div></>;
}
function PrivacyContent() {
  return <div className="legal-document"><p className="legal-updated">Effective date: December 6, 2026</p><h2>1. Overview</h2><p>Utirekha is designed as a browser-first utility platform. You can use the currently available tools without creating an account. Most tool inputs are processed in your browser and are not submitted to an Utirekha application database.</p><h2>2. Information you enter into tools</h2><p>Text, names, JSON, passwords, dates and other values entered into a utility are used by that tool to create the result. The current utility set does not intentionally transmit those inputs to Utirekha servers or persist them in a user database. Some results may remain visible in the current page until you clear the page or close the tab.</p><p>Do not enter highly sensitive information into any website unless you have independently assessed whether it is appropriate.</p><h2>3. Password and cryptography utilities</h2><p>Password generation and password-characteristic checks run in the browser. Passwords are not sent to an Utirekha account database. Hash generation uses browser-supported cryptographic APIs. The password checker is a local heuristic and does not check breached-password databases.</p><h2>4. Website operations and service providers</h2><p>The website is delivered using Cloudflare infrastructure. Like other internet services, infrastructure providers may process technical request information such as IP address, request time, browser and device information, and security-related logs to deliver and protect the service. Utirekha does not currently offer an account system or intentionally collect tool content through these operations.</p><h2>5. Advertising and Adsterra</h2><p>Utirekha may display advertising provided by Adsterra, including banner, native, social-bar and popunder formats, and may provide clearly labelled sponsored links. Advertising scripts are not loaded unless you choose to accept optional advertising. If you accept, Adsterra and its partners may process technical information such as your IP address, browser and device details, the page or referrer URL, ad views and interactions, and identifiers stored through cookies or similar technologies. Their processing is governed by their own privacy terms. Utirekha does not intentionally send text, passwords, files or other values entered into its utility tools to Adsterra.</p><h2>6. Cookies and local preferences</h2><p>The site stores your selected light or dark theme in local browser storage. If you accept advertising, third-party advertising scripts may also use cookies or similar technologies. You can reject advertising or change your choice later using the Ad settings control in the footer. See the Cookie Policy for details.</p><h2>7. Third-party links</h2><p>Some pages may link to third-party websites. Their privacy practices are governed by their own policies.</p><h2>8. Changes</h2><p>This policy may be updated as the website or its infrastructure changes. The effective date above will be revised when material changes are made.</p><h2>9. Contact</h2><p>For support, privacy questions, feedback or reports, email <a href="mailto:khelkutumb@gmail.com">khelkutumb@gmail.com</a>. The Contact page opens an email draft for you to review and send.</p></div>;
}
function TermsContent() {
  return <div className="legal-document"><p className="legal-updated">Effective date: December 6, 2026</p><h2>1. Agreement</h2><p>By accessing Utirekha, you agree to these terms. If you do not agree, do not use the website or its tools.</p><h2>2. Permitted use</h2><p>You may use the tools for lawful personal, educational and professional tasks. You must not misuse the service, attempt to disrupt its availability, reverse engineer protected infrastructure, or use it to violate another person's rights.</p><h2>3. Tool results</h2><p>Results are provided for convenience. You are responsible for checking outputs before relying on them. Casual random tools are not designed for lotteries, regulated draws, gambling or security-sensitive selection.</p><h2>4. No account or persistent workspace</h2><p>The current platform does not require registration and does not provide cloud-saved tool histories or user workspaces. Do not assume data entered in one browser session will be available later.</p><h2>5. Advertising and third-party services</h2><p>Utirekha may display third-party advertising and clearly labelled sponsored links. Optional advertising scripts are loaded only after you accept advertising. Advertisers and linked services operate independently and are responsible for their own content, offers, privacy practices and terms. An advertisement is not an endorsement by Utirekha. You can reject optional advertising and continue using the tools.</p><h2>6. Availability and changes</h2><p>Tools may be updated, changed, temporarily unavailable or removed. We do not guarantee uninterrupted access or that every tool will meet every particular requirement.</p><h2>7. Intellectual property</h2><p>The Utirekha name, visual identity, website design and original content are protected by applicable intellectual-property laws. Do not imply that you own or operate Utirekha.</p><h2>8. Limitation</h2><p>To the extent permitted by law, Utirekha is provided without warranties and you use it at your own discretion. Nothing in these terms excludes rights that cannot legally be excluded.</p><h2>9. Updates</h2><p>These terms may be revised when the service changes. Continued use after an update means you accept the revised terms to the extent permitted by law.</p></div>;
}
function DisclaimerContent() {
  return <div className="legal-document"><p className="legal-updated">Effective date: December 6, 2026</p><h2>General information</h2><p>Utirekha provides general-purpose utilities for convenience. Results may be incomplete, approximate or unsuitable for a particular workflow. Review outputs before using them in important work.</p><h2>Random tools</h2><p>Random team, name, number, coin, dice and wheel utilities are intended for casual selections. They are not certified random-draw systems and must not be represented as cryptographically secure, audited, regulated or suitable for lotteries, gambling, prizes requiring formal fairness or security-sensitive decisions.</p><h2>Password tools</h2><p>Password generation uses browser cryptographic randomness, but password quality also depends on storage, uniqueness, account security and the services where a password is used. The strength checker is an educational heuristic. It does not guarantee security or test known breaches.</p><h2>Developer and conversion tools</h2><p>Validate converted data and check edge cases before using it in production systems. Base64 and URL encoding are not encryption. Hashes are not encryption and should not be used as a password-storage system without a purpose-built password hashing method.</p><h2>QR codes and generated content</h2><p>Check the destination or content of a QR code before sharing or scanning it. Generated placeholder content, dates and colors are not recommendations or endorsements.</p><h2>External services</h2><p>Utirekha may rely on browser features and service providers. Compatibility, availability and behavior can differ between browsers and devices.</p></div>;
}
function CookieContent() {
  return <div className="legal-document"><p className="legal-updated">Effective date: December 6, 2026</p><h2>1. Current browser storage</h2><p>Utirekha stores your selected light or dark theme and your optional advertising choice in local browser storage. These preferences are stored on your device and are not tool inputs.</p><h2>2. Essential technical operations</h2><p>Cloudflare may use technical mechanisms needed to deliver, secure and protect the website. These are part of the hosting and security service.</p><h2>3. Advertising technologies</h2><p>If you accept optional advertising, Adsterra scripts may set or read cookies or use similar technologies such as browser storage or identifiers to deliver, measure and limit advertising, prevent fraud and understand ad interactions. Adsterra may also process technical information such as IP address, browser and device information, page URL and referrer. These technologies are controlled by the third-party advertising provider and are subject to its own policies.</p><h2>4. Managing preferences</h2><p>You can reject optional advertising when prompted or change your choice later using the Ad settings control in the site footer. If you reject advertising, Utirekha does not load the Adsterra advertising scripts. You can also clear local site data through your browser settings; doing so may reset your theme and advertising preferences.</p></div>;
}
function NotFound() {
  return <section className="not-found page-container"><div className="not-found-symbol">404</div><span className="section-kicker">Page not found</span><h1>This page isn't here.</h1><p>The link may be outdated or the page may have moved.</p><Link className="button button-primary" to="/">Go to homepage <Icon name="ArrowRight" size={15}/></Link></section>;
}

export default App;
