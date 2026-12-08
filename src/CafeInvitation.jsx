import React from 'react'
import './cafeInvitation.css'

export default function CafeInvitation({config}){
 return <section className="cafe-invitation" aria-label="책방지기의 초대장">
  <p className="invitation-kicker">유령단 · 눈사람 유령이 남긴 흔적</p>
  <span className="invitation-seal" aria-hidden="true">✉</span>
  <h2>당신을 북카페에 초대합니다</h2>
  <p>반가운 손님께,</p>
  <p>좋아하는 책 한 권과 따뜻한 차 한 잔을 준비했습니다. 서두르지 않고 머물러 주세요. 오늘의 자리는 당신을 위해 비워 두었습니다.</p>
  <p className="invitation-signature">{config.title} · 책방지기 드림</p>
  <p>책 여는 시간 10:00 · 책 닫는 시간 20:00</p><h3>이곳의 작은 이야기</h3>
  <p>{config.intro}</p>
  <p>눈사람처럼 잠시 머물다 사라지고, 유령처럼 희미한 흔적을 남기는 공간. 책과 음료 곁에서 사라지는 것과 남아 있는 것을 함께 생각합니다. 우리는 유령단입니다.</p>
  <h3>초대받은 공간 둘러보기</h3>
  <svg className="invitation-map" viewBox="0 0 460 430" role="img" aria-labelledby="cafe-map-title cafe-map-desc">
   <title id="cafe-map-title">북카페 미니맵</title><desc id="cafe-map-desc">북쪽 벽의 분야별 서가, 가운데 굿즈 진열대, 동쪽 커피 바와 입구, 남쪽 독서 좌석을 넓은 통로로 나누었습니다. 입구 밖 테라스에 소식 파일철이 있습니다. 서쪽 계단은 2층으로, 안쪽 통로는 영화관으로 이어집니다.</desc>
   <rect x="12" y="12" width="380" height="330" rx="14" fill="#f4e8cf" stroke="#816443" strokeWidth="3"/>
   <rect x="32" y="28" width="220" height="46" rx="5" fill="#cbb89a"/><text x="142" y="57">분야별 긴 서가</text>
   <rect x="70" y="106" width="157" height="57" rx="8" fill="#d6dfc4"/><text x="148" y="141">굿즈 진열대</text>
   <path d="M270 36H371V146H270" fill="none" stroke="#8b7961" strokeWidth="18"/><text x="323" y="100">커피 바</text>
   <path d="M45 185H377" stroke="#c6b79e" strokeWidth="2" strokeDasharray="6 8"/><text x="140" y="207" fontSize="12">여유로운 통로</text>
   <rect x="212" y="210" width="100" height="33" rx="5" fill="#c6d0bf"/><text x="262" y="232" fontSize="13">필사 알코브</text>
   <text x="352" y="178" fontSize="13">초대장</text><path d="M392 162V200" stroke="#f4e8cf" strokeWidth="8"/><path d="M425 182H378" stroke="#a56534" strokeWidth="3"/><text x="423" y="209" fontSize="12">입구</text>
   <rect x="408" y="87" width="38" height="64" rx="5" fill="#8b7961"/><text x="426" y="67" fontSize="11">파일철</text>
   <rect x="66" y="256" width="230" height="58" rx="18" fill="#d9ccba"/><text x="181" y="291">소파 · 벽난로 독서</text><path d="M380 230V318" stroke="#86b8bd" strokeWidth="6"/><text x="335" y="274" fontSize="12">창가</text><text x="335" y="294" fontSize="12">소파</text>
   <rect x="18" y="90" width="23" height="233" fill="#bda989"/><text x="29" y="219" transform="rotate(-90 29 219)" fontSize="12">2층 계단</text>
   <text x="174" y="335" fontSize="12">후면 큐레이션 책장</text><path d="M52 343V370H90" stroke="#816443" strokeWidth="3" fill="none"/>
   <rect x="90" y="358" width="302" height="57" rx="12" fill="#566b61"/><text x="241" y="391" style={{fill:'#fff2d7'}}>안쪽 로비 · 5석 영화관</text>
  </svg>
  <p className="invitation-note">공간을 쉽게 찾기 위한 간략 안내도입니다.</p>
  <h3>편안히 머무는 방법</h3>
  <ol>
   <li>선별 도서 진열대에서 책방지기의 큐레이션을 살펴보세요.</li>
   <li>빈 좌석 가까이에서 E 키 또는 화면의 상호작용 버튼으로 앉고 일어날 수 있습니다.</li>
   <li>커피 바에서 음료와 온도를 선택한 뒤 수령대로 이동해 받아주세요. 굿즈는 눌러 크게 볼 수 있습니다. 가상 공간의 체험이며 실제 결제는 없습니다.</li>
   <li>미니 극장은 1층 책방 안쪽입니다. 후면 통로를 지나 로비에서 준비한 뒤 커튼을 열고 입장하세요. 책방 앞 소식 파일철에서 작품과 책방지기가 정한 시각을 확인하세요.</li>
   <li>2층 기획 전시실은 네 개의 방을 따라 한 바퀴 돌아보는 공간입니다. 마지막 방에는 전시 굿즈가 있습니다. 다과대에서 커피나 허브차를 챙기세요. 바다·숲·들판을 향한 1인 사색실은 예약 없이 이용합니다. 소파 앞 빈 공간에서 앉고, 기대기와 독서등 밝기를 조절해 보세요.</li>
  </ol>
  <p className="invitation-note">초대장은 입구 카운터에서 언제든 다시 펼칠 수 있습니다.</p>
 </section>
}
