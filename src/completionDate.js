// A completion can be unknown, a calendar year or a full ISO date.
// Never expand a remembered year to January 1 or use a note edit as a finish date.
export const isYear=value=>/^[1-9]\d{3}$/.test(value)
export const fullDate=value=>/^\d{4}-\d{2}-\d{2}$/.test(value||'')?value:''
export const completionLabel=value=>isYear(value)?value+'년':value||'미정'
export function completionError(value,start=''){
 if(!value)return ''
 if(!isYear(value)&&!fullDate(value))return '완독 연도를 네 자리로 입력해 주세요.'
 if(start&&start.slice(0,value.length)>value)return '완독일이 시작일보다 빠릅니다.'
 return ''
}
