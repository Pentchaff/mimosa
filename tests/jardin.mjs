import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'

const page=readFileSync('docs/jardin/index.html','utf8')
const nodes={}
for(const [,id] of page.matchAll(/id="(\w+)"/g)) nodes[id]={}
const options=[]
nodes.actions={
  replaceChildren(){options.length=0},
  append(button){options.push(button)},
  get firstElementChild(){return options[0]}
}
const document={getElementById:id=>nodes[id],createElement:()=>({focus(){}})}
runInNewContext(page.split('<script>')[1].split('</script>')[0],{document})
nodes.kitchen.onclick()
assert.match(nodes.hint.textContent,/manque/)
nodes.plant.onclick()
nodes.plant.onclick()
nodes.kitchen.onclick()
options[0].onclick()
assert.match(nodes.hint.textContent,/deuxième/)
options[1].onclick()
options[0].onclick()
assert.match(nodes.stock.textContent,/2 feuilles/)
const serve=options[0].onclick
serve()
serve()
assert.match(nodes.stock.textContent,/1 feuille/)
assert.match(nodes.hint.textContent,/Merci/)
options[0].onclick()
assert.equal(nodes.stock.textContent,'Panier · 1 tomate')
console.log('Jardin, indice, service unique et nouvelle partie OK')
