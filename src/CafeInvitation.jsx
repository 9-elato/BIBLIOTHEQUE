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
  <svg className="invitation-map" viewBox="0 0 440 420" role="img" aria-labelledby="cafe-map-title cafe-map-desc">
   <title id="cafe-map-title">북카페 미니맵</title>
   <desc id="cafe-map-desc">오른쪽 입구는 초대장과 ㄷ자 커피 바, 왼쪽은 분야별 진열대와 창가 소파입니다. 서쪽 계단을 오르면 2층 다과대와 1인실 3개가 있습니다. 1층 후면의 꺾인 통로로 들어가면 영화관 로비입니다. 영화관은 앞줄 2석과 단차를 높인 뒷줄 3석입니다.</desc>
   <rect x="12" y="12" width="390" height="390" rx="18" fill="#f4e8cf" stroke="#816443" strokeWidth="3"/>
   <rect x="30" y="30" width="166" height="54" rx="9" fill="#d6dfc4"/>
   <rect x="209" y="30" width="175" height="54" rx="9" fill="#e7cfb3"/>
   <text x="113" y="62">큐레이션 책장</text><text x="296" y="62">굿즈</text>
   <path d="M25 102V245" stroke="#86b8bd" strokeWidth="8"/>
   <rect x="43" y="110" width="91" height="126" rx="15" fill="#b9cbb1"/>
   <text x="88" y="166">창가</text><text x="88" y="192">1인 소파</text><text x="104" y="262">분야별 진열대</text>
   <path d="M169 134V153H215M169 196V177H215" fill="none" stroke="#537568" strokeWidth="13" strokeLinejoin="round"/>


   <text x="204" y="116">ㄱ자 소파</text>
   <path d="M288 183V106H378V183" fill="none" stroke="#b6a084" strokeWidth="12" strokeLinejoin="round"/>
   <text x="333" y="135">커피 바</text><text x="333" y="163">✉ 초대장</text>
   <path d="M402 204V247" stroke="#f4e8cf" strokeWidth="7"/>
   <path d="M428 225H354m10-7-10 7 10 7" fill="none" stroke="#a56534" strokeWidth="3"/>
   <text x="369" y="264">입구</text><text x="280" y="246">벽난로 좌식</text>
   <path d="M13 283H254m54 0h94" stroke="#816443" strokeWidth="5"/>
   <text x="282" y="306" fontSize="13">안쪽 로비 · 커튼</text>
   <rect x="41" y="302" width="178" height="9" rx="4" fill="#547269"/>
   {[96,160].map(x=><rect key={'front'+x} x={x} y="322" width="39" height="21" rx="6" fill="#786556"/>)}
   <rect x="49" y="348" width="184" height="26" rx="5" fill="#ded0b7"/>
   {[59,119,179].map(x=><rect key={'back'+x} x={x} y="350" width="39" height="21" rx="6" fill="#786556"/>)}
   <text x="200" y="384">1층 안쪽 · 5석 영화관</text>
  </svg>
  <p className="invitation-note">공간을 쉽게 찾기 위한 간략 안내도입니다.</p>
  <h3>편안히 머무는 방법</h3>
  <ol>
   <li>선별 도서 진열대에서 책방지기의 큐레이션을 살펴보세요.</li>
   <li>빈 좌석 가까이에서 E 키 또는 화면의 상호작용 버튼으로 앉고 일어날 수 있습니다.</li>
   <li>커피 바에서 음료와 온도를 선택한 뒤 수령대로 이동해 받아주세요. 굿즈는 눌러 크게 볼 수 있습니다. 가상 공간의 체험이며 실제 결제는 없습니다.</li>
   <li>미니 극장은 1층 책방 안쪽입니다. 후면 통로를 지나 로비에서 준비한 뒤 커튼을 열고 입장하세요. 극장 입구 상영표에서 작품과 책방지기가 정한 시각을 확인하세요.</li>
   <li>2층 다과대에서 커피나 허브차를 챙기세요. 바다·숲·들판을 향한 1인 사색실은 예약 없이 이용합니다. 소파 앞 빈 공간에서 앉고, 기대기와 독서등 밝기를 조절해 보세요.</li>
  </ol>
  <p className="invitation-note">초대장은 입구 카운터에서 언제든 다시 펼칠 수 있습니다.</p>
 </section>
}
