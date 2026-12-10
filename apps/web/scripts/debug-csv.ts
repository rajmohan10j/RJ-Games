import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)
const PROJECT_ROOT = path.join(__dirname, '..', '..', '..')

const csvPath = path.join(PROJECT_ROOT, 'replica', 'features.csv')
const content = fs.readFileSync(csvPath, 'utf-8')
const lines = content.trim().split('\n')

function parseCSVLine(line: string): string[] {
  const result: string[] = []
  let current = ''
  let inQuotes = false
  for (let i = 0; i < line.length; i++) {
    const char = line[i]
    if (char === '"') inQuotes = !inQuotes
    else if (char === ',' && !inQuotes) { result.push(current); current = '' }
    else current += char
  }
  result.push(current)
  return result
}

for (let i = 1; i < lines.length; i++) {
  const line = lines[i]
  const values = parseCSVLine(line)
  const obj: any = {}
  const headers = ['feature', 'area', 'priority', 'original', 'clone', 'notes']
  for (let j = 0; j < headers.length; j++) {
    obj[headers[j]] = (values[j] || '').trim()
  }
  console.log('Area:', JSON.stringify(obj.area), '| Clone:', obj.clone, '| Feature:', obj.feature)
}