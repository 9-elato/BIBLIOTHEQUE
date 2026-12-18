import React,{useState} from 'react'

// Keep both leaves mounted so changing the window size never replaces an editor.
export default function NotebookSpread({labels,children,initialPage=0}){
 const [page,setPage]=useState(initialPage)
 const leaves=React.Children.toArray(children)
 // Native validation cannot focus a required field on the other mobile page.
 function revealInvalid(event){
  const input=event.target,leaf=input.closest('.notebook-leaf')
  if(!leaf||getComputedStyle(leaf).display!=='none')return
  event.preventDefault()
  setPage(Number(leaf.dataset.leaf))
  requestAnimationFrame(()=>{if(input.getClientRects().length)input.reportValidity()})
 }
 return <div className="notebook-spread" data-page={page} onInvalidCapture={revealInvalid}>
  <nav className="notebook-switch" aria-label="공책 페이지">
   {labels.map((label,i)=><button type="button" key={label} aria-pressed={page===i}
    onClick={()=>setPage(i)}>{i+1}쪽 · {label}</button>)}
  </nav>
  {leaves.map((leaf,i)=><div className="notebook-leaf" key={i} data-leaf={i}>
   <div className="leaf-heading"><span>{labels[i]}</span><span aria-hidden="true">0{i+1}</span></div>
   {leaf}
  </div>)}
 </div>
}
