import React from 'react'
import PanelMover from './PanelMover.jsx'

export default function MovableHud({name,className,children}){
 return <div className={className+' movable-hud'} data-movable-panel>
  <PanelMover name={name} compact foldable={false}/>
  <div className="movable-hud-content">{children}</div>
 </div>
}
