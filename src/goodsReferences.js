export const REFERENCE_GOODS={
 '유령 실내화':['ghost-slippers',0,0,1,1],
 '세 단 눈사람 인형':['snow-series',0,0,3,3],'동그란 눈사람 인형':['snow-series',1,0,3,3],'녹은 눈사람 인형':['snow-series',2,0,3,3],
 '세 단 눈사람 마그넷':['snow-series',0,1,3,3],'동그란 눈사람 마그넷':['snow-series',1,1,3,3],
 '세 단 눈사람 키링':['snow-series',0,2,3,3],'동그란 눈사람 키링':['snow-series',1,2,3,3],
 '세 단 눈사람 조각상':['snow-objects',0,1,3,3],'동그란 눈사람 조각상':['snow-objects',1,1,3,3],'녹은 눈사람 조각상':['snow-objects',2,1,3,3],
 '세 단 눈사람 슬라임':['snow-objects',0,2,3,3],'동그란 눈사람 슬라임':['snow-objects',1,2,3,3],'녹은 눈사람 슬라임':['snow-objects',2,2,3,3],
 '세 단 눈사람 책갈피':['snow-objects',0,0,3,3],'동그란 눈사람 책갈피':['snow-objects',1,0,3,3],'녹은 눈사람 책갈피':['snow-objects',2,0,3,3],
 '여우 눈사람 책갈피':['snow-objects',0,0,3,3],'래브라도 눈사람 책갈피':['snow-objects',0,0,3,3],'유령 캐릭터 눈사람 책갈피':['snow-objects',0,0,3,3],
 '유령 인형':['plush',0,0], '눈사람 인형':['plush',1,0], '눈사람 실내화':['plush',0,1],
 '녹은 눈사람 모양 냉장고 마그넷':['plush',1,1], '독서하는 유령 소형 조각상':['bookmarks',1,0],
 '과일 모양 투명 책갈피':['bookmarks',0,1], '투명 유령 책갈피':['bookmarks',1,1],
 '눈사람 책갈피':['bookmarks',0,0], '티백 모양 책갈피':['charms',0,0],
 '유령단 키링':['charms',1,0], '녹은 눈사람 키링':['charms',0,1], '샤워하는 눈사람 책갈피':['charms',1,1]
}
export const goodsAsset=name=>`${import.meta.env?.BASE_URL||'/'}goods/${name}.png`
