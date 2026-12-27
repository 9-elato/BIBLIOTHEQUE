// Saved ids for the original four remain stable across the cast expansion.
// These are the approved identities only; reactions and extended lore stay out.
export const CHARACTER_PROFILES=[
 {id:'ghost',name:'여백',species:'흰 유령',family:'ghost',color:'#ffffff',model:'models/ghost_avatar.glb',personality:'말수가 거의 없고 무뚝뚝한 편입니다.',tastes:['편지','시','빗소리'],feature:'말 대신 조용히 곁을 지키는 흰 유령'},
 {id:'noa',name:'누아',species:'검은 유령',family:'ghost',color:'#24252b',model:'models/noa_ghost.glb',personality:'밤의 상영기사. 침착한 척하지만 갑자기 놀래키는 장면에는 약합니다.',tastes:['무성영화','심야 재즈'],feature:'검은 몸과 따뜻한 아이보리색 눈'},
 {id:'fox',name:'우여',species:'주황 여우',family:'fox',color:'#de873d',model:'models/fox_librarian.glb',personality:'꼼꼼한 큐레이터. 설명할 근거 없이 좋아진 책 앞에서는 당황합니다.',tastes:['추리소설','에스프레소'],feature:'황동 경첩이 달린 동그란 안경'},
 {id:'saha',name:'사하',species:'사막여우',family:'fox',color:'#dec398',model:'models/saha_fennec.glb',personality:'새로운 장소와 소리에 귀를 기울이는 호기심 많은 탐험가입니다.',tastes:['여행기','지도','소리 수집'],feature:'큰 귀와 목에 건 카메라'},
 {id:'labrador',name:'라도',species:'골든 리트리버',family:'dog',color:'#eab573',model:'models/labrador_arsenal.glb',personality:'축구를 좋아하는 아스날의 팬입니다.',tastes:['축구','아스날'],feature:'선글라스와 아스날 목도리'},
 {id:'jindo',name:'시루',species:'하얀 아기 시고르자브종',family:'dog',color:'#f4f2ec',model:'models/jindo_ufc.glb',personality:'궁금한 게 보이면 걸음을 멈추고 고개를 갸웃해요.',tastes:['UFC'],feature:'살짝 접힌 귀와 빨간 UFC 패치가 달린 회색 후드티'},
 {id:'rabbit',name:'오레',species:'흰 토끼',family:'rabbit',color:'#ffffff',model:'models/rabbit_librarian.glb',personality:'무뚝뚝한 영화 애호가. 감동하면 들키지 않으려고 선글라스를 고쳐 씁니다.',tastes:['흑백영화','재즈','밀크티'],feature:'무뚝뚝한 표정과 얇은 검정 선글라스'},
 {id:'oat',name:'오트',species:'베이지 토끼',family:'rabbit',color:'#ceac85',model:'models/oat_rabbit.glb',personality:'뾰로통한 표정으로 차와 쿠키, 작은 실험을 즐깁니다.',tastes:['차','쿠키','실험'],feature:'뾰로통한 표정, 얇은 검정 선글라스와 접힌 귀'},
]
export const CHARACTER_CHOICES=CHARACTER_PROFILES.map(({id,name})=>[id,name])
export const characterProfile=character=>CHARACTER_PROFILES.find(({id})=>id===character)||CHARACTER_PROFILES[0]
export const isGhostFamily=character=>characterProfile(character).family==='ghost'
export const isRabbitFamily=character=>characterProfile(character).family==='rabbit'
export const isDogFamily=character=>characterProfile(character).family==='dog'
export const isFoxFamily=character=>['fox','rabbit'].includes(characterProfile(character).family)
export const savedCharacter=value=>CHARACTER_CHOICES.some(([id])=>id===value)?value:'ghost'
