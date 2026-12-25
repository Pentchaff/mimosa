import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import assert from 'node:assert/strict'

const page=readFileSync('docs/jardin/index.html','utf8')
function element(){
  return {setAttribute(k,v){this[k]=v},append(){},focus(){}}
}
const nodes={}
for(const [,id] of page.matchAll(/id="(\w+)"/g)) nodes[id]=element()
const options=[]
nodes.actions={
  replaceChildren(){options.length=0},
  append(button){options.push(button)},
  get firstElementChild(){return options[0]}
}
const document={getElementById:id=>nodes[id],createElement:element,createElementNS:element}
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
assert.match(nodes.leaves.textContent,/× 2/)
const serve=options[0].onclick
serve()
serve()
assert.match(nodes.leaves.textContent,/× 1/)
assert.match(nodes.request.textContent,/Merci/)
options[0].onclick()
assert.equal(nodes.tomatoes.textContent,'Tomate × 1')
assert.equal(nodes.table.display,'none')
nodes.plant.onclick()
nodes.kitchen.onclick()
assert.equal(nodes.table.display,'inline')
nodes.addHerb.onclick()
assert.match(nodes.hint.textContent,/deuxième/)
nodes.cutTomato.onclick()
assert.equal(nodes.chopped.display,'inline')
nodes.addHerb.onclick()
assert.equal(nodes.dish.display,'inline')
assert.equal(nodes.leaves.textContent,'Basilic × 2')
console.log('Jardin, indice, service unique et nouvelle partie OK')
