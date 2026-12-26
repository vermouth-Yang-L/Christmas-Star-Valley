const fs = require('node:fs')
const path = require('node:path')
const esbuild = require('esbuild')

const read = file => fs.readFileSync(path.join(__dirname, file), 'utf8')
const source = file => read('src/' + file)
const dataURL = (file, mime) => 'data:' + mime + ';base64,' +
  fs.readFileSync(path.join(__dirname, 'assets', file)).toString('base64')

const licenses = [
  'LICENSE', 'licenses/3D-Christmas-Tree.txt', 'licenses/three.txt', 'licenses/cannon-es.txt'
].map(read).join('\n\n')
const gallery = Array.from({ length: 10 }, (_, i) => dataURL('gallery/' + i + '.jpg', 'image/jpeg'))
const commonStyles = ['village.css', 'ped.css', 'wonder.css', 'gear.css', 'guide.css', 'valley/atlas.css']

function build(mobile) {
  const result = esbuild.buildSync({
    absWorkingDir: __dirname,
    entryPoints: ['src/valley/atlas.js'],
    write: false,
    bundle: true,
    format: 'iife',
    target: 'es2021',
    minify: true,
    legalComments: 'inline',
    define: {
      HANDHELD: String(mobile),
      DEBUGRIDE: 'false',
      MOMENTS: JSON.stringify(gallery),
      LAND: JSON.stringify(dataURL('wide.webp', 'image/webp')),
      SONG: JSON.stringify(dataURL('sleigh.mp3', 'audio/mpeg'))
    }
  })
  const code = result.outputFiles[0].text.replace(/<\/script/gi, '<\\/script')
  const styles = commonStyles.map(source).join('\n') + (mobile ? source('pocket/mobile.css') : '')
  const panels = source('valley/panel.html') + source('valley/wonder.html') +
    source(mobile ? 'pocket/panels.html' : 'valley/guide.html')
  const game = source('ice.html')
    .replace('<body>', mobile ? '<body class="pocket">' : '<body>')
    .replace('</head>', () => '<style>' + styles + '</style></head>')
    .replace('<header>', () => panels + '<header>')
    .replace('/*CODE*/', () => code)
  // Escape inline HTML so a nested closing script cannot end the mobile shell early.
  const page = mobile
    ? source('pocket/shell.html').replace('PAYLOAD', () => JSON.stringify(game).replace(/</g, '\\u003c'))
    : game
  const name = mobile ? 'mobile.html' : 'index.html'
  const notice = '\n<!--\nAdapted from https://github.com/oxomkbk/3D-Christmas-Tree\n' + licenses + '\n-->\n'
  fs.writeFileSync(path.join(__dirname, 'dist', name), page + notice)
  console.log('Built dist/' + name)
}

fs.mkdirSync(path.join(__dirname, 'dist'), { recursive: true })
build(false)
build(true)
