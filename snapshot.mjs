import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {resolve} from 'node:path';
const root=import.meta.dirname,manifest=JSON.parse(await readFile(resolve(root,'snapshot-manifest.json'),'utf8'));
const sha=b=>createHash('sha256').update(b).digest('hex');
for(const item of manifest.files){
 const dest=resolve(root,'docs',item.path);let data;try{data=await readFile(dest)}catch{}
 // The original archives supply unchanged PDFs; tracked web files override the site code.
 if(data&&sha(data)===item.sha256){console.log('Verified local '+item.path);continue}
 throw Error('Missing or changed local snapshot file: '+item.path);
}
await writeFile(resolve(root,'docs/.nojekyll'),'');
console.log(`Verified ${manifest.files.length} standalone files for ${manifest.revision}.`);
