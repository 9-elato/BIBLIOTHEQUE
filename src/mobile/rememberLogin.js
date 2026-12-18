// Optional local account hint for the legacy sign-in form. Never cache credentials.
const key='mll-login-email-v1'
export function loginEmail(){
 try{
  const value=localStorage.getItem(key)||''
  return /^[^\s@]+@[^\s@]+$/.test(value)?value:''
 }catch{return ''}
}
export function setLoginEmail(email){
 try{
  if(email)localStorage.setItem(key,email.trim())
  else localStorage.removeItem(key)
  return true
 }catch{return false}
}
export function maskedEmail(email){
 const [user,host]=email.split('@')
 return user.slice(0,1)+'•••@'+host
}
export function entryMethod(server,hasDevice,hasEmail){
 if(hasDevice)return 'login'
 if(server==='ready'&&hasEmail)return 'link'
 if(server==='missing'&&hasEmail)return 'email'
 return 'access'
}
