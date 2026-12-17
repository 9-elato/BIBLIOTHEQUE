import React from 'react'
import {createRoot} from 'react-dom/client'
import {db} from './backend.js'
import AccountSync from './AccountSync.jsx'
import ManorDoor from './ManorDoor.jsx'
import GameLaunch from './GameLaunch.jsx'
import './siteIdentity.js'
import './gameLaunch.css'
import './invitation.css'
import './mobile/sheets.css'
import './mobile/entry.css'

const root=import.meta.hot?.data.root??createRoot(document.getElementById('root'))
if(import.meta.hot)import.meta.hot.data.root=root
function Entry(){
 const [admission,setAdmission]=React.useState(undefined)
 const enter=(session,quick=false)=>setAdmission({session,quick})
 if(admission===undefined)return <ManorDoor db={db} enter={enter}/>
 if(admission.session)return <GameLaunch session={admission.session} quick={admission.quick} startup={{ready:true}}/>
 return <AccountSync db={db} renderPending>{(session,startup)=><GameLaunch session={session} quick={admission.quick} startup={startup}/>}</AccountSync>
}
root.render(<Entry/>)
