import React from 'react'

export default function AccountSettings({publisher,onSwitch}){
 return <details className="account-settings" open={publisher}>
  <summary>공개 서재 관리</summary>
  <p>공개 서재에서 수정한 책 정보는 모든 방문자에게 보입니다. 감상과 인용문은 내 기록에만 저장됩니다.</p>
  <button type="button" onClick={()=>{
   if(publisher||confirm('공개 서재 관리로 전환할까요?'))onSwitch(!publisher)
  }}>{publisher?'개인 서가로 돌아가기':'공개 서재 관리로 전환'}</button>
 </details>
}
