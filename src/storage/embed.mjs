// Le fichier autonome doit pouvoir importer un bilan sans serveur ni module externe.
import {readFileSync,writeFileSync} from 'node:fs'

const index=new URL('../../index.html',import.meta.url)
const html=readFileSync(index,'utf8')
const source=readFileSync(new URL('./profile.mjs',import.meta.url),'utf8')
const rules=source.split('export const toLegacy')[0].replace('export function validateBackup','function validateBackup')
const start=html.indexOf('// Début profil autonome')
const end=html.indexOf('// Fin profil autonome')
if(start<0||end<=start||rules.includes('export '))throw Error('Vérifier les limites du bloc de validation')
const garden=readFileSync(new URL('../../docs/jardin/potager.js',import.meta.url),'utf8').split("if(typeof module")[0]
const next=html.slice(0,html.indexOf('\n',start)+1)+
  'const {formats,validateBackup}=(()=>{\n'+rules+'return {formats,validateBackup}\n})()\n'+
  'const gardenRules=(()=>{\n'+garden+'return potager\n})()\n'+html.slice(end)
if(next!==html){
  if(process.argv.includes('--check'))throw Error('Exécuter node src/storage/embed.mjs')
  writeFileSync(index,next)
}
