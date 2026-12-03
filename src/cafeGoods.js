export const CAFE_GOODS_DETAILS={
 '여우 눈사람 책갈피':'삼각 귀와 삐뚤어진 안경을 담은 막대 없는 모양 책갈피.',
 '래브라도 눈사람 책갈피':'늘어진 베이지색 귀와 빨간 모자를 담은 막대 없는 모양 책갈피.',
 '유령 캐릭터 눈사람 책갈피':'검정 타원 눈과 물결 자락을 담은 막대 없는 모양 책갈피.',

 '유령 인형':'크림색 솜털과 물결처럼 드리워진 자락, 작은 검정 눈의 유령 인형.',
 '눈사람 인형':'포근한 크림색 몸과 올리브 니트 목도리, 당근 코의 눈사람.',
 '유령단 키링':'황동 고리에 매단 작은 천 유령. 부드러운 주름이 남긴 흔적.',
 '녹은 눈사람 키링':'녹아내린 크림색 몸, 당근 코와 작은 단추의 키링.',
 '투명 유령 책갈피':'글자가 비치는 반투명 유령과 물결 모양 가장자리.',
 '눈사람 책갈피':'책 위로 살짝 고개를 내미는 빈티지 눈사람.',
 '샤워하는 눈사람 책갈피':'옅은 빗방울 아래 녹아가는 눈사람의 종이 책갈피.',
 '티백 모양 책갈피':'반투명 유령 책갈피와 면 끈, “유령을 우려드세요” 종이 태그.',
 '과일 모양 투명 책갈피':'딸기·배·오렌지의 투명한 책갈피. 글 위에 맑은 색을 남깁니다.',
 '영화유령단 에코백':'영화 보러 가는 유령과 책 한 권을 담은 크림색 천 가방.',
 '북커버':'차분한 녹색 천과 작은 유령 라벨로 책을 감싸는 커버.',
 '노트':'기억하고 싶은 문장을 적는 실 제본 노트.',
 '달력':'책상 위에 세우는 유령단 월간 달력.',
 '큐앤에이다이어리':'하루의 질문과 답을 나란히 기록하는 Q&A 다이어리.'
}
export function goodsKind(name=''){
 for(const [pattern,kind] of [[/티백/,'tea'],[/과일/,'fruit'],[/에코백/,'bag'],[/실내화|슬리퍼/,'slippers'],[/마그넷/,'magnet'],[/키링/,'keyring'],[/조각상/,'statue'],[/인형/,'doll'],[/달력/,'calendar'],[/포스트잇/,'sticky'],[/책갈피/,'bookmark'],[/북커버/,'cover'],[/다이어리/,'diary']])if(pattern.test(name))return kind
 return 'notebook'
}
export function goodsNames(value=''){return [...new Set(value.split('\n').map(v=>v.trim()).filter(Boolean))]}
export const GOODS_CATEGORIES=['전체','책갈피·문구','인형·생활','키링·마그넷','가방·조각상']
export function goodsCategory(name){
 if(name.includes('슬라임'))return '인형·생활'
 const kind=goodsKind(name)
 if(['tea','fruit','bookmark','cover','notebook','diary','calendar','sticky'].includes(kind))return '책갈피·문구'
 if(['keyring','magnet'].includes(kind))return '키링·마그넷'
 if(['bag','statue'].includes(kind))return '가방·조각상'
 return '인형·생활'
}
