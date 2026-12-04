export const SITE_TITLE='Ma Petite BIBLIOTHÈQUE'

// Keep the running app consistent even when a previous HTML shell was cached.
if(typeof document!=='undefined'){
 document.title=SITE_TITLE
 for(const [attribute,key] of [['name','application-name'],['property','og:title'],['property','og:site_name'],['name','twitter:title']]){
  let meta=document.head.querySelector(`meta[${attribute}="${key}"]`)
  if(!meta){meta=document.createElement('meta');meta.setAttribute(attribute,key);document.head.appendChild(meta)}
  meta.content=SITE_TITLE
 }
}
