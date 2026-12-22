// Editorial seeds let the two paths work offline without uploading a reading list.
const catalog=[
 ['수레바퀴 아래서','헤르만 헤세','독일','소설','성장 학교 자유','한 학생의 일상을 따라가며 개인의 기질과 사회의 기대가 만나는 지점을 봅니다.'],
 ['페스트','알베르 카뮈','프랑스','소설','연대 삶 사회','도시의 위기를 기록하는 목소리에서 서로를 돌보는 마음의 의미를 묻습니다.'],
 ['자기만의 방','버지니아 울프','영국','에세이','자유 여성 글쓰기','글을 쓰는 사람에게 필요한 시간과 장소를 생각하게 하는 산문입니다.'],
 ['밤의 비행','앙투안 드 생텍쥐페리','프랑스','소설','책임 고독 여행','야간 우편 비행을 둘러싼 기다림과 책임을 그립니다.'],
 ['호밀밭의 파수꾼','J. D. 샐린저','미국','소설','성장 고독 도시','낯선 도시를 걷는 소년의 목소리에 귀 기울이는 성장소설입니다.'],
 ['카탈로니아 찬가','조지 오웰','영국','인문·사회','전쟁 역사 사회','직접 겪은 스페인 내전을 한 작가가 기억하고 기록한 책입니다.'],
 ['이토록 평범한 미래','김연수','한국','소설','기억 시간 이야기','과거와 미래에 관한 이야기가 한 사람의 현재를 어떻게 바꾸는지 살핍니다.'],
 ['백년의 고독','가브리엘 가르시아 마르케스','콜롬비아','소설','역사 가족 기억','한 마을과 가족의 여러 세대를 따라 시간의 반복을 읽습니다.'],
 ['보이지 않는 도시들','이탈로 칼비노','이탈리아','소설','도시 기억 여행','상상 속 도시들을 지나며 익숙한 공간도 새롭게 바라봅니다.'],
 ['향모를 땋으며','로빈 월 키머러','미국','과학','자연 생태 연대','식물을 관찰하는 과학자의 시선과 자연에서 배운 이야기가 만납니다.'],
 ['설국','가와바타 야스나리','일본','소설','고독 자연 사랑','눈 덮인 고장의 빛과 소리가 인물들의 거리를 드러냅니다.'],
 ['변신','프란츠 카프카','체코','소설','가족 노동 고독','한 가족의 일상에 찾아온 낯선 변화를 통해 쓸모와 관계를 묻습니다.'],
 ['명상록','마르쿠스 아우렐리우스','로마','철학','삶 책임 자유','자신에게 건네는 짧은 문장들에서 하루를 다루는 태도를 읽습니다.'],
 ['오만과 편견','제인 오스틴','영국','소설','가족 여성 사랑','재치 있는 대화 속에서 첫인상과 판단이 빚어내는 상황을 살핍니다.'],
 ['채식주의자','한강','한국','소설','몸 자유 가족','여러 인물의 시점을 통해 한 사람의 선택을 둘러싼 긴장을 그립니다.'],
 ['시지프 신화','알베르 카뮈','프랑스','철학','삶 자유 부조리','삶의 의미를 찾는 사람과 그 물음에 답하지 않는 세계를 함께 생각합니다.']
].map(([title,author,country,category,topics,intro])=>({title,author,country,category,topics,intro}))
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().replace(/[\p{P}\p{S}\s]/gu,'')
export function unseen(books,rows){
 const seen=new Set(books.flatMap(b=>[b.title,b.originalTitle]).filter(Boolean).map(normalize))
 return rows.filter(b=>{
  const key=normalize(b.title)
  if(!key||seen.has(key))return false
  seen.add(key)
  return true
 })
}
export function suggestions(books,archive,extra=[]){
 const source=books.map(b=>{
  const entry=archive.books[b.id]||{}
  const read=b.status==='완독'||entry.history?.some(h=>h.status==='완독')
  const words=[b.topics,b.keywords,b.genre,b.title,entry.journal?.question,entry.sections?.themes?.personal].join(' ')
  return {b,words,weight:read?3+(Number(b.rating)||0)/3:b.status==='읽는 중'?2:0}
 })
 const scored=unseen(books,[...extra,...catalog]).map(candidate=>{
  const newAuthor=!books.some(b=>normalize(b.author)===normalize(candidate.author))
  const newCountry=!books.some(b=>b.country===candidate.country)
  const newGenre=!books.some(b=>b.category===candidate.category)
  const anchors=source.map(({b,words,weight})=>{
   const keyword=candidate.topics.split(' ').find(w=>words.includes(w))
   const author=normalize(b.author)===normalize(candidate.author)
   const country=b.country===candidate.country,genre=b.category===candidate.category
   return {book:b,score:(author?10:0)+(country?3:0)+(genre?4:0)+(keyword?6:0)+weight,
    reason:author?'같은 작가의 다른 작품':keyword?'‘'+keyword+'’이라는 공통 주제':country?candidate.country+' 문학':genre?candidate.category+' 분야':'새로운 분야'}
  }).sort((a,b)=>b.score-a.score)
  const anchor=anchors[0]
  return {...candidate,anchor:anchor?.book.id,reason:anchor?.reason||'첫 책으로 권하는 작품',score:anchor?.score||0,
   bridge:[newCountry&&candidate.country+'의 작품',newGenre&&candidate.category+' 분야',newAuthor&&'새 작가'].filter(Boolean).join(' · '),
   distance:(newAuthor?4:0)+(newCountry?4:0)+(newGenre?3:0)+Math.min(anchor?.score||0,8)/4}
 })
 const similar=scored.sort((a,b)=>b.score-a.score).slice(0,3)
 const beyond=scored.filter(row=>!similar.includes(row)&&row.bridge).sort((a,b)=>b.distance-a.distance).slice(0,3)
 return {similar,beyond,at:new Date().toISOString()}
}
