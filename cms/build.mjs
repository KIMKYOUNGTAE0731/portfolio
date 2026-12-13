import fs from 'node:fs'
const read=p=>fs.readFileSync(p,'utf8')
fs.mkdirSync('dist/server',{recursive:true})
fs.mkdirSync('dist/.openai',{recursive:true})
fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json')
const files={world:JSON.parse(read('web/world.json')),page:read('web/index.html'),card:read('web/card/index.html'),admin:read('web/admin.html'),photo:fs.readFileSync('web/profile.png').toString('base64'),seed:JSON.parse(read('web/content.json'))}
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(files)+';\n'+read('worker.mjs'))
