import React,{useState} from 'react'
import {loginEmail,maskedEmail,setLoginEmail} from './rememberLogin.js'

export function usePasswordLogin(){
 const [saved,remember]=useState(loginEmail)
 const [simple,select]=useState(Boolean(saved)),[email,setEmail]=useState(''),[password,setPassword]=useState(''),[save,setSave]=useState(false)
 const change=()=>{
  select(false);setEmail('');setPassword('');setSave(false)
 }
 const forget=()=>{if(setLoginEmail('')){remember('');change()}}
 const address=simple?saved:email.trim()
 async function authenticate(db){
  try{
   const {error}=await db.auth.signInWithPassword({email:address,password})
   if(error)throw Error('계정과 비밀번호 또는 연결 상태를 확인하세요.')
   if(save&&!simple)setLoginEmail(address)
  }finally{setPassword('')}
 }
 return {saved,simple,change,forget,authenticate,password,setPassword,save,setSave,email,setEmail,useSaved(){change();select(!!saved)}}
}
export function PasswordFields({login,disabled=false,legacy=false}){
 const {simple,saved,password,setPassword,email,setEmail,save,setSave}=login
 return <>
  {simple?<div className="known-reader">
   <span>{maskedEmail(saved)}</span>
   <button type="button" onClick={login.change} disabled={disabled}>계정 전환</button>
   <button type="button" onClick={login.forget} disabled={disabled}>이 기기에서 잊기</button>
  </div>:<label>{legacy?'기존 이메일':'이메일'}<input type="email" autoComplete="username" required disabled={disabled} value={email} onChange={e=>setEmail(e.target.value)}/></label>}
  <label>{legacy&&!simple?'기존 비밀번호':'비밀번호'}<input type="password" autoComplete="current-password" required disabled={disabled} value={password} onChange={e=>setPassword(e.target.value)}/></label>
  {!simple&&<label className="remember-reader"><input type="checkbox" disabled={disabled} checked={save} onChange={e=>setSave(e.target.checked)}/>이 기기에 이메일 저장 · 다음부터 비밀번호만 입력</label>}
 </>
}
