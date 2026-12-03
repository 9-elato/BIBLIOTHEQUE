import {build} from 'esbuild'
await build({entryPoints:['src/GroundFloor.jsx'],bundle:true,platform:'node',format:'esm',packages:'external',outfile:'outputs/bookcase-component.mjs',logLevel:'silent'})
