import {useLayoutEffect,useState,useSyncExternalStore} from 'react'
import {drinkSnapshot,subscribeDrink} from './cafeDrink.js'

// Let each view finish the return stroke without delaying inventory changes.
export function useCarriedItem(item){
 const [last,setLast]=useState(item)
 useLayoutEffect(()=>{if(item)setLast(item)},[item])
 return {item:item||last,returning:!item&&!!last,release:()=>setLast(null)}
}
export function useCarriedDrink(){
 return useCarriedItem(useSyncExternalStore(subscribeDrink,drinkSnapshot,drinkSnapshot))
}
