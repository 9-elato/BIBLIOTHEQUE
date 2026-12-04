// Shared by the physical display and the inspection panel.
export const perfumes = [
 {id:'angeli-di-firenze',name:'엔젤 디 피렌체',brand:'산타마리아노벨라',label:'ANGELI\nDI FIRENZE',color:'#b9c3ab'},
 {id:'melograno',name:'멜로그라노',brand:'산타마리아노벨라',label:'MELOGRANO',color:'#ad8853'},
 {id:'angels-share',name:'엔젤스 쉐어',brand:'킬리안',label:'ANGELS’\nSHARE',color:'#8d542d'},
 {id:'sun-citrus',name:'햇살의 시트러스',description:'베르가모트 · 네롤리 · 가벼운 머스크',color:'#b79a66'},
 {id:'forest-study',name:'숲의 서재',description:'삼나무 · 베티버 · 마른 잎',color:'#819583'},
 {id:'old-paper',name:'오래된 종이',description:'아이리스 · 샌들우드 · 앰버',color:'#967852'},
 {id:'after-rain',name:'비 온 뒤',description:'그린 노트 · 바이올렛 · 이끼',color:'#a6b3a1'},
]
export const teas = [
 {id:'twg-happy-birthday',name:'해피 버스데이',brand:'TWG',label:'HAPPY\nBIRTHDAY',color:'#b69b63'},
 {id:'twg-white-sky',name:'화이트 스카이',brand:'TWG',label:'WHITE\nSKY',color:'#bcc6c4'},
 ...[['earl-grey','얼그레이','홍차에 베르가모트 향을 더한 차'],['hojicha','호지차','구운 찻잎의 고소한 향'],['jasmine','자스민차','찻잎과 자스민의 은은한 꽃향'],['rooibos','루이보스','부드럽고 구수한 향'],['peppermint','페퍼민트','시원하고 선명한 잎의 향'],['chamomile','캐모마일','말린 꽃의 가볍고 달큰한 향'],['white-tea','백차','연하고 섬세한 찻잎의 향'],['oolong','우롱차','꽃과 구운 잎 사이의 깊은 향']].map(([id,name,description])=>({id,name,description,color:'#52644e'})),
]
