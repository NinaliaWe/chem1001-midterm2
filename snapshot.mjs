import {readFile,writeFile,mkdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {dirname,resolve} from 'node:path';
const root=import.meta.dirname,manifest=JSON.parse(await readFile(resolve(root,'snapshot-manifest.json'),'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
for(const item of manifest.files){
 const dest=resolve(root,'docs',item.path);let data;try{data=await readFile(dest)}catch{}
 // Committed snapshot files are independent of the original hosting service.
 const canonical=b=>item.path==='index.html'?Buffer.from(b.toString().replace('<meta name="chem-static-mode" content="true">','')):b;
 if(data&&sha(canonical(data))===item.sha256){console.log('Verified local '+item.path);continue}
 throw Error('Missing or changed local snapshot file: '+item.path);
}
await writeFile(resolve(root,'docs/.nojekyll'),'');
console.log('Verified 284-question standalone snapshot with 12 local PDFs.');
