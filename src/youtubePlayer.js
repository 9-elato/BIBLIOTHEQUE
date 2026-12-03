let pending
export function loadYoutubePlayer(){
 if(window.YT?.Player)return Promise.resolve(window.YT)
 if(pending)return pending
 pending=new Promise((resolve,reject)=>{
  const previous=window.onYouTubeIframeAPIReady
  let done=false,timer
  const fail=()=>{if(done)return;done=true;clearTimeout(timer);pending=null;script.remove();reject(new Error('YouTube player unavailable'))}
  const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.async=true;script.onerror=fail
  window.onYouTubeIframeAPIReady=()=>{previous?.();if(done)return;done=true;clearTimeout(timer);resolve(window.YT)}
  timer=setTimeout(fail,12000);document.head.appendChild(script)
 })
 return pending
}
