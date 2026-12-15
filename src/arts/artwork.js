// The wall and the inspection view use the same original miniature print.
const prints=new Map()
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const dancer=(x,y,k,turn,skirt)=>`<g transform="translate(${x} ${y}) scale(${k}) rotate(${turn})">
 <path fill="#8e797f" opacity=".33" d="M-50 51 Q47 30 135 46L29 52Z"/>
 <path fill="none" stroke="#edcaba" stroke-width="12" d="M-13 -64L-1 30L8 44M12 -64Q24 -26 72 -36L109 -70"/>
 <path fill="#ac706c" d="M-6 20L6 29L12 49Q-7 49 -6 20M93 -60L112 -80L108 -63L90 -47Z"/>
 <path fill="none" stroke="#f1d3be" stroke-width="10" stroke-linecap="round" d="M-13 -139Q-45 -164 -69 -114L-89 -85M3 -138Q45 -126 67 -167L78 -187"/>
 <path fill="#d7a58e" d="M-18 -177Q4 -188 2 -163L-6 -148L5 -137L-25 -140L-15 -153Z"/>
 <circle cx="-8" cy="-177" r="15" fill="#533937"/><circle cx="6" cy="-185" r="10" fill="#433136"/>
 <path fill="${skirt}" d="M-23 -141L2 -135L8 -100Q68 -85 76 -41Q-9 -18 -80 -59Q-51 -86 -14 -100Z"/>
 ${repeat(14,i=>`<path fill="#fff3d8" opacity="${.18+i%4*.1}" d="M-7 -99L${i*11-76} ${-57+Math.sin(i*.22)*19}l13 1Z"/>`)}
 <path stroke="#925568" stroke-width="5" fill="none" d="M-17 -99L9 -103L38 -91M8 -102Q24 -112 26 -77"/>
 </g>`
function composition(id,kind){
 const blue=id==='ribbon',warm=id==='basin',a=id==='nocturne'?170:0
 if(id==='dusk')return `<defs><linearGradient id="violet" x2="0" y2="1"><stop stop-color="#514571"/><stop offset="1" stop-color="#e5a990"/></linearGradient></defs>
 <rect width="640" height="480" fill="url(#violet)"/>
 ${repeat(33,i=>`<circle cx="${i*167%640}" cy="${i*113%244}" r="${.65+i%3*.4}" fill="#fff5dc"/>`)}
 <path fill="#967079" d="M0 330Q310 177 640 224V480H0Z"/><path fill="#e6b987" d="M0 303L640 237V480H0Z"/>
 <circle cx="202" cy="123" r="77" fill="#ffdf9d"/>
 <path stroke="#574462" stroke-width="2.2" fill="none" d="M137 83Q203 156 276 104Q234 191 220 200L252 344M218 197l-19 5 13-15 19 20 3-15Z"/>
 ${repeat(4,i=>`<g transform="translate(${325+74*i} ${264+26*i}) scale(${.54+i*.26})">
 <path fill="#7e5465" d="M0 0L-147 78L-62 68L102 0Z"/><path fill="#fcdfb0" d="M0 0V-112A51 51 0 0 1 102-112V0H86V-110A35 35 0 0 0 16-110V0Z"/></g>`)}
 <path fill="#694e66" d="M0 449C107 404 150 361 252 344L146 393L640 428V480H0Z"/>
 ${repeat(13,i=>`<path d="M${i*53} 482q-25 -45 9 -72q-2 38 -9 72" fill="#473b55"/>`)}`
 if(id==='shell')return `<rect width="640" height="480" fill="#d8ad8a"/>
 ${repeat(15,i=>`<path stroke="#956d61" stroke-width="3" opacity=".62" d="M0 ${i*41}L640 ${i*41-121}"/>`)}
 <path fill="#fff5d6" opacity=".56" d="M0 272L318 0H567L260 480H0ZM348 480L640 63V480Z"/>
 ${dancer(493,151,1.9,9,'#b6c2c0')}${dancer(199,302,3.4,-8,'#db9293')}`
 if(kind==='ballet')return `<rect width="640" height="480" fill="${blue?'#aeb6c3':'#c7c0ac'}"/>
 ${repeat(4,i=>`<g transform="translate(${i*173-20} 0)"><path fill="#faf0d3" d="M10 204V52Q69 -21 128 52V207Z"/><path stroke="#b4b2a8" stroke-width="6" d="M69 11V207M10 86H130M10 142H130"/></g>`)}
 <path fill="#b78768" d="M0 249L640 198V480H0Z"/>${repeat(14,i=>`<path stroke="#8b6358" opacity=".6" d="M341 222L${i*80-270} 480"/>`)}
 <path fill="#f7e1b7" opacity=".55" d="M18 251L119 247L430 480H77ZM330 224L456 212L640 344V444Z"/>
 <path stroke="#835443" stroke-width="9" d="M0 195L640 158"/>
 ${dancer(475,258,.8,-8,'#ede6cf')}${dancer(blue?292:210,395,id==='shell'?1:1.47,blue?13:-9,blue?'#9fb9c9':'#edc7ba')}${dancer(565,431,1.11,19,'#b1b8ac')}`
 if(kind==='dream')return `<rect width="640" height="480" fill="${a?'#857395':'#7297a6'}"/><circle cx="${135+a}" cy="118" r="73" fill="#fbe5b0"/>
 <path fill="#e6ba82" d="M0 301L640 248V480H0Z"/><path fill="#8a6165" d="M0 295L199 254L296 268L0 332Z"/>
 ${repeat(4,i=>`<g transform="translate(${152+i*107} ${273+i*19}) scale(${.42+i*.21})">
 <path fill="#684458" d="M0 0L-180 63L50 9L138 2Z"/><path fill="#f5dfb3" d="M0 0V-149A63 63 0 0 1 126 -149V0H104V-139A41 41 0 0 0 22 -139V0Z"/></g>`)}
 <g transform="rotate(-14 190 184)"><path fill="#242837" d="M70 185Q150 162 204 191T318 167L263 202L168 215Z"/>
 <path fill="#fcdb9b" stroke="#734758" stroke-width="5" d="M146 178C181 140 229 164 238 231C262 356 183 311 188 248Q189 199 146 178Z"/><path stroke="#714054" stroke-width="4" fill="none" d="M170 172L212 202L219 274M202 204L181 210M198 232L228 242"/></g>`
 if(kind==='leaf')return `<rect width="640" height="480" fill="#e9dfbc"/><g transform="rotate(22 320 240)"><path stroke="#575735" stroke-width="6" d="M320 451Q313 230 323 42"/>
 ${repeat(18,i=>`<g transform="translate(318 ${409-i*19}) scale(${(i%2?-1:1)*(1-i*.037)} ${1-i*.035})"><path fill="${['#44634b','#8e9662','#697b49'][i%3]}" d="M0 0Q46 -135 198 -94Q126 -11 0 0"/><path stroke="#d0bc77" fill="none" stroke-width="2" d="M0 0Q82 -61 184 -90"/></g>`)}</g>`
 if(kind==='portrait')return `<rect width="640" height="480" fill="#543c36"/><ellipse cx="331" cy="241" rx="204" ry="235" fill="#293d39"/><path fill="#a56d4f" d="M119 429Q194 191 305 225L430 213Q531 322 531 442Z"/>
 <ellipse cx="323" cy="142" rx="93" ry="111" fill="#352726"/><path fill="#edb58f" d="M308 126Q333 118 374 99L415 185L390 183L373 222L355 226L365 261L278 241Z"/><path stroke="#573c39" stroke-width="5" d="M344 148L372 156"/>
 ${repeat(14,i=>`<circle cx="${272+i*8}" cy="${220+Math.sin(i*.19)*56}" r="5" fill="#eed9ae"/>`)}
 <path fill="#f6deb1" d="M197 294L370 343L500 295L459 428L360 458L245 425Z"/><path stroke="#83634f" d="M370 343L360 458"/>`
 return `<rect width="640" height="480" fill="${warm?'#eab796':'#acc4cd'}"/><circle cx="387" cy="113" r="61" fill="#fae2ad"/><path fill="#859889" d="M0 201Q198 67 295 169T640 116V320H0Z"/><path fill="#68878a" d="M0 231H640V480H0Z"/>
 ${repeat(170,i=>`<path stroke="${['#f3d69f','#a2b7af','#445f58','#efbaa8'][i%4]}" stroke-width="${3+i%6}" opacity=".52" d="M${i*127%630} ${238+i*31%238}h${10+i%42}"/>`)}
 <path fill="#544a36" d="M0 297Q148 218 129 10Q179 190 124 244L215 250L0 337Z"/>
 ${repeat(80,i=>`<ellipse cx="${i*37%247}" cy="${23+i*23%146}" rx="${22+i%14}" ry="34" fill="${['#829166','#515e41','#a2ac73','#6e7947'][i%4]}" opacity=".67"/>`)}`
}
export function printSource(work){
 if(work.src)return work.src
 if(!prints.has(work.id)){
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480" width="640" height="480">
   <defs><filter id="grain"><feTurbulence type="fractalNoise" baseFrequency=".39" numOctaves="2" stitchTiles="stitch"/></filter></defs>
   ${composition(work.id,work.kind)}<rect width="640" height="480" filter="url(#grain)" opacity=".23"/></svg>`
  prints.set(work.id,'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg))
 }
 return prints.get(work.id)
}
