import React,{lazy} from 'react'
import GhostGLB from './GhostGLB'
import {isFoxFamily,isDogFamily} from './avatarCharacters.js'
const FoxAvatar=lazy(()=>import('./FoxAvatar'))
const LabradorAvatar=lazy(()=>import('./LabradorAvatar'))
export default function AvatarModels(props){return isDogFamily(props.character)?<LabradorAvatar key={props.character} {...props}/>:isFoxFamily(props.character)?<FoxAvatar key={props.character} {...props}/>:<GhostGLB key={props.character} {...props}/>}
