import React from 'react'
import {createRoot} from 'react-dom/client'
import {db} from './backend.js'
import AccountSync from './AccountSync.jsx'
import GameLaunch from './GameLaunch.jsx'
import './siteIdentity.js'
import './gameLaunch.css'

const root=import.meta.hot?.data.root??createRoot(document.getElementById('root'))
if(import.meta.hot)import.meta.hot.data.root=root
root.render(<AccountSync db={db} renderPending>{(session,startup)=><GameLaunch session={session} startup={startup}/>}</AccountSync>)
