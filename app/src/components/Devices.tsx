import { useEffect, useState } from 'react'

type Src = { t: string; u: string; k: 'mfr' | 'jr' | '2nd' }
type FD = { id: string; name: string; maker: string; dft: boolean; wires: string; vis: string; coat: string; deliv: string; resh: string; cases: string[]; casesTbc?: string[]; tbc: string[]; src: Src[] }
type Bal = { id: string; name: string; maker: string; purge: 'single' | 'dual' | 'pta'; design: string; lumen: string; wire: string; note: string; cases: string[]; casesTbc?: string[]; tbc: string[]; src: Src[] }
type Data = { updated: string; intro: string; fd: FD[]; bal: Bal[]; purge: { h: string; steps: string[]; pits: string[] }[]; design: { g: string; items: string[] }[] }

const KIND = { mfr: '廠商/IFU', jr: '期刊', '2nd': '二手整理' }
const DLAB: Record<string, string> = { compliant: '順應', 'compliant+super': '順應＋超順應', super: '超順應', semi: '半順應', 'nc?': '非順應？待確認' }

function Chips({ ids, tbc, go }: { ids: string[]; tbc?: string[]; go: (id: string) => void }) {
  if (!ids.length && !(tbc && tbc.length)) return <span className="dv__none">（您的病例中尚無）</span>
  return (
    <span className="dv__chips">
      {ids.map((id) => <button key={id} className="dchip link" onClick={() => go(id)}>{id}</button>)}
      {(tbc ?? []).map((id) => <button key={id} className="dchip link dv__tbcchip" title="型號/版本待確認" onClick={() => go(id)}>{id}?</button>)}
    </span>
  )
}
function Srcs({ src }: { src: Src[] }) {
  if (!src.length) return <span className="dv__none">無來源可附（待確認）</span>
  return <ul className="dv__src">{src.map((s) => <li key={s.u}><a href={s.u} target="_blank" rel="noreferrer">{s.t}</a> <small>［{KIND[s.k]}］</small></li>)}</ul>
}
function Tbc({ list }: { list: string[] }) {
  return list.length ? <div className="dv__tbc"><b>待確認</b><ul>{list.map((t) => <li key={t}>{t}</li>)}</ul></div> : null
}

function FdCard({ d, go }: { d: FD; go: (id: string) => void }) {
  const rows: [string, string][] = [['編織線', d.wires], ['顯影', d.vis], ['表面塗層', d.coat], ['微導管', d.deliv], ['輸送/Resheath/釋放', d.resh]]
  return (
    <article className="dv__card" id={'dev-' + d.id}>
      <h4>{d.name} <small>{d.maker}</small></h4>
      <dl>{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}{/待確認/.test(v) && <span className="dv__badge">待確認</span>}</dd></div>)}</dl>
      <div className="dv__row"><b>您的病例</b><Chips ids={d.cases} tbc={d.casesTbc} go={go} /></div>
      <Tbc list={d.tbc} />
      <Srcs src={d.src} />
    </article>
  )
}
function BalCard({ d, go }: { d: Bal; go: (id: string) => void }) {
  return (
    <article className="dv__card" id={'dev-' + d.id}>
      <h4>{d.name} <small>{d.maker}</small></h4>
      <dl>
        <div><dt>順應性</dt><dd>{DLAB[d.design] ?? d.design}{d.design === 'nc?' && <span className="dv__badge">待確認</span>}</dd></div>
        <div><dt>管腔設計</dt><dd>{d.lumen}</dd></div>
        <div><dt>導絲</dt><dd>{d.wire}</dd></div>
        <div><dt>說明</dt><dd>{d.note}</dd></div>
      </dl>
      <div className="dv__row"><b>您的病例</b><Chips ids={d.cases} tbc={d.casesTbc} go={go} /></div>
      <Tbc list={d.tbc} />
      <Srcs src={d.src} />
    </article>
  )
}

function NotesMd({ text }: { text: string }) {
  return (
    <div className="dv__notes">
      {text.split('\n').filter((l) => l.trim() && !/^\|[-| ]+\|?$/.test(l.trim()) && l.trim() !== '---').map((l, i) => {
        if (/^#{1,3}\s/.test(l)) return <h5 key={i}>{l.replace(/^#+\s*/, '')}</h5>
        const t = l.replace(/^\s*[-*]\s*/, '').replace(/^>\s*/, '')
        const cells = t.startsWith('|') ? t.split('|').map((c) => c.trim()).filter(Boolean).join('　｜　') : t
        const parts = cells.split(/\*\*(.+?)\*\*/g).map((p, j) => (j % 2 ? <b key={j}>{p}</b> : p))
        return <p key={i} className={/^\s*[-*]/.test(l) ? (/^\s{2,}/.test(l) ? 'li li2' : 'li') : ''}>{parts}</p>
      })}
    </div>
  )
}

export function Devices({ go }: { go: (id: string) => void }) {
  const [d, setD] = useState<Data | null>(null)
  const [notes, setNotes] = useState('')
  const [sec, setSecS] = useState<'fd' | 'bal' | 'note'>(() => { const h = location.hash.slice(1); return h === 'devices/bal' ? 'bal' : h === 'devices/note' ? 'note' : 'fd' })
  const setSec = (x: 'fd' | 'bal' | 'note') => { setSecS(x); history.replaceState(null, '', '#devices' + (x === 'fd' ? '' : '/' + x)) }
  useEffect(() => {
    const b = import.meta.env.BASE_URL + 'angio_index/'
    fetch(b + 'device_classes.json').then((r) => r.json()).then(setD)
    fetch(b + 'flow_diverter_deployment_notes.md').then((r) => r.text()).then(setNotes)
  }, [])
  if (!d) return <p className="hint">載入中…</p>
  const dft = d.fd.filter((x) => x.dft), non = d.fd.filter((x) => !x.dft)
  const grp = (p: Bal['purge']) => d.bal.filter((b) => b.purge === p)
  return (
    <div className="dv">
      <p className="hint">{d.intro}</p>
      <div className="dv__seg">
        <button className={sec === 'fd' ? 'on' : ''} onClick={() => setSec('fd')}>Flow diverter</button>
        <button className={sec === 'bal' ? 'on' : ''} onClick={() => setSec('bal')}>Balloon</button>
        <button className={sec === 'note' ? 'on' : ''} onClick={() => setSec('note')}>FD 部署筆記</button>
      </div>

      {sec === 'fd' && <>
        <section className="dv__sec">
          <h3>總表：DFT vs 非 DFT</h3>
          <p className="hint"><b>DFT（drawn filled tube）</b>：每條編織線本身是「外層 nitinol/CoCr＋Pt（或 Ta）內芯」的複合線，所以整個網全長可見。<b>非 DFT</b>：結構線是單一合金，顯影靠另外加入的 Pt 線或 marker。</p>
          <div className="dv__tblwrap"><table className="dv__tbl"><thead><tr><th>器材</th><th>分類</th><th>您的病例</th></tr></thead><tbody>
            {d.fd.map((x) => <tr key={x.id}><td><a href={'#dev-' + x.id} onClick={(e) => { e.preventDefault(); document.getElementById('dev-' + x.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }}>{x.name}</a></td><td><span className={'dv__tag ' + (x.dft ? 'dft' : 'non')}>{x.dft ? 'DFT' : '非 DFT'}</span></td><td><Chips ids={x.cases} tbc={x.casesTbc} go={go} /></td></tr>)}
          </tbody></table></div>
        </section>
        <section className="dv__sec"><h3><span className="dv__tag dft">DFT</span> 全長可見的複合線</h3><div className="dv__grid">{dft.map((x) => <FdCard key={x.id} d={x} go={go} />)}</div></section>
        <section className="dv__sec"><h3><span className="dv__tag non">非 DFT</span> 單一合金線＋另加顯影線/marker</h3><div className="dv__grid">{non.map((x) => <FdCard key={x.id} d={x} go={go} />)}</div></section>
      </>}

      {sec === 'bal' && <>
        <section className="dv__sec">
          <h3>依排氣方式分類</h3>
          <div className="dv__tblwrap"><table className="dv__tbl"><thead><tr><th>排氣方式</th><th>器材</th></tr></thead><tbody>
            <tr><td><b>單腔・導絲封住</b><br /><small>同一腔走導絲與充盈</small></td><td>{grp('single').map((b) => b.name).join('、')}</td></tr>
            <tr><td><b>雙腔・獨立充盈/排氣</b><br /><small>遠端有 air-purge hole</small></td><td>{grp('dual').map((b) => b.name).join('、')}</td></tr>
            <tr><td><b>PTA 同軸（負壓排氣）</b></td><td>{grp('pta').map((b) => b.name).join('、')}</td></tr>
          </tbody></table></div>
          <h3>依設計（順應性）分類</h3>
          <div className="dv__tblwrap"><table className="dv__tbl"><tbody>{d.design.map((g) => <tr key={g.g}><td><b>{g.g}</b></td><td>{g.items.join('、')}</td></tr>)}</tbody></table></div>
        </section>
        <section className="dv__sec"><h3>排氣技巧與陷阱</h3>
          <div className="dv__grid">{d.purge.map((p) => <article className="dv__card" key={p.h}><h4>{p.h}</h4><b>步驟</b><ol>{p.steps.map((s) => <li key={s}>{s}</li>)}</ol><b>陷阱</b><ul>{p.pits.map((s) => <li key={s}>{s}</li>)}</ul></article>)}</div>
          <p className="hint">依據 Scepter / Sterling / Copernic / Eclipse IFU 與 HyperGlide 510(k)；步驟為摘要，實際操作請依該器材最新 IFU。</p>
        </section>
        {(['single', 'dual', 'pta'] as const).map((p) => <section className="dv__sec" key={p}><h3>{p === 'single' ? '單腔・導絲封住' : p === 'dual' ? '雙腔・獨立排氣' : 'PTA 球囊'}</h3><div className="dv__grid">{grp(p).map((b) => <BalCard key={b.id} d={b} go={go} />)}</div></section>)}
      </>}

      {sec === 'note' && <section className="dv__sec"><h3>Flow Diverter 部署技術筆記</h3><NotesMd text={notes} /></section>}
      <p className="hint">資料整理日：{d.updated}</p>
    </div>
  )
}
