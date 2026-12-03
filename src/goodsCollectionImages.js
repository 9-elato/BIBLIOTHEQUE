export const GOODS_COLLECTION_IMAGES={
 '세 단 눈사람 책갈피':'snowman-bookmark.webp',
 '동그란 눈사람 책갈피':'round-snowman-bookmark.webp',
 '녹은 눈사람 책갈피':'melting-snowman-bookmark.webp',
 '여우 눈사람 책갈피':'fox-snowman-bookmark.webp',
 '래브라도 눈사람 책갈피':'labrador-snowman-bookmark.webp',
 '유령 캐릭터 눈사람 책갈피':'ghost-snowman-bookmark.webp',
 '눈사람 스노볼':'snowman-snow-globe.webp',
 '유령 머그':'ghost-ceramic-mug.webp',
 '젤라또 캔들':'gelato-candle.webp',
 '얼음 큐브 키링':'ice-cube-keyring.webp',
 '독서 포스트잇':'ghost-sticky-notes.webp',
 '책갈피':'ghost-bookmark.webp',
 '여우의 삐뚤어진 안경 키링':'crooked-glasses-keyring.webp',
 '영화유령단 에코백':'cinema-tote.webp',
 '북커버':'linen-book-cover.webp',
 '노트':'ghost-notebook.webp',
 '달력':'ghost-calendar.webp',
 '큐앤에이다이어리':'qa-diary.webp',
}
export const NEW_THEMED_GOODS=['눈사람 스노볼','유령 머그','젤라또 캔들','얼음 큐브 키링']
export const collectionImage=name=>GOODS_COLLECTION_IMAGES[name]?`${import.meta.env?.BASE_URL||'/'}goods/collection/${GOODS_COLLECTION_IMAGES[name]}`:''
