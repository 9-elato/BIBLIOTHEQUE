import {createAnalysisHandler} from './handler.mjs'

// The deployed path always checks the monthly policy, even for older clients.
Deno.serve(createAnalysisHandler({env:(name:string)=>Deno.env.get(name),metered:true}))
