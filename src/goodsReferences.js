export const REFERENCE_GOODS={
 '유령 인형':['plush',0,0], '눈사람 인형':['plush',1,0], '눈사람 실내화':['plush',0,1],
 '녹은 눈사람 모양 냉장고 마그넷':['plush',1,1], '독서하는 유령 소형 조각상':['bookmarks',1,0],
 '과일 모양 투명 책갈피':['bookmarks',0,1], '투명 유령 책갈피':['bookmarks',1,1],
 '눈사람 책갈피':['bookmarks',0,0], '티백 모양 책갈피':['charms',0,0],
 '유령단 키링':['charms',1,0], '녹은 눈사람 키링':['charms',0,1], '샤워하는 눈사람 책갈피':['charms',1,1]
}
export const goodsAsset=name=>`${import.meta.env?.BASE_URL||'/'}goods/${name}.png`
