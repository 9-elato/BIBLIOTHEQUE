import React from 'react'
export function isShapedBookmark(name){return /눈사람.*책갈피|여우.*책갈피|래브라도.*책갈피|유령 캐릭터.*책갈피/.test(name)}
export default function ShapedBookmark({name}){
 const fox=name.includes('여우'),lab=name.includes('래브라도'),ghost=name.includes('유령 캐릭터'),melt=name.includes('녹은'),round=name.includes('동그란')
 return <svg viewBox="0 0 320 300" role="img" aria-label={name+' · 막대 없는 모양 책갈피'} stroke="#8a7760" strokeWidth="2" strokeLinejoin="round">
 <defs><pattern id={'paper-'+(fox?'f':lab?'l':'g')} width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="3" r=".5" fill="#a68d6c" opacity=".16"/></pattern></defs>
 <path d={melt?'M73 164Q92 135 112 149Q110 97 160 95Q208 98 207 144Q250 141 256 176Q270 199 221 201Q193 229 163 207Q126 234 103 207Q46 217 65 185Z':round?'M160 65a86 86 0 1 1-1 0Z':ghost?'M94 230Q77 212 98 178L105 101Q110 55 160 55Q211 55 216 101L223 177Q244 218 226 230L201 218L180 235L160 221L139 235L117 218Z':'M125 121C86 83 105 42 160 42C215 42 234 83 195 121C232 139 228 174 211 188C263 247 214 269 160 269C106 269 57 247 109 188C91 166 89 139 125 121Z'} fill="#f2e7d2"/>
 {fox&&<><path d="M116 71L101 24L142 54M178 54L219 24L205 79" fill="#bd783b"/><g fill="none" stroke="#463b30" strokeWidth="4" transform="rotate(-7 160 99)"><circle cx="140" cy="99" r="17"/><circle cx="180" cy="99" r="17"/><path d="M157 99h6"/></g></>}
 {lab&&<><path d="M112 83Q74 77 91 140Q110 153 121 114M208 83Q247 77 229 140Q210 153 199 114" fill="#d4b184"/><path d="M113 67Q115 27 163 28Q205 29 209 67Z" fill="#a8322e"/><path d="M194 63l35 12-35 5" fill="#a8322e"/><text x="164" y="54" textAnchor="middle" fill="#fff4e0" stroke="none" fontSize="12">UFC</text></>}
 <g fill="#332b23" stroke="none"><ellipse cx={melt?147:140} cy={melt?134:round?132:98} rx="4" ry="6"/><ellipse cx={melt?173:180} cy={melt?134:round?132:98} rx="4" ry="6"/></g>
 <path d={melt?'M158 143l22 5-22 5Z':round?'M158 144l25 6-25 6Z':'M157 108l25 6-25 6Z'} fill="#c37b39" stroke="none"/>
 {!melt&&!round&&!ghost&&<g fill="#574733"><circle cx="160" cy="164" r="4"/><circle cx="160" cy="213" r="4"/></g>}
 <text x="160" y="292" textAnchor="middle" stroke="none" fill="#72624f" fontSize="10">BOOk · 모양 그대로, 막대 없이</text>
 </svg>
}
