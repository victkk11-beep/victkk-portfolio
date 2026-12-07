import React, {lazy,Suspense,useEffect,useRef,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {AnimatePresence,motion,useReducedMotion,useScroll,useTransform} from 'motion/react';
import {chooseLanguage,greetingFor,greetingSequence,stored,navigationMode} from './language.mjs';
import {copy,projects,type Lang} from './content';
import './style.css';

const Sculpture=lazy(()=>import('./Sculpture'));
const ease=[0.22,1,0.36,1] as const;
function Arrow({diagonal=false}:{diagonal?:boolean}){return <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d={diagonal?'M5 19 19 5M5 5h14v14':'M4 12h16m-6-6 6 6-6 6'} stroke="currentColor" strokeWidth="1.5"/></svg>}
function Mark(){return <svg viewBox="0 0 40 36" fill="none" aria-hidden="true"><path d="m4 4 16 27L36 4M10 4l10 18L30 4" stroke="currentColor" strokeWidth="2"/></svg>}
function getWork(){return new URLSearchParams(location.search).get('work')}
function Intro({onDone}:{onDone:()=>void}){
 const reduced=useReducedMotion();
 const [target]=useState(()=>greetingFor(navigator.languages));
 const [words]=useState(()=>greetingSequence(target));
 const [index,setIndex]=useState(0);
 useEffect(()=>{const timers=reduced?[]:words.slice(1).map((_,i)=>setTimeout(()=>setIndex(i+1),1050+i*150));timers.push(setTimeout(onDone,reduced?300:2300));return()=>timers.forEach(clearTimeout)},[onDone,reduced,words]);
 return <motion.div className="intro" role="status" aria-label={target} initial={{y:0}} exit={{y:'-110%',transition:{duration:reduced?.15:.8,ease:[0.76,0,0.24,1]}}}>
   <motion.div className="greeting-mask" aria-hidden="true" initial={{opacity:reduced?1:0}} animate={{opacity:1}} transition={{delay:reduced?0:.5,duration:reduced?0:.8,ease}}><div className="greeting"><span className="greeting-dot"/>{reduced?target:words[index]}</div></motion.div>
 </motion.div>
}
function Artwork({kind}:{kind:string}){
 return <div className={`artwork art-${kind}`} style={{viewTransitionName:`art-${kind}`}} aria-hidden="true">{kind==='web'?<img className="radar-preview" src="/radar-updated.webp" alt="" loading="lazy" width="1440" height="900"/>:kind==='frame'?<img className="frame-preview" src="/frame-home.webp" alt="" loading="lazy" width="1896" height="927"/>:kind==='film'?<><div className="film-light"/><div className="film-frame"/><span className="film-word">FRAME</span><span className="art-caption">LIGHT / TIME / MOTION</span></>:<><div className="type-grid">{['V','i','c','t','k','k'].map((x,i)=><span key={i}>{x}</span>)}</div><span className="art-caption">FORM FOLLOWS CURIOSITY</span></>}</div>
}
function ProjectVisual({kind,label,featured}:{kind:string,label:string,featured:boolean}){
 const ref=useRef<HTMLDivElement>(null);const reduced=useReducedMotion();
 const {scrollYProgress}=useScroll({target:ref,offset:['start end','start 15%']});
 const scale=useTransform(scrollYProgress,[0,1],[.94,1]);
 return <motion.div ref={ref} className="project-image" style={{scale:featured&&!reduced?scale:1}}><Artwork kind={kind}/>{kind!=='web'&&kind!=='frame'&&<span className="draft-label">{label}</span>}<span className="project-arrow"><Arrow diagonal/></span></motion.div>
}
function App(){
 const [lang,setLang]=useState<Lang>(()=>chooseLanguage(navigator.languages,stored('localStorage','victkk-language')) as Lang);
 const [intro,setIntro]=useState(()=>!stored('sessionStorage','victkk-intro'));
 const [work,setWork]=useState(getWork);
 const saveData=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection?.saveData;
 const reduced=useReducedMotion(); const c=copy[lang]; const homeScroll=useRef(0); const replayButton=useRef<HTMLButtonElement>(null); const replaying=useRef(false);
 const project=projects.find(p=>p.id===work);
 const closeIntro=React.useCallback(()=>{setIntro(false);stored('sessionStorage','victkk-intro','1')},[]);
 useEffect(()=>{document.documentElement.lang=lang==='zh'?'zh-CN':'en';document.title=project?`${project.name[lang]} — Victkk`:'Victkk — Ideas into things'},[lang,project]);
 useEffect(()=>{const pop=()=>{setWork(getWork());requestAnimationFrame(()=>window.scrollTo(0,getWork()?0:homeScroll.current))};addEventListener('popstate',pop);return()=>removeEventListener('popstate',pop)},[]);
 useEffect(()=>{document.body.style.overflow=intro?'hidden':'';return()=>{document.body.style.overflow=''}},[intro]);
 function switchLang(){const next=lang==='zh'?'en':'zh';setLang(next);stored('localStorage','victkk-language',next)}
 function navigate(id:string|null,section?:string){
  if(!work)homeScroll.current=window.scrollY;
  const mode=navigationMode(work,id,!!history.state?.victkkInternal,!!section);
  if(mode==='back'){history.back();return}
  const update=()=>{history[mode]({victkkInternal:id?(!work||!!history.state?.victkkInternal):false},'',id?`?work=${id}`:location.pathname);flushSync(()=>setWork(id));if(section)document.getElementById(section)?.scrollIntoView({behavior:reduced?'instant':'smooth'});else window.scrollTo(0,id?0:homeScroll.current);if(id)document.querySelector<HTMLElement>('.detail h1')?.focus({preventScroll:true})};
  if(!reduced&&document.startViewTransition&&!section)document.startViewTransition(update);else update();
 }
 function jump(e:React.MouseEvent<HTMLAnchorElement>,section:string){e.preventDefault();if(work)navigate(null,section);else document.getElementById(section)?.scrollIntoView({behavior:reduced?'instant':'smooth'})}
 return <><AnimatePresence onExitComplete={()=>{if(replaying.current){replayButton.current?.focus({preventScroll:true});replaying.current=false}else document.getElementById('main')?.focus({preventScroll:true})}}>{intro&&<Intro onDone={closeIntro}/>}</AnimatePresence><div inert={intro}>
 <a className="skip-link" href="#main">{lang==='zh'?'跳到内容':'Skip to content'}</a>
 <header className={`header ${work?'header-detail':''}`}><a className="brand" href="/" onClick={e=>{e.preventDefault();navigate(null,'top')}} aria-label="Victkk home"><Mark/><span>Victkk</span></a><nav aria-label={lang==='zh'?'主导航':'Main navigation'}><a href="#work" onClick={e=>jump(e,'work')}>{c.work}</a><a href="#about" onClick={e=>jump(e,'about')}>{c.about}</a><a className="contact-nav" href="#contact" onClick={e=>jump(e,'contact')}>{c.contact}</a><button className="language" onClick={switchLang} aria-label={lang==='zh'?'Switch to English':'切换为中文'}><span className={lang==='zh'?'active':''}>中</span><span className="lang-divider">/</span><span className={lang==='en'?'active':''}>EN</span></button></nav></header>
 <main id="main" tabIndex={-1}>{work ? project ? <article className="detail"><button className="back-link" onClick={()=>navigate(null)}><Arrow/>{c.back}</button><div className="detail-title"><h1 tabIndex={-1}>{project.name[lang]}</h1><span>{project.type}</span></div><Artwork kind={project.kind}/>{project.kind==='web'?<div className="detail-copy"><h2>{lang==='zh'?'发现身边的活动。':'Discover what’s nearby.'}</h2><div><p>{lang==='zh'?'浏览西安交通大学和西安本地的讲座、比赛、展览与志愿活动，按时间、类型和地点查找。':'Explore talks, competitions, exhibitions and volunteer opportunities around Xi’an Jiaotong University and Xi’an.'}</p><a className="visit-project" href="https://nearby-social-radar-site.foliowork.workers.dev/" target="_blank" rel="noopener noreferrer">{lang==='zh'?'访问网站':'Visit website'} <Arrow diagonal/></a></div></div>:project.kind==='frame'?<div className="detail-copy"><h2>{lang==='zh'?'看球，也看好剧。':'Sports and stories.'}</h2><div><p>{lang==='zh'?'一个关于看球与影视内容的网站。':'A website for sports and screen entertainment.'}</p><a className="visit-project" href="https://frame-film-guide.foliowork.workers.dev/" target="_blank" rel="noopener noreferrer">{lang==='zh'?'访问网站':'Visit website'} <Arrow diagonal/></a></div></div>:<div className="detail-copy"><h2>{c.draft}</h2><p>{c.draftText}</p></div>}<button className="next-project" onClick={()=>navigate(projects[(projects.findIndex(p=>p.id===work)+1)%projects.length].id)}>{c.next}<Arrow/></button></article>:<section className="not-found"><h1>404</h1><p>{lang==='zh'?'这个作品还没有出现。':'This work isn’t here yet.'}</p><button onClick={()=>navigate(null)}>{c.back}</button></section>:<>
 <section className="hero" id="top"><div className="hero-copy"><span className="status-dot"/><p>{c.role}</p><h2>{c.tagline[0]}<br/>{c.tagline[1]}</h2></div><h1 className="hero-name">Victkk<span className="name-period">.</span></h1>{saveData?<div className="sculpture-fallback" role="img" aria-label="V — MZ">V</div>:<Suspense fallback={<div className="sculpture-fallback" aria-hidden="true">V</div>}><Sculpture reduced={!!reduced}/></Suspense>}<div className="hero-side"><p>{c.medium}</p><svg className="crosshair" viewBox="0 0 32 32" aria-hidden="true"><path d="M16 0v32M0 16h32M5 5l22 22M5 27 27 5" stroke="currentColor" fill="none"/></svg></div><a className="explore" href="#work" onClick={e=>jump(e,'work')}><Arrow/>{c.explore}</a><span className="hero-bottom">INDEPENDENT BY NATURE.</span></section>
 <section className="work-section" id="work"><div className="section-heading"><h2>{c.selected}</h2><span className="pending"><span/>{c.pending}</span></div><div className="work-grid">{projects.map((p,i)=><motion.a href={`?work=${p.id}`} onClick={e=>{if(e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();navigate(p.id)}}} key={p.id} className={`project project-${p.kind}`} initial={false} whileInView={reduced?{}:{opacity:1}} viewport={{once:true,amount:.15}} aria-label={(p.kind==='web'||p.kind==='frame')?p.name[lang]:`${p.name[lang]} — ${c.draft}`}><ProjectVisual kind={p.kind} label={c.draft} featured={i===0}/><div className="project-meta"><h3>{p.name[lang]}</h3><span>{p.type}</span></div><p>{p.caption[lang]}</p></motion.a>)}</div><p className="work-note">{c.note}</p></section>
 <section className="about-section" id="about"><div className="about-symbol" aria-hidden="true"><Mark/></div><div><h2>{c.aboutTitle[0]}<br/>{c.aboutTitle[1]}</h2><p>{c.aboutBody}</p><span className="signature">Victkk</span></div><span className="about-index">WEB · FILM · DESIGN</span></section>
 </>}</main>
 <footer id="contact"><div className="footer-top"><h2>{c.footer}</h2><Arrow diagonal/></div><div className="contact-line"><a href="mailto:victkk11@gmail.com">victkk11@gmail.com</a><span className="small-dot"/></div><div className="footer-bottom"><a href="/" onClick={e=>{e.preventDefault();navigate(null,'top')}}>© {new Date().getFullYear()} Victkk</a><button ref={replayButton} onClick={()=>{replaying.current=true;setIntro(true)}}>{c.replay}</button><span>{c.made}</span></div></footer>
 </div></>
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);


