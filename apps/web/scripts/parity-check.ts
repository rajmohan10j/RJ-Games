// Parity Check Script - replica-diff
// Compares ChessStream features against Chess.com feature matrix

import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
// Project root is three levels up from scripts/ (apps/web/scripts -> apps/web -> apps -> project root)
const PROJECT_ROOT = path.join(__dirname, '..', '..', '..')

interface Feature {
  feature: string
  area: string
  priority: string
  original: string
  clone: string
  notes: string
}

function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') {
      inQuotes = !inQuotes
    } else if (char === ',' && !inQuotes) {
      result.push(current)
      current = ''
    } else {
      current += char
    }
  }
  result.push(current)
  return result
}

function loadFeatures(): any[] {
  const csvPath = path.join(PROJECT_ROOT, 'replica', 'features.csv')
  const content = fs.readFileSync(csvPath, 'utf-8')
  const lines = content.trim().split('\n')
  const headers = parseCSVLine(lines[0])

  return lines.slice(1).map(line => {
    const values = parseCSVLine(line)
    const obj: any = {}
    headers.forEach((h, i) => obj[h] = values[i] || '')
    return obj
  })
}

function generateReport(features: any[]) {
  const total = features.length
  const implemented = features.filter(f => f.clone === 'yes').length
  const partial = features.filter(f => f.clone === 'partial').length
  const notImplemented = features.filter(f => f.clone === 'no').length

  const mustImplemented = features.filter(f => f.priority === 'must' && f.clone === 'yes').length
  const mustTotal = features.filter(f => f.priority === 'must').length
  const shouldImplemented = features.filter(f => f.priority === 'should' && f.clone === 'yes').length
  const shouldTotal = features.filter(f => f.priority === 'should').length
  const couldImplemented = features.filter(f => f.priority === 'could' && f.clone === 'yes').length
  const couldTotal = features.filter(f => f.priority === 'could').length

  console.log('╔══════════════════════════════════════════════════════════════╗')
  console.log('║                    PARITY CHECK REPORT                         ║')
  console.log('║                  ChessStream vs Chess.com                      ║')
  console.log('╚══════════════════════════════════════════════════════════════╝\n')

  console.log('OVERALL:')
  console.log(`  ✅ Implemented:  ${implemented}/${total} (${Math.round(implemented/total*100)}%)`)
  console.log(`  🔶 Partial:      ${partial}/${total} (${Math.round(partial/total*100)}%)`)
  console.log(`  ❌ Not Done:     ${notImplemented}/${total} (${Math.round(notImplemented/total*100)}%)\n`)

  console.log('BY PRIORITY:')
  console.log(`  MUST:    ${mustImplemented}/${mustTotal} (${Math.round(mustImplemented/mustTotal*100)}%)`)
  console.log(`  SHOULD:  ${shouldImplemented}/${shouldTotal} (${Math.round(shouldImplemented/shouldTotal*100)}%)`)
  console.log(`  COULD:   ${couldImplemented}/${couldTotal} (${Math.round(couldImplemented/couldTotal*100)}%)\n`)

  console.log('MISSING MUST-HAVES:')
  features.filter(f => f.priority === 'must' && f.clone !== 'yes').forEach(f => {
    console.log(`  - ${f.feature} (${f.notes})`)
  })

  console.log('\nPARTIAL IMPLEMENTATIONS:')
  features.filter(f => f.clone === 'partial').forEach(f => {
    console.log(`  - ${f.feature}: ${f.notes}`)
  })

  console.log('\nBY AREA:')
  const areas = [...new Set(features.map(f => f.area))]
  areas.forEach(area => {
    const areaFeatures = features.filter(f => f.area === area)
    const done = areaFeatures.filter(f => f.clone === 'yes').length
    const totalArea = areaFeatures.length
    console.log(`  ${area}: ${done}/${totalArea} (${Math.round(done/totalArea*100)}%)`)
  })

  // Generate markdown report
  const md = `# Parity Check Report

Generated: ${new Date().toISOString()}

## Overall
- ✅ Implemented: ${implemented}/${total} (${Math.round(implemented/total*100)}%)
- 🔶 Partial: ${partial}/${total} (${Math.round(partial/total*100)}%)
- ❌ Not Done: ${notImplemented}/${total} (${Math.round(notImplemented/total*100)}%)

## By Priority
| Priority | Implemented | Total | % |
|----------|-------------|-------|---|
| MUST     | ${mustImplemented} | ${mustTotal} | ${Math.round(mustImplemented/mustTotal*100)}% |
| SHOULD   | ${shouldImplemented} | ${shouldTotal} | ${Math.round(shouldImplemented/shouldTotal*100)}% |
| COULD    | ${couldImplemented} | ${couldTotal} | ${Math.round(couldImplemented/couldTotal*100)}% |

## Missing Must-Haves
${features.filter(f => f.priority === 'must' && f.clone !== 'yes').map(f => `- ${f.feature}: ${f.notes}`).join('\n')}

## Partial Implementations
${features.filter(f => f.clone === 'partial').map(f => `- ${f.feature}: ${f.notes}`).join('\n')}

## By Area
| Area | Implemented | Total | % |
|------|-------------|-------|---|
${areas.map(area => {
  const areaFeatures = features.filter(f => f.area === area)
  const done = areaFeatures.filter(f => f.clone === 'yes').length
  const totalArea = areaFeatures.length
  return `| ${area} | ${done} | ${totalArea} | ${Math.round(done/totalArea*100)}% |`
}).join('\n')}

## Differentiators (ChessStream Only)
| Feature | Status |
|---------|--------|
| Native YouTube Streaming | ✅ Implemented |
| AI Mentor Analysis | ✅ Implemented |
| Personalized Puzzle Generation | ✅ Implemented |
| Annotated Game Replay | ✅ Implemented |

---
*Report generated by replica-diff*
`

  const outputPath = path.join(PROJECT_ROOT, 'replica', 'parity-report.md')
  fs.writeFileSync(outputPath, md)
  console.log(`\n📄 Full report saved to: ${outputPath}`)
}

const features = loadFeatures()
generateReport(features)