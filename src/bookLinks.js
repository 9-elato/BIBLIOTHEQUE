export function aladinLink(value){
 try{const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&['aladin.co.kr','www.aladin.co.kr','aladin.kr'].includes(u.hostname)?u.href:''}catch{return ''}
}
export const aladinSearch=book=>'https://www.aladin.co.kr/search/wsearchresult.aspx?SearchTarget=All&SearchWord='+encodeURIComponent([book.title,book.author].filter(Boolean).join(' '))
