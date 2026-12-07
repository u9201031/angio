import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES } from './data/categories'
import { loadCases2, loadManifestMedia, loadNotes, loadPearls, loadRules } from './data/load'
import type { Case2, DiseaseId, MediaItem, NoteText, Pearl } from './types'
import { MediaGrid } from './components/MediaGrid'
import { MediaLightbox } from './components/MediaLightbox'
import { PatientList, type PRow } from './components/PatientList'
import { CaseView, short } from './components/CaseView'
import { Devices } from './components/Devices'
import './App.css'
import './v2.css'

const DISEASES: { id: DiseaseId; label: string; rule?: string }[] = [
  { id: 'aneurysm', label: 'Aneurysm FD/coil', rule: 'Aneurysm' },
  { id: 'davf', label: 'Dural AVF', rule: 'Dural AVF' },
  { id: 'avm', label: 'AVM', rule: 'AVM' },
  { id: 'tumor', label: 'Tumor', rule: 'Tumor' },
  { id: 'ia', label: 'IA 取栓', rule: 'IA' },
  { id: 'stenting', label: 'Stenting', rule: 'Stenting' },
  { id: 'stroke', label: 'Stroke/MT' },
  { id: 'stenosis', label: 'Stenosis' },
  { id: 'mma', label: 'MMA' },
  { id: 'other', label: 'Other' },
]
type Tab = DiseaseId | 'search' | 'pearls' | 'media' | 'plist' | 'devices'

function Md({ text }: { text: string }) {
  return (
    <div className="md">
      {text.split('\n').filter((l) => l.trim()).map((l, i) => {
        const ind = /^\s{2,}-/.test(l)
        const t = l.replace(/^\s*-\s*/, '').replace(/^>\s*/, '')
        const parts = t.split(/\*\*(.+?)\*\*/g).map((p, j) => (j % 2 ? <b key={j}>{p}</b> : p))
        return <p key={i} className={/^\s*-/.test(l) ? (ind ? 'li li2' : 'li') : ''}>{parts}</p>
      })}
    </div>
  )
}

export default function App() {
  const [cases, setCases] = useState<Case2[]>([])
  const [media, setMedia] = useState<MediaItem[]>([])
  const [notes, setNotes] = useState<NoteText[]>([])
  const [pearls, setPearls] = useState<Pearl[]>([])
  const [rules, setRules] = useState('')
  const [plist, setPlist] = useState<PRow[]>([])
  const [plDis, setPlDis] = useState('all')
  const [tab, setTab] = useState<Tab>('aneurysm')
  const [sel, setSel] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [combos, setCombos] = useState<Record<string, { top: { stack: string; n: number; ids: string }[]; rows: { loc: string; n: number; ap: string; stack: string; ids: string }[]; pairs: string[] }>>({})
  const [lb, setLb] = useState<{ items: MediaItem[]; index: number } | null>(null)

  useEffect(() => {
    loadCases2().then((c) => { setCases(c); const h = decodeURIComponent(location.hash.slice(1)); if (h.startsWith('case=')) { const x = c.find((y) => y.id === h.slice(5)); if (x) { setSel(x.id); setTab(x.disease) } } else if (h === 'media' || h === 'plist' || h === 'pearls') setTab(h); else if (h.startsWith('devices')) setTab('devices') }); loadManifestMedia().then(setMedia); loadNotes().then(setNotes); loadPearls().then(setPearls); loadRules().then(setRules); fetch(import.meta.env.BASE_URL + 'angio_index/device_cards.json').then((r) => r.json()).then(setCombos)
    const onDev = (e: Event) => { setQ('dev:' + (e as CustomEvent).detail); setTab('search'); setSel(null); window.scrollTo(0, 0) }
    window.addEventListener('angio-dev', onDev)
    fetch(`${import.meta.env.BASE_URL}angio_index/patient_list.json`).then((r) => r.json()).then((d) => setPlist(d.rows))
  }, [])
  const mediaMap = useMemo(() => new Map(media.map((m) => [m.key ?? m.id, m])), [media])
  const noteMap = useMemo(() => new Map(notes.map((n) => [n.id, n])), [notes])
  const ruleSecs = useMemo(() => Object.fromEntries(rules.split('\n## ').slice(1).map((s) => [s.split('\n')[0], s.slice(s.indexOf('\n') + 1)])), [rules])
  const byDis = (d: DiseaseId) => cases.filter((c) => c.disease === d)
  const ql = q.trim().toLowerCase()
  const hits = useMemo(() => !ql ? [] : ql.startsWith('dev:') ? cases.filter((c) => c.stack && Object.values(c.stack).some((v) => Array.isArray(v) && v.some((d) => d.toLowerCase() === ql.slice(4)))) : cases.filter((c) => [c.id, c.mrn, c.date, c.dx, c.impression, c.treatment, c.devices.join(' '), c.text, ...c.merged.map((m) => m.dx + m.tx + m.devices + m.mrnRaw)].join(' ').toLowerCase().includes(ql)), [cases, ql])
  const noteHits = useMemo(() => !ql || ql.startsWith('dev:') ? [] : notes.filter((n) => (n.title + ' ' + n.date + ' ' + n.text).toLowerCase().includes(ql)), [notes, ql])
  const mediaHits = useMemo(() => !ql || ql.startsWith('dev:') ? [] : media.filter((m) => (m.name + ' ' + (m.caption ?? '')).toLowerCase().includes(ql)), [media, ql])
  const isDis = DISEASES.some((d) => d.id === tab)
  const list = tab === 'search' ? hits : isDis ? byDis(tab as DiseaseId) : []
  const selected = cases.find((c) => c.id === sel) ?? null
  const sibs = selected ? byDis(selected.disease) : []
  const si = selected ? sibs.findIndex((c) => c.id === selected.id) : -1
  const go = (id: string) => { const c = cases.find((x) => x.id === id); if (c) { setSel(id); setTab(c.disease); history.replaceState(null, '', '#case=' + id); window.scrollTo({ top: 0 }) } }
  const legacyMap = useMemo(() => { const m = new Map<string, string>(); cases.forEach((c) => c.merged.forEach((l) => m.set(l.id, c.id))); return m }, [cases])
  const switchTab = (t: Tab) => { if (DISEASES.some((d) => d.id === t)) setPlDis(t); else if (t === 'plist' && tab === 'plist') setPlDis('all'); setTab(t); setSel(null) }
  const dRule = DISEASES.find((d) => d.id === tab)?.rule
  const ruleKey = dRule ? Object.keys(ruleSecs).find((k) => k.startsWith(dRule)) : undefined
  const selRule = selected ? DISEASES.find((d) => d.id === selected.disease)?.rule : undefined
  const selRuleKey = selRule ? Object.keys(ruleSecs).find((k) => k.startsWith(selRule)) : undefined
  const learn = notes.filter((n) => !n.case)

  return (
    <div className="v2">
      <header className="top">
        <div className="top__row">
          <b className="logo">Angio Notes</b>
          <input type="search" placeholder="全域搜尋：病歷號、器材、報告內文…" value={q}
            onChange={(e) => { setQ(e.target.value); if (e.target.value) { setTab('search'); setSel(null) } }} />
        </div>
        <nav className="dnav">
          {DISEASES.map((d) => <button key={d.id} className={tab === d.id ? 'on' : ''} onClick={() => switchTab(d.id)}>{d.label} <small>{byDis(d.id).length}{plist.length > 0 && `・清單${plist.filter((r) => r.disease === d.id).length}`}</small></button>)}
          <span className="sep" />
          <button className={tab === 'devices' ? 'on' : ''} onClick={() => { switchTab('devices'); history.replaceState(null, '', '#devices') }}>器材分類</button>
          <button className={tab === 'pearls' ? 'on' : ''} onClick={() => switchTab('pearls')}>學習技巧</button>
          <button className={tab === 'media' ? 'on' : ''} onClick={() => switchTab('media')}>媒體 <small>{media.length}</small></button>
          <button className={tab === 'plist' ? 'on' : ''} onClick={() => switchTab('plist')}>病人清單 <small>{plist.length}</small></button>
        </nav>
      </header>

      <main className="body">
        {selected ? (
          <>
            <button className="back" onClick={() => setSel(null)}>← 回列表</button>
            <CaseView plist={plist} c={selected} media={mediaMap} notes={noteMap} onMedia={(items, index) => setLb({ items, index })}
              prev={sibs[si - 1]} next={sibs[si + 1]} go={go}
              rule={selRuleKey ? { key: selRuleKey, text: <Md text={ruleSecs[selRuleKey]} /> } : undefined} />
          </>
        ) : (tab === 'search' || isDis) ? (
          <>
            {ruleKey && <details className="rules" open><summary>規則歸納：{ruleKey}</summary><Md text={ruleSecs[ruleKey]} /></details>}
            {isDis && combos[tab] && <details className="rules combos"><summary>器材組合：{ruleKey || tab}</summary>
              <b>最常見核心組合</b><ul>{combos[tab].top.map((t) => <li key={t.stack}><b>{t.stack}</b> — {t.n} 例（{t.ids.split('、').map((id, i) => <span key={id}>{i ? '、' : ''}<a href={'#case=' + id} onClick={(e) => { e.preventDefault(); go(id) }}>{id}</a></span>)}）</li>)}</ul>
              <b>位置 × 典型組合</b><div className="tblwrap"><table className="ctbl"><thead><tr><th>位置</th><th>n</th><th>途徑</th><th>典型組合</th><th>病例</th></tr></thead><tbody>{combos[tab].rows.map((r) => <tr key={r.loc}><td>{r.loc}</td><td>{r.n}</td><td>{r.ap}</td><td>{r.stack}</td><td className="mono small">{r.ids}</td></tr>)}</tbody></table></div>
              {combos[tab].pairs.length > 0 && <><b>配對（n/N）</b><ul>{combos[tab].pairs.map((p) => <li key={p}>{p.replace(/\*\*/g, '')}</li>)}</ul></>}
              <p className="hint">n 小，僅反映本批病例習慣；決策式規則見「學習技巧」。點病例頁器材 chip 可篩選。</p></details>}
            {isDis && !ruleKey && <p className="hint">此類別目前只有舊筆記病例，沒有掃描報告，所以沒有規則歸納。</p>}
            {tab === 'search' && <p className="hint">{q.startsWith('dev:') ? `使用器材「${q.slice(4)}」` : `搜尋「${q}」`}：病例 {hits.length}・筆記 {noteHits.length}・圖片 {mediaHits.length}</p>}
            {isDis && <p className="hint">病人清單中此類 {plist.filter((r) => r.disease === tab).length} 筆 <button className="dchip link" onClick={() => { setTab('plist'); setPlDis(tab) }}>查看</button></p>}
            <ol className="tl">
              {list.map((c) => (
                <li key={c.id}>
                  <button className="card" onClick={() => go(c.id)}>
                    <div className="card__top"><b>{c.date || '—'}</b><span className="mono">{c.mrn || 'MRN?'}</span><span className="sum__id">{c.id}</span>
                      {c.supp.notes.length > 0 && <span className="badge">📝{c.supp.notes.length}</span>}
                      {c.supp.images.length > 0 && <span className="badge">🖼{c.supp.images.length}</span>}
                      {c.flags.length > 0 && <span className="badge warn">⚠️</span>}
                    </div>
                    <div className="card__dx">{c.dx || c.impression || '（未記載）'}</div>
                    <div className="card__tx">{c.treatment}</div>
                    <div className="chips">{c.devices.slice(0, 6).map((d) => <span key={d} className="dchip">{short(d)}</span>)}</div>
                  </button>
                </li>
              ))}
            </ol>
            {list.length === 0 && tab !== 'search' && <p className="hint">沒有病例。</p>}
            {tab === 'search' && noteHits.length > 0 && <div className="learn"><h3>筆記與學習技巧</h3>{noteHits.map((n) => { const i = n.text.toLowerCase().indexOf(ql); return (
              <details key={n.id} className="pearl-card"><summary>{n.title}（{n.date}）— …{n.text.slice(Math.max(0, i - 40), i + 80)}…</summary><pre className="note-text">{n.text}</pre></details>) })}</div>}
            {tab === 'search' && mediaHits.length > 0 && <div><h3>圖片</h3><div className="media-grid">{mediaHits.map((m, i) => (
              <button key={m.id} type="button" className="media-tile" onClick={() => setLb({ items: mediaHits, index: i })}><img src={m.url} alt={m.name} loading="lazy" /><span className="media-tile__name">{m.caption}</span></button>))}</div></div>}
            {tab === 'search' && hits.length + noteHits.length + mediaHits.length === 0 && <p className="hint">找不到結果。</p>}
          </>
        ) : tab === 'pearls' ? (
          <div className="learn">
            {CATEGORIES.map((cat) => {
              const ps = pearls.filter((p) => p.category === cat.id); const ns = learn.filter((n) => n.category === cat.id)
              if (!ps.length && !ns.length) return null
              return (
                <section key={cat.id}><h3>{cat.label}</h3>
                  {ns.filter((n) => (n.id.startsWith('R') || n.id.startsWith('D'))).map((n) => <details key={n.id} className="rules" open><summary>{n.title}</summary><Md text={n.text} /></details>)}
                  {ps.map((p) => <p key={p.id} className="pearl">• {p.text}</p>)}
                  {ns.filter((n) => !(n.id.startsWith('R') || n.id.startsWith('D'))).map((n) => <details key={n.id} className="note"><summary>{n.title}（{n.date}）</summary><pre>{n.text}</pre></details>)}
                </section>)
            })}
          </div>
        ) : tab === 'devices' ? (
          <Devices go={go} />
        ) : tab === 'media' ? (
          <MediaGrid items={media} onOpen={(i) => setLb({ items: media, index: i })} />
        ) : (
          <PatientList rows={plist} query={q} dis={plDis} setDis={setPlDis} diseases={DISEASES} onOpenCase={(id) => go(legacyMap.get(id) ?? id)} />
        )}
      </main>
      {lb && <MediaLightbox items={lb.items} index={lb.index} onClose={() => setLb(null)} onIndex={(index) => setLb((p) => (p ? { ...p, index } : p))} />}
    </div>
  )
}
