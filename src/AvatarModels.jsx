import React,{lazy} from 'react'
import GhostGLB from './GhostGLB'
import {isFoxFamily} from './avatarCharacters.js'
const FoxAvatar=lazy(()=>import('./FoxAvatar'))
const LabradorAvatar=lazy(()=>import('./LabradorAvatar'))
export default function AvatarModels(props){return props.character==='labrador'?<LabradorAvatar {...props}/>:isFoxFamily(props.character)?<FoxAvatar key={props.character} {...props}/>:<GhostGLB {...props}/>}
