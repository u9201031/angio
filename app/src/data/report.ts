import type { Case2 } from '../types'

export interface Parsed { age: string; sex: string; findings: string[]; steps: string[]; imp: string; structured: boolean }

const clean = (s: string) => s.replace(/[|｜]/g, ' ').replace(/\s+/g, ' ').trim()
const sentences = (lines: string[]) => {
  const t = clean(lines.join(' '))
  if (!t) return []
  const out: string[] = []
  for (const x of t.split(/(?<=[.。;；])\s+(?=[A-Z0-9(\[「【\u4e00-\u9fff])/).map((y) => y.trim()).filter(Boolean)) {
    if (out.length && (x.length < 14 || /^\(/.test(x))) out[out.length - 1] += ' ' + x
    else out.push(x)
  }
  return out
}

/** Split the OCR report text into findings / procedure steps / impression. Only re-orders what is written; nothing is added. */
export function parseReport(c: Case2): Parsed {
  const raw = (c.text || '').replace(/【續頁[^】]*】/g, '')
  const lines = raw.split('\n')
  const m = raw.match(/(\d{1,3})\s*Y\/?O\s*[,;]?\s*(male|female)?/i)
  const sx = (m && m[2]) || (raw.match(/\b(female|male)\b/i) || [])[1] || ''
  const age = m ? m[1] : ''
  const sex = /^f/i.test(sx) ? '女' : /^m/i.test(sx) ? '男' : ''
  let angio = -1, interv = -1, show = -1, imp = -1
  lines.forEach((l, i) => {
    if (/findings?\s*:/i.test(l)) {
      if (/iograph/i.test(l)) { if (angio < 0) angio = i } else if (interv < 0 && i > angio) interv = i
    }
    if (show < 0 && /(^|\s)(Show|ow)\s*:\s*$/i.test(l.trim())) show = i
  })
  const from = Math.max(angio, interv, show)
  lines.forEach((l, i) => { if (imp < 0 && i > Math.max(from, 0) && /^[\s(['"]*(?:IM|M|I)?P\s*:/.test(l)) imp = i })
  const stop = (i: number) => { const j = lines.findIndex((l, k) => k > i && /摘要之|收件號|列印|報告日期/.test(l)); return j < 0 ? lines.length : j }
  const end = imp >= 0 ? imp : stop(Math.max(from, 0))
  const after = (i: number) => { const l = lines[i]; const k = l.search(/:/); return k >= 0 ? [l.slice(k + 1)] : [] }
  let findings: string[] = [], steps: string[] = []
  if (interv >= 0) {
    if (angio >= 0) findings = sentences([...after(angio), ...lines.slice(angio + 1, interv)])
    steps = sentences([...after(interv), ...lines.slice(interv + 1, end)])
  } else if (show >= 0 && angio < 0) {
    steps = sentences(lines.slice(show + 1, end))
  } else if (angio >= 0) {
    findings = sentences([...after(angio), ...lines.slice(angio + 1, end)])
  }
  const impText = imp >= 0 ? clean(lines.slice(imp, stop(imp)).join(' ').replace(/^[\s(['"]*(?:IM|M|I)?P\s*:/, '')) : ''
  return { age, sex, findings, steps, imp: impText, structured: findings.length + steps.length > 0 }
}
