import { useMemo, useState } from 'react'
import type { Case2, MediaItem, NoteText, SuppRef } from '../types'
import { PlistTable, type PRow } from './PatientList'
import { parseReport } from '../data/report'

export const short = (d: string) => d.replace(/^(Microcath|Guide|Closure|Hemostasis|FD|Stent): /, (_m, p) => (p === 'FD' ? 'FD ' : ''))
const GROUPS: [string, string][] = [['MRN', '病歷號相符'], ['same', '同日'], ['near', '鄰近日（±7天）']]
// order requested: guide -> intermediate -> microcatheter -> implant -> embolic -> closure (sheath/wire/balloon around them)
const DEV: [string, string][] = [['sheath', '鞘'], ['guide', '導引／中間導管'], ['micro', '微導管'], ['wire', '導絲'], ['balloon', '球囊'], ['implant', '植入物'], ['embolic', '栓塞劑'], ['drug', '藥物'], ['closure', '止血／縫合']]
const openDev = (d: string) => window.dispatchEvent(new CustomEvent('angio-dev', { detail: d }))

function Clamp({ items, n = 3 }: { items: string[]; n?: number }) {
  const [all, setAll] = useState(false)
  const show = all ? items : items.slice(0, n)
  return (
    <>
      <ul className="cs__list">{show.map((s, i) => <li key={i}>{s}</li>)}</ul>
      {items.length > n && <button className="cs__more" onClick={() => setAll(!all)}>{all ? '收合' : `展開全部（${items.length}）`}</button>}
    </>
  )
}

export function CaseView({ c, media, notes, onMedia, prev, next, go, plist, rule }: {
  plist: PRow[]; rule?: { key: string; text: React.ReactNode }
  c: Case2; media: Map<string, MediaItem>; notes: Map<string, NoteText>
  onMedia: (items: MediaItem[], i: number) => void
  prev?: Case2; next?: Case2; go: (id: string) => void
}) {
  const [rpt, setRpt] = useState(false)
  const p = useMemo(() => parseReport(c), [c])
  const mg = c.merged
  const imgs = c.supp.images.map((r) => ({ r, m: media.get(r.key!) })).filter((x) => x.m) as { r: SuppRef; m: MediaItem }[]
  const jump = (id: string) => document.getElementById(`${c.id}-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  const out = c.impression || p.imp || c.outcome || mg[0]?.outcome || ''
  const dx = c.dx || c.impression.split('\n')[0] || mg[0]?.dx || '（未記載診斷）'
  const tx = c.treatment || mg[0]?.tx || ''
  const stack = c.stack
  const devRows = stack ? DEV.map(([k, lab]) => [lab, stack[k]] as const).filter(([, v]) => Array.isArray(v) && v.length > 0) as [string, string[]][] : []
  const sizes = stack && typeof stack.size !== 'string' ? (stack.size as string[] | undefined) ?? [] : stack?.size ? [stack.size as string] : []
  const noteGroups = GROUPS.map(([g, label]) => ({ g, label, ns: c.supp.notes.filter((r) => r.group === g) })).filter((x) => x.ns.length)
  const plRows = c.plist.map((i) => plist[i]).filter(Boolean)
  const tagTxt = (r: SuppRef, m: MediaItem) => (r.group === 'MRN' ? (m.mrnConf === 'medium' ? 'MRN 推定' : 'MRN') : r.label)

  const strip = (list: typeof imgs) => (
    <div className="strip">
      {list.map(({ r, m }) => (
        <button key={m.id} className="strip__it" onClick={() => onMedia(imgs.map((x) => x.m), imgs.findIndex((x) => x.m === m))}>
          {m.kind === 'image' ? <img src={m.url} loading="lazy" alt="" /> : <video src={m.url} muted preload="metadata" />}
          <span className={`tag tag--${r.group}`}>{tagTxt(r, m)}</span>
        </button>
      ))}
    </div>
  )

  return (
    <article className="cv cs">
      <div className="cv__sticky">
        <div className="sum__row">
          <b>{c.date || '日期不明'}</b>
          <span className="mono">MRN {c.mrn || '未記載'}</span>
          <span className="sum__id">{c.id}</span>
          {c.flags.length > 0 && <span className="warn" title={c.flags.join('；')}>⚠️ {c.flags.length}</span>}
        </div>
        <div className="cs__jump">
          <button onClick={() => jump('s1')}>病歷</button><button onClick={() => jump('s2')}>器材</button>
          <button onClick={() => jump('s3')}>方法重點</button><button onClick={() => jump('s4')}>補充{imgs.length + c.supp.notes.length > 0 ? `（${imgs.length}圖・${c.supp.notes.length}筆記）` : ''}</button>
        </div>
      </div>

      <div className="cs__cols">
      <div className="cs__col">
      <section id={`${c.id}-s1`} className="cs__sec">
        <h3><span>1</span> 病歷整理</h3>
        <dl className="cs__dl">
          <dt>病歷號</dt><dd className="mono">{c.mrn || '未記載'}</dd>
          <dt>年齡／性別</dt><dd>{p.age || p.sex ? `${p.age ? p.age + ' 歲' : ''}${p.sex ? (p.age ? '・' : '') + p.sex : ''}` : '報告未載'}</dd>
          <dt>日期</dt><dd>{c.date || '不明'}</dd>
          <dt>診斷</dt><dd><b>{dx}</b></dd>
          {p.findings.length > 0 && <><dt>影像發現</dt><dd><Clamp items={p.findings} n={3} /></dd></>}
          <dt>治療</dt><dd>{tx || '（未記載）'}{c.loc && <span className="small">　位置：{c.loc}</span>}</dd>
          {out && <><dt>結果／IMP</dt><dd>{out}</dd></>}
        </dl>
        {mg.length > 0 && (
          <details className="cv__fold" open={c.kind === 'note'}>
            <summary>舊筆記病例 {mg.map((m) => m.id.toUpperCase()).join('、')}</summary>
            {mg.map((m) => <div key={m.id} className="mg"><b>{m.id.toUpperCase()}</b> {m.date} MRN {m.mrnRaw}<br />診斷：{m.dx}<br />治療：{m.tx}{m.devices && <><br />器材：{m.devices}</>}{m.outcome && <><br />結果：{m.outcome}</>}</div>)}
          </details>
        )}
        {c.text
          ? <>
              <button className="rpt-btn" aria-expanded={rpt} onClick={() => setRpt(!rpt)}>{rpt ? '▾ 收起報告' : '📄 看報告'}{c.pages > 1 ? `（${c.pages} 頁）` : ''}</button>
              {rpt && <div className="rpt"><h4>掃描報告全文（OCR，可能有缺字，以原件為準）</h4><pre>{c.text}</pre></div>}
            </>
          : <p className="hint small">筆記病例，無掃描報告。</p>}
      </section>

      <section id={`${c.id}-s2`} className="cs__sec">
        <h3><span>2</span> 器材選擇</h3>
        {devRows.length > 0 ? (
          <div className="cs__dev">
            {devRows.map(([lab, v]) => (
              <div key={lab} className="cs__devrow"><i>{lab}</i><span>{v.map((d) => <button key={d} className="dchip link" title="篩選使用此器材的病例" onClick={() => openDev(d)}>{d}</button>)}</span></div>
            ))}
            {sizes.length > 0 && <div className="cs__devrow"><i>尺寸</i><span>{sizes.join('、')}</span></div>}
          </div>
        ) : c.devices.length > 0 ? (
          <div className="chips">{c.devices.map((d) => <span key={d} className="dchip">{short(d)}</span>)}</div>
        ) : mg.some((m) => m.devices) ? (
          <p>{mg.map((m) => m.devices).filter(Boolean).join('；')}</p>
        ) : <p className="hint small">未記載器材。</p>}
        {devRows.length > 0 && c.devices.length > 0 && <details className="cv__fold"><summary>報告原始器材關鍵字</summary><div className="chips">{c.devices.map((d) => <span key={d} className="dchip">{short(d)}</span>)}</div></details>}
      </section>
      </div>
      <div className="cs__col">
      <section id={`${c.id}-s3`} className="cs__sec">
        <h3><span>3</span> 執行方法與重點</h3>
        {(c.approach.length > 0 || c.ap2) && <div className="chips">{(c.approach.length ? c.approach : [c.ap2!]).map((a) => <span key={a} className="dchip">{a}</span>)}</div>}
        {p.steps.length > 0
          ? <ol className="cs__steps">{p.steps.map((s, i) => <li key={i}>{s}</li>)}</ol>
          : mg.some((m) => m.tx) ? <p>{mg.map((m) => m.tx).filter(Boolean).join('；')}</p>
          : <p className="hint small">報告中沒有可辨識的手術步驟，請按「看報告」。</p>}
        {(out || c.flags.length > 0) && (
          <div className="cs__key">
            <b>重點</b>
            {out && <p>結果：{out}</p>}
            {c.flags.map((f) => <p key={f} className="warn">⚠️ {f}</p>)}
          </div>
        )}
        {rule && <details className="rules"><summary>此疾病規則歸納：{rule.key}</summary>{rule.text}</details>}
      </section>

      <section id={`${c.id}-s4`} className="cs__sec">
        <h3><span>4</span> 補充資料</h3>
        {imgs.length === 0 && noteGroups.length === 0 && plRows.length === 0 && c.links.length === 0 && <p className="hint small">沒有補充影像或筆記。</p>}
        {GROUPS.map(([g, label]) => {
          const list = imgs.filter((x) => x.r.group === g)
          if (!list.length) return null
          return g === 'near'
            ? <details key={g} className="cv__fold"><summary>影像・{label}（{list.length}）</summary>{strip(list)}</details>
            : <div key={g}><h4 className="cs__sub">影像・{label}（{list.length}）</h4>{strip(list)}</div>
        })}
        {noteGroups.map(({ g, label, ns }) => (
          <details key={g} className="cv__fold" open={g === 'MRN'}>
            <summary>筆記・{label}（{ns.length}）</summary>
            {ns.map((r) => { const n = notes.get(r.id!); return n && (
              <details key={r.id} className="note"><summary><span className={`tag tag--${r.group}`}>{r.label}</span> {n.title}（{n.date}）</summary><pre>{n.text}</pre></details>) })}
          </details>
        ))}
        {plRows.length > 0 && <details className="cv__fold"><summary>病人清單紀錄（{plRows.length}）</summary><PlistTable rows={plRows} onOpenCase={go} /></details>}
        {c.links.length > 0 && <div className="chips">相關病例：{c.links.map((l) => <button key={l.id} className="dchip link" onClick={() => go(l.id)}>{l.id} {l.label}</button>)}</div>}
      </section>
      </div>
      </div>

      <div className="cv__nav">
        <button disabled={!prev} onClick={() => prev && go(prev.id)}>‹ 上一例{prev ? ` ${prev.date}` : ''}</button>
        <button disabled={!next} onClick={() => next && go(next.id)}>{next ? `${next.date} ` : ''}下一例 ›</button>
      </div>
    </article>
  )
}
