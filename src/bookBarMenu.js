export const BOOK_COCKTAILS=[
 {name:'위대한 개츠비',image:'gatsby.svg',description:'엘더플라워 · 레몬 · 골드 스파클링',color:'#d8b567'},
 {name:'어린 왕자',image:'little-prince.svg',description:'살구 · 오렌지 · 로즈마리',color:'#e6b176'},
 {name:'한여름 밤의 꿈',image:'midsummer.svg',description:'블루베리 · 라벤더 · 라임',color:'#a99bb7'},
 {name:'노인과 바다',image:'old-man-sea.svg',description:'자몽 · 라임 · 토닉',color:'#d2dabc'},
 {name:'비밀의 화원',image:'secret-garden.svg',description:'오이 · 민트 · 엘더플라워',color:'#b8c89a'},
 {name:'이상한 나라의 앨리스',image:'alice.svg',description:'딸기 · 히비스커스 · 레몬',color:'#ce8f96'},
]
export function bookCocktail(item,zeroProof=false){return {name:item.name,description:item.description,color:item.color,vessel:'glass',temperature:'iced',coldOnly:true,straw:false,zeroProof}}
