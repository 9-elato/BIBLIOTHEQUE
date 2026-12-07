import {createAnalysisHandler} from './handler.mjs'
Deno.serve(createAnalysisHandler({env:name=>Deno.env.get(name)}))
