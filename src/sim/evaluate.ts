import type { Evaluation, ExperimentDef, Metrics, ResultClass } from './types'

const RANK: Record<ResultClass, number> = { PASS: 0, WARNING: 1, FAIL: 2 }

export function worst(results: ResultClass[]): ResultClass {
  return results.reduce<ResultClass>((w, r) => (RANK[r] > RANK[w] ? r : w), 'PASS')
}

/**
 * Judge a run against its experiment's acceptance criteria. The overall result is the
 * worst criterion. An experiment that leans on hardware that does not exist yet (the
 * Pod release) is capped at WARNING whatever the model does.
 */
export function evaluate(def: ExperimentDef, m: Metrics): Evaluation {
  const criteria = def.criteria.map((c) => {
    const v = c.measure(m)
    return { id: c.id, label: c.label, threshold: c.threshold, value: c.format(v), result: c.judge(v) }
  })
  let result = worst(criteria.map((c) => c.result))
  const capReason = def.capAtWarning ?? null
  if (capReason && result === 'PASS') result = 'WARNING'
  return {
    result,
    criteria,
    observations: def.observe(m),
    conclusion: def.conclude(m, result),
    capReason,
  }
}
