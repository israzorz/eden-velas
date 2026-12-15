// Auditoría: busca clases usadas en src/*.tsx|ts que no tengan una regla CSS en src/estilos/*.css
const fs = require('fs')
const path = require('path')

const files = []
function walk(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory() && !p.includes('node_modules') && !p.includes('dist')) walk(p)
    else if (e.isFile() && /\.(tsx|ts)$/.test(e.name)) files.push(p)
  }
}
walk(path.join(__dirname, '..', 'src'))

const cssFiles = []
function walkCss(dir) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name)
    if (e.isDirectory()) walkCss(p)
    else if (e.isFile() && p.endsWith('.css')) cssFiles.push(p)
  }
}
walkCss(path.join(__dirname, '..', 'src', 'estilos'))

const cssText = cssFiles.map((f) => fs.readFileSync(f, 'utf8')).join('\n')

// Reúne los nombres de clase usados en className/class.
const allClasses = new Set()
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8')
  const re = /class(?:Name)?\s*=\s*(["'`])([^"'`]*)\1/g
  let m
  while ((m = re.exec(src))) {
    for (const token of m[2].split(/[\s{}(),'"`]+/)) {
      const name = token.trim()
      if (name) allClasses.add(name)
    }
  }
}

const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const missing = []
for (const c of [...allClasses].sort()) {
  if (!/[a-zA-Z0-9_-]/.test(c)) continue
  if (!new RegExp('[.#]?' + esc(c)).test(cssText)) missing.push(c)
}
console.log('--- CLASES USADAS SIN UNA REGLA CSS (auditoría de candidatas) ---')
console.log(missing.join('\n') || '(ninguna)')
console.log('total de clases usadas:', allClasses.size)
