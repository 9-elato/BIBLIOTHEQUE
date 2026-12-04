# -*- coding: utf-8 -*-
"""Standalone Korean design workbook. Ideas are proposals, not implementation claims."""
import json
from pathlib import Path
from collections import Counter

OUT = Path('outputs/spatial-workbook-2026-12-03')
OUT.mkdir(parents=True, exist_ok=True)

# Ten distinct design subjects per zone; four independent decisions per subject.
# Subject order: two materials, two junctions, two layouts, two lights, two actions.
ROWS = [
('저택 현관','실내외가 매끄럽게 이어지는 첫인상','황동 문손잡이|목재 문짝|테라스와 문턱 연결부|문틀과 벽의 접합부|우산과 신발 보관 위치|현관에서 중앙홀로 이어지는 통로|현관 벽등|문틈으로 들어오는 자연광|문 열고 닫기|우산과 외투 정리'),
('중앙홀','다음 공간이 쉽게 읽히는 조용한 중심','중앙홀 바닥 목재|안내대 상판|계단 하부와 바닥 접합부|입구 상부 몰딩 연결부|안내도 앞 대기 공간|서가와 라운지 사이 교차 동선|중앙홀 천장 조명|복도 입구의 보조광|안내도 펼치기|목적지 선택 후 자동 이동'),
('도서관 주서가','책이 많은 구역과 비워 둔 독서 공간의 구분','책장 선반 목재|책등과 양장 표지|책장 하부 걸레받이|책장과 벽 모서리 연결부|책장 사이 두 사람 통로|사다리 하부의 안전 공간|책등을 비추는 선반 조명|서가 입구의 간접광|레일 사다리 오르내리기|책을 꺼내고 제자리에 꽂기'),
('서가 T자 독서 공간','넓은 끝부분에서 자유롭게 머무는 독서','빈백 겉감|창가 소파 원단|큰 아치의 벽체 마감|실내 바닥과 들판 출입구 접합부|바닥 독서석과 통로 분리|아치 앞 풍경을 보는 빈 공간|창가 독서광|빈백 옆 낮은 조명|바닥에 앉아 독서하기|빈백에서 안전하게 일어나기'),
('벽난로 라운지','낮은 시선과 따뜻한 불빛','좌식 쿠션 원단|벽난로 석재|화구와 벽체 연결부|러그와 목재 바닥 경계|불 앞 좌석과 통로 간격|담요 바구니 위치|불꽃의 간접광|책을 위한 보조 독서광|불을 바라보며 쉬기|담요를 덮고 독서하기'),
('개인 작업실','비공개 기록과 집중하는 자리','넓은 책상 상판|독서대 목재|책상 모서리 마감|창틀과 벽 모서리 연결부|노트북과 책의 작업 여백|책상 의자 뒤 이동 공간|책상 스탠드|모니터 주변의 눈부심 억제광|개인 감상 기록하기|독서대 각도 조절하기'),
('바다 마루','거의 바다만 보이는 깊은 수평선','찻잔의 도자기 유약|명상 방석 원단|큰 창의 하부 마감|마루 끝과 외부 바다 시선 경계|좌석과 수평선의 정렬|찻상 주변 발을 둘 공간|해수면 반사광|야간 발밑 안내광|눈을 감고 바다 명상하기|찻잔을 들어 차 마시기'),
('실내 온실','측면 창과 천창이 하나의 자연으로 연결됨','토분 표면|온실 벤치 목재|측면 창과 천창 접합부|화단과 보행 바닥 경계|식물과 캐릭터 사이 간격|물뿌리개 보관 위치|천창의 확산광|잎 뒤쪽의 투과광|화분을 살펴보기|정해진 화분에 물 주기'),
('숲 라운지','자연과 소파가 겹치지 않는 숲속 휴식','숲 소파 원단|작은 나무 테이블|데크와 흙길 접합부|소파 뒤 조경 경계|나무와 좌석 사이 여유|나무 사이 쉬는 자리의 시선|낮은 숲길 조명|나뭇잎 사이 햇빛|숲소리에 귀 기울이기|담요를 덮고 쉬기'),
('숲 온천','긴 측면이 열린 넓고 고요한 반신욕','온천 돌 테두리|젖은 데크 목재|돌 테두리와 수면 높이 경계|데크와 온천 출입구 연결부|반신욕 좌석과 몸 높이|외부 숲으로 나가는 동선|물가의 낮은 노란 조명|반딧불이처럼 분산된 빛|모자와 안경을 벗고 입욕하기|수건을 얹고 반신욕하기'),
('다락방','작은 서재의 아늑함과 정돈된 지붕','다락 소파 원단|낮은 책장 목재|박공지붕과 기둥 접합부|다락 바닥과 테라스 문턱|낮은 천장 아래 가구 배치|실내에서 테라스로 나가는 통로|서가 옆 작은 벽등|박공 아래의 부드러운 빛|다락 소파에 앉기|하늘을 보는 자리로 이동하기'),
('별빛 테라스','앉은 시선에서 열린 하늘과 포근한 휴식','야외 소파 쿠션|테라스 데크 목재|출입구와 지붕 접합부|난간 기둥과 바닥 고정부|소파와 난간 사이 간격|테이블과 발 받침대 위치|처마의 작은 전구|별을 가리지 않는 발밑 조명|소파에서 별 보기|담요를 덮고 기대기'),
('북바','버건디 러그와 중앙 소파, 조금 더 밝은 바','버건디 벨벳 소파|북바 잔의 도자기|중앙 러그의 테두리|바 상판과 몸체 접합부|중앙 소파로 들어가는 입구|바 주문 자리와 독서 자리 분리|낮고 따뜻한 소파 조명|주변보다 밝은 바 조명|잔을 들고 한 모금 마시기|책을 펴고 혼자 읽기'),
('북카페 정면 테라스','통창으로 책과 내부가 보이는 작은 책방','외부 벤치 목재|검정 간판 표면|테라스 바닥과 출입문 문턱|통창 하부와 외벽 마감|벤치와 입구 사이 통로|유리 너머 보이는 책 진열 위치|간판을 읽는 벽등|창을 통한 실내의 따뜻한 빛|작은 영업시간 간판 확대하기|유령 문종을 울리며 입장하기'),
('북카페 초대장 자리','입장하면 초대장과 주문대가 먼저 보임','초대장 종이|초대장 받침 목재|받침대 발과 바닥 연결부|입구 벽면의 프레임 마감|초대장 앞 서는 자리|입구에서 주문대로 이어지는 시선|초대장을 비추는 작은 조명|입구 그림자를 채우는 간접광|책방지기의 초대장 펼치기|책방 미니맵에서 공간 찾기'),
('북카페 커피 바','ㄷ자 안은 작업, 바깥은 주문과 수령','커피 바 목재|크림색 머그 유약|상판의 둥근 모서리|커피 바 세 부분의 접합부|메뉴판과 잔 사이 여백|주문과 수령 대기 위치|작은 메뉴판 조명|드립 도구를 비추는 작업광|온도와 음료를 선택해 주문하기|손에 든 음료를 마시기'),
('북카페 굿즈존','대표 상품은 여유롭게, 전체 컬렉션은 클릭으로','유령 인형의 보송한 원단|녹은 눈사람 마그넷의 유광 표면|낮은 책갈피 트레이 모서리|키링 걸이와 받침의 고정부|인형 선반의 상품 간격|굿즈존과 좌석 사이 통로|유광 상품의 반사 억제광|작은 책갈피를 읽는 진열광|굿즈를 클릭해 확대하기|전체 컬렉션의 종류별 탐색'),
('북카페 큐레이션 책장','선별한 책과 소개가 정돈되어 보임','추천 책 표지|전면 진열 받침 목재|책장 하단과 바닥 접합부|분야별 선반의 구분 마감|한 권을 살피는 앞쪽 여백|책 진열대와 좌석 사이 거리|표지를 비추는 확산광|소개 카드의 작은 조명|큐레이션 소개 펼치기|소개한 책을 집어 살펴보기'),
('북카페 창가 좌석','창밖을 향한 혼자 또는 둘의 자리','창가 1인 소파 원단|작은 테이블 상판|창턱 모서리 마감|소파 받침과 바닥 접점|창밖을 향한 좌석 각도|통로에 등을 보이는 소파 배치|창가 자연광|테이블 개인 독서등|창밖을 보며 쉬기|음료를 내려두고 독서하기'),
('북카페 프라이빗실','진한 녹색과 혼자 사색하는 예약 공간','녹색 벨벳 소파|접힌 니트 담요|프라이빗실 문틀 마감|발 받침대 다리와 바닥 접점|소파와 개인 테이블 간격|출입구에서 좌석이 보이는 각도|개인 독서등의 빛 범위|창가를 채우는 흐린 날 자연광|예약한 방에 입장하기|발을 올리고 담요를 덮기'),
('영화관 준비 로비','커튼 전에 슬리퍼와 관람 소품 준비','눈사람 슬리퍼 원단|준비 트레이 목재|작은 로비의 바닥 경계|커튼 레일과 천장 접합부|신발을 갈아 신는 자리|담요와 팝콘 수령 동선|준비대의 따뜻한 조명|커튼 앞 바닥 안내광|캐릭터 발에 맞게 슬리퍼 신기|담요와 팝콘을 선택해 들기'),
('미니 영화관','앞 두 자리 뒤 세 자리의 포근한 관람','리클라이너 원단|컵홀더 표면|뒷줄 단차 모서리|스크린과 벽체 연결부|좌석을 젖혔을 때 뒤 간격|자리 사이 프라이버시 간격|단차를 알려주는 낮은 조명|스크린 반사광|리클라이너 각도 조절하기|팝콘을 집어 먹기'),
('정원 산책로','나무와 꽃 사이 이어지는 낮은 길','정원 벤치 목재|길의 포장석|잔디와 산책로 경계|벤치 기초와 흙의 접점|두 사람이 지나는 길 폭|잠시 쉬는 벤치 주변 여유|산책로의 낮은 등|나뭇가지가 만드는 햇빛|바닥을 눌러 산책하기|벤치에 앉아 정원 바라보기'),
('동쪽 잔디 들판','서가에서 이어지는 넓은 바람의 풍경','가까운 풀잎 표면|들판의 작은 돌|바다와 잔디 지형 경계|외부 계단과 들판 바닥 연결부|큰 아치 밖의 탁 트인 공간|앉는 자리와 이동 경로 구분|풀잎 끝의 햇빛|밤에 길을 찾는 낮은 빛|풀밭에 앉아 바람 느끼기|서가에서 들판으로 걷기'),
('계단과 연결 복도','모든 층에서 끊기지 않는 안전한 이동','난간 목재|계단 발판 표면|계단 마지막 단과 층 바닥|입구 위 조명과 벽체 연결부|계단 앞 회전 공간|층별 출입구 앞 장애물 여유|발판을 구분하는 간접광|복도 끝을 보여 주는 조명|목적지까지 자동 이동하기|경로가 막히면 우회하기'),
]
CATEGORIES=['재질','재질','접합 마감','접합 마감','배치·시야','배치·시야','조명','조명','행동','행동']
Q={
 '재질':[
  '{s}의 {t}는 가까이서 어떤 촉감을 떠올리게 할까요? 매끈함·미세한 결·보송함 중 우선할 표현은 무엇인가요?',
  '{s}의 {t}에 보이는 결이나 무늬는 캐릭터의 손 크기에 비해 어느 정도가 자연스러울까요?',
  '{s}의 {t}는 사선으로 볼 때 반사광이 얼마나 남아야 할까요? 글씨와 얼굴을 가릴 정도의 번쩍임은 줄일까요?',
  '{s}의 {t}에 사용감은 어디까지 허용할까요? 손이 닿는 부분만 은은하게 닳게 할까요, 새 물건처럼 유지할까요?'],
 '접합 마감':[
  '{s}의 {t}는 하나로 매끄럽게 이어 보일까요, 얇은 이음선을 보여 줄까요?',
  '{s}의 {t}를 낮은 카메라에서 볼 때 틈이나 안쪽 빈 면이 노출되지 않으려면 어느 면까지 마감해야 할까요?',
  '{s}의 {t}에 서로 다른 재료가 만날 때 색·두께·모서리 중 무엇으로 경계를 읽게 할까요?',
  '{s}의 {t} 근처에서 캐릭터와 카메라가 접근할 수 있는 범위는 어디까지일까요? 보이는 면과 충돌 경계가 일치하나요?'],
 '배치·시야':[
  '{s}의 {t}에서 반드시 비워 둘 영역은 어디이며, 가구 한 개를 줄여서라도 확보할까요?',
  '{s}의 {t}를 서 있을 때와 앉았을 때 비교하면 어떤 물체가 시야를 가리나요? 가릴 필요가 있는 부분도 있나요?',
  '{s}의 {t}에 두 캐릭터가 서로 반대 방향으로 지나가도 멈추지 않게 하려면 어느 쪽 여백을 넓힐까요?',
  '{s}의 {t}가 모바일 세로 화면에서도 읽히도록 대표 물체의 위치와 카메라 방향을 어떻게 잡을까요?'],
 '조명':[
  '{s}의 {t}는 어떤 대상 하나를 가장 먼저 읽게 해야 할까요? 길·얼굴·책·상품 중 우선순위는 무엇인가요?',
  '{s}의 {t}가 맑은 낮·저녁·비·눈에서 바뀌어도 유지할 최소 밝기는 어느 정도일까요?',
  '{s}의 {t}가 앉은 캐릭터의 눈이나 유리·유약 표면에 직접 반사되지 않도록 광원 위치를 어디로 옮길까요?',
  '{s}의 {t}는 실제 조명과 재질의 발광 표현 중 어느 부분을 나눠 처리하면 모바일에서도 분위기를 유지할까요?'],
 '행동':[
  '{s}에서 {t}를 시작할 때 자동으로 바뀔 자세·눈·손·의상과 직접 눌러야 할 동작은 각각 무엇인가요?',
  '{s}에서 {t}를 실행할 수 있음을 글씨를 읽기 전에도 알리려면 어떤 작은 표시를 보여 줄까요?',
  '{s}에서 {t}를 취소하거나 다른 공간으로 이동할 때 손에 든 물건과 착용물을 어느 상태로 복원할까요?',
  '{s}에서 {t} 도중 이동 경로가 막히거나 화면 크기가 바뀌면 어떤 안전한 위치와 안내로 이어 줄까요?']}
questions=[]
for s,goal,subjects in ROWS:
 for topic,category in zip(subjects.split('|'),CATEGORIES):
  for template in Q[category]:
   questions.append({'id':f'Q{len(questions)+1:04}','space':s,'category':category,'subject':topic,'question':template.format(s=s,t=topic),'intent':goal,'status':'의견 필요','answer':''})

# Each setting has physical anchors, a non-book alternative in the cinema,
# a safe drink location, and a care task. No new rooms are claimed to exist.
ANCHORS=[
 ('현관 벤치','우산꽂이 옆 작은 선반','방문 인사 카드','문종','실내 쪽 받침대','신발을 가지런히 놓기'),
 ('중앙홀 가장자리 의자','안내도 받침','저택 산책 카드','멀리 들리는 시계','안내대 옆 작은 테이블','안내 카드를 제자리에 정리하기'),
 ('서가 끝 독서 의자','사다리와 떨어진 선반 끝','오늘의 한 문장 카드','종이 넘기는 소리','서가 밖 독서 테이블','꺼낸 책을 빈칸에 다시 꽂기'),
 ('들판을 향한 빈백','큰 아치 옆 낮은 책상','짧은 시집','아치 밖 풀잎 소리','실내 쪽 작은 찻상','방석의 방향을 정돈하기'),
 ('불과 거리를 둔 방석','벽난로 옆 선반','겨울 산문 한 쪽','낮게 타는 장작','불에서 떨어진 찻상','접은 담요를 바구니에 넣기'),
 ('개인 작업실 의자','독서대 옆 여백','비공개 메모장','연필이 종이에 닿는 소리','노트북 반대편 컵받침','책과 노트를 쌓아 정리하기'),
 ('수평선을 향한 방석','창을 가리지 않는 낮은 찻상','바다의 문장 카드','가까운 파도','실내 찻상의 컵받침','찻잔을 받침에 내려놓기'),
 ('화단과 떨어진 온실 벤치','출입구 쪽 정리대','식물 관찰 카드','잎에 닿는 작은 물방울','화분과 분리된 벤치 옆 상','지정 화분의 마른 잎을 줍기'),
 ('나무와 겹치지 않는 숲 소파','소파 옆 작은 나무 상','숲의 문장 카드','서로 다른 잎이 스치는 소리','데크 안쪽 컵받침','담요 모서리를 소파 안쪽으로 넣기'),
 ('수면 아래 반신욕 벤치','입욕 전 수건 선반','탕 밖 짧은 휴식 카드','돌 가장자리의 물소리','탕 밖 휴식대','사용한 수건을 별도 바구니에 넣기'),
 ('다락 소파','낮은 책장 위 빈칸','작은 이야기책','지붕 위를 지나는 바람','소파 옆 안정된 상','책갈피를 끼워 책을 덮기'),
 ('난간 안쪽 테라스 소파','출입문 가까운 낮은 상','별자리 이야기 카드','처마를 지나는 바람','소파 옆 낮은 컵받침','쿠션을 처마 안쪽으로 정리하기'),
 ('버건디 중앙 소파','바 끝의 작은 선반','책방지기의 짧은 추천문','잔을 받침에 놓는 소리','북바 전용 컵받침','읽던 책과 잔을 분리해 두기'),
 ('창을 가리지 않는 바깥 벤치','문 옆 영업시간 간판','책방 산책 안내','유령 문종','비를 피하는 테라스 탁자','벤치 위 방석을 안쪽으로 넣기'),
 ('초대장 옆 잠시 서는 자리','초대장 받침','책방지기의 초대장','초대장을 펼치는 소리','초대장과 떨어진 주문대','펼친 팜플렛을 접어 돌려놓기'),
 ('주문대 바깥 대기 자리','작은 메뉴판 받침','계절 메뉴 카드','컵과 드립 도구의 작은 소리','수령대 컵받침','빈 컵을 반납 칸에 놓기'),
 ('굿즈존 앞 살펴보는 자리','낮은 책갈피 트레이','굿즈 이야기 카드','키링 고리의 작은 소리','굿즈존 밖 반납대','확대한 굿즈를 원래 진열로 되돌리기'),
 ('큐레이션 책장 앞 독서 자리','분야별 전면 진열대','책방지기 소개 카드','책 표지를 여는 소리','책장과 분리된 독서 테이블','추천 카드를 책 옆에 돌려놓기'),
 ('풍경을 향한 창가 소파','개인 테이블','창가에서 읽는 한 쪽','멀리 들리는 카페 소리','개인 테이블 컵받침','커튼 끈과 담요를 정돈하기'),
 ('예약실 녹색 소파','개인 테이블','사색용 비공개 노트','방 안의 작은 시계','개인 테이블의 잔 받침','발 받침대와 담요를 정돈하기'),
 ('슬리퍼를 갈아 신는 벤치','담요 준비대','오늘의 상영 안내 카드','슬리퍼가 바닥에 닿는 소리','로비 음료 준비대','빈 트레이를 반납하기'),
 ('개인 리클라이너','각 좌석의 팔걸이 트레이','영화 감상 카드','영화 시작 전 낮은 공간음','리클라이너 컵홀더','관람 뒤 좌석을 원위치로 세우기'),
 ('산책로 안쪽 벤치','벤치 옆 낮은 안내석','정원 관찰 카드','꽃과 풀 사이 바람','지붕 있는 쉼터의 작은 상','벤치에 떨어진 낙엽을 옆으로 모으기'),
 ('평평한 풀밭 방석 자리','서가 쪽 들판 입구 표지','바람 관찰 카드','풀잎이 번갈아 흔들리는 소리','서가 안쪽 테이블','방석을 접어 실내에 두기'),
 ('복도 끝 쉬는 의자','층 안내 표지','층별 산책 카드','멀리서 들리는 발소리','계단 밖 휴게 상','통로 바깥 정리 칸에 소품을 두기'),
]

# Twenty-five scene-specific seasonal motifs per theme. Each motif receives ten
# different action/environment treatments, with an explicit scope and constraint.
MOTIFS={
 '크리스마스':[
 '문손잡이 옆 작은 솔방울 리스','안내도 옆 접은 종이 별','책장 끝 크림색 책 트리','아치 옆 시집으로 만든 작은 탑','벽난로 옆 양말 장식','독서대 옆 유령 편지 봉투','찻상 위 조개 모양 작은 별','온실의 미니 전나무 화분','솔잎 한 줄로 꾸민 숲 테이블','수건 선반의 흰 눈사람 타일','다락 책장 끝 종이 마을','처마 안쪽 별 모양 모빌','북바의 버건디 리본 한 줄','통창 아래 크림색 종이 눈꽃','초대장 속 겨울 봉인 스티커','컵받침에 찍힌 작은 전나무','목도리를 두른 대표 유령 인형','겨울 문장 큐레이션 묶음','창가의 작은 유리 별','녹색 방의 크림색 담요 띠','로비 담요의 별 라벨','좌석 번호 옆 아주 작은 별 표식','산책로 바깥 새 먹이 장식','들판 입구의 작은 눈꽃 표지','층 안내 옆 겨울 엽서 한 장'],
 '할로윈':[
 '문 옆 천으로 만든 작은 유령','중앙홀 그림자 안내 카드','서가 끝 검정 책갈피 표식','큰 아치 옆 종이 달','벽난로 옆 불빛 없는 작은 호박','작업실의 밀랍색 봉인 편지','찻상 위 조개 유령','온실의 박쥐 모양 식물 이름표','숲 테이블의 버섯 유령','수건 선반의 웃는 돌 유령','다락의 별과 달 종이 상자','처마 안쪽 흔들리는 작은 유령','버건디 바의 검정 초대장','통창의 작은 유령단 생일 표식','생일 초대장 속 접힌 비밀 쪽지','주문대의 작은 BOO 컵받침','유령단 생일 한정 키링','사라지는 것에 관한 큐레이션','창턱의 조용한 호박 등','개인실의 달 모양 책갈피','슬리퍼 준비대의 유령 발자국','좌석 트레이의 작은 영화 유령 카드','정원 가장자리 둥근 호박','들판 입구 종이 연 유령','복도 안내 표지의 작은 발도장'],
 '비 오는 날':[
 '빗물을 받는 우산 받침','중앙홀의 젖은 날 안내 카드','서가 끝 물결 책갈피','아치 안쪽 빗소리 쉼터 표시','벽난로 옆 마른 담요 바구니','창가의 빗방울 관찰 메모','바다 위 낮은 비구름 띠','온실 잎 끝의 작은 물방울','숲 데크 바깥 빗방울 고리','온천 밖 돌의 젖은 무늬','다락 천창의 가는 빗줄기','처마 끝에서 떨어지는 물방울','북바의 젖지 않는 잔 받침','테라스 처마 아래 우산꽂이','초대장 옆 작은 비 안내 카드','뜨거운 잔에서 천천히 오르는 김','투명 책갈피의 물방울 무늬','비와 산책을 다룬 추천 책','통창의 길고 짧은 빗방울','개인실 창의 흐린 빛','로비의 마른 슬리퍼 바구니','상영 전 비 오는 날 타이틀 카드','길 바깥에만 고이는 얕은 물','풀잎 끝에 맺히는 빗방울','계단 밖 물기를 털어내는 매트'],
 '눈 오는 날':[
 '현관 바깥 얇은 눈 가장자리','중앙홀 창 너머 흰 지붕','서가 창턱 바깥 눈 쌓임','아치 밖 들판의 낮은 눈 언덕','벽난로 옆 두꺼운 담요','창밖 눈의 결정 관찰 카드','바다 앞 흩날리는 가는 눈','온실 지붕 가장자리의 눈','숲 가지 위 가벼운 눈','따뜻한 수면과 찬 공기의 김','다락 창밖 처마의 눈','테라스 통로 밖 작은 눈사람','북바의 크림색 겨울 잔','책방 통창 아래 눈 가장자리','초대장 위 작은 눈꽃 인쇄','머그를 감싼 니트 슬리브','녹는 눈사람 대표 마그넷','겨울잠과 고요에 관한 큐레이션','창가 밖 흰색과 녹색의 경계','예약실 담요의 두꺼운 접힘','로비의 폭신한 겨울 슬리퍼','리클라이너의 접힌 무릎 담요','벤치 주변 길 밖의 눈','들판 바깥 눈 덮인 풀끝','계단 입구의 눈 털이 매트'],
}

# Each recipe is (label, environment, intended action, automatic behavior, cost).
RECIPES={
 '크리스마스':[
 ('겨울 인사','{display}에 {motif}를 작게 배치하고 주 통로는 비운다.','{reading}를 펼쳐 책방지기가 남긴 겨울 인사를 읽는다.','카드만 손에 들고 기존 소지품은 종료 때 복원한다.','낮음'),
 ('별빛의 단계','{light} 주변에 점광 대신 얇은 별 장식을 두고 밝기 변화는 천천히 처리한다.','별 장식의 밝기를 낮음·기본 두 단계 중 고른다.','이동 경로의 최소 밝기는 선택과 무관하게 유지한다.','중간'),
 ('포근한 머무름','{seat} 근처에 크림색 니트와 작은 겨울 무늬를 둔다.','가능한 휴식 자리에서 겨울 풍경을 바라본다.','앉을 수 있는 자리에서는 담요를 덮고 일어나면 접힌 상태로 복원한다.','중간'),
 ('겨울 한 모금','{drink}에 작은 겨울 컵받침을 놓고 종이류와 거리를 둔다.','머그를 준비한 뒤 직접 마시기 버튼으로 한 모금 마신다.','들고 있는 잔에서만 약한 김이 나며 잔을 치우면 멈춘다.','중간'),
 ('문장의 선물','{display}에 {reading}와 빈 선물 꼬리표를 나란히 둔다.','마음에 드는 문장을 골라 나만의 겨울 꼬리표에 적는다.','개인 문구는 공개 진열에 자동 게시하지 않는다.','중간'),
 ('작은 별 찾기','{motif} 가까이에 크림색 작은 별 세 개를 배치한다.','정지된 별을 차례로 찾아 눌러 겨울 스케치 한 장을 완성한다.','찾은 별은 조용히 밝아지며 제한 시간이나 실패 벌점은 없다.','중간'),
 ('소리의 선물','{sound}에 먼 종소리 한 번을 아주 드물게 섞는다.','듣기 모드에서 종소리 포함 여부를 선택한다.','상영 중인 영화관과 개인 집중 모드에서는 종소리를 끈다.','중간'),
 ('자리 정리','{seat} 주변 정리 공간에 작은 겨울 천을 두되 물건을 늘리지 않는다.','{care}로 다음 방문자를 위한 자리를 준비한다.','정리가 끝나면 작은 별 표식만 나타나고 반복 보상은 만들지 않는다.','낮음'),
 ('풍경 엽서','{motif}와 {view}가 함께 담기는 고정 촬영 위치를 둔다.','캐릭터의 겨울 자세를 골라 기념 엽서 구도를 저장한다.','이름·개인 메모는 사용자가 포함을 선택한 경우에만 담는다.','중간'),
 ('조용한 마감','{display}의 장식을 한 개만 남긴 야간 변형을 마련한다.','마지막 인사 카드를 접고 공간의 기본 상태로 돌아간다.','종료 때 조명은 서서히 기본값으로 돌아가고 소품과 이동 상태를 복원한다.','낮음')],
 '할로윈':[
 ('유령단 생일 인사','{display}에 {motif}를 두되 큰 현수막과 반복 포스터는 추가하지 않는다.','{reading}의 생일 인사를 펼쳐 본다.','놀래키는 소리나 갑작스러운 얼굴 확대는 사용하지 않는다.','낮음'),
 ('장난스러운 그림자','{light} 옆 벽면 한 곳에 작은 유령 그림자 무늬를 둔다.','무늬 세 가지 중 가장 마음에 드는 것을 선택한다.','추가 실시간 그림자 대신 투영 무늬를 교체하고 통로는 밝게 둔다.','중간'),
 ('작은 변장','{seat} 옆 정리 칸에 탈착 가능한 작은 리본을 둔다.','유령단 리본을 착용하거나 벗는다.','온천 입욕 중에는 리본을 보관하고 출욕 때 이전 착용 상태를 복원한다.','중간'),
 ('BOO 한 모금','{drink}에 검정·크림색 컵받침 한 장을 둔다.','가진 음료를 한 모금 마신 뒤 잔의 작은 유령 무늬를 살핀다.','음료 색과 잔 종류는 실제 주문 선택을 유지한다.','중간'),
 ('사라진 문장','{display}에 {reading}의 일부를 가린 종이 덮개를 놓는다.','덮개를 열어 빠진 짧은 문장을 맞춰 본다.','모르면 바로 전체 문장을 볼 수 있고 기록 작성은 선택이다.','중간'),
 ('세 개의 흔적','{motif} 주변에 서로 다른 작은 흔적 세 개를 배치한다.','빛·종이·발자국 단서를 순서 없이 찾아 모은다.','숨긴 물체는 가구 안이나 통과할 수 없는 곳에 두지 않는다.','중간'),
 ('속삭임 대신 종이','{sound}에 짧은 종이 넘김만 낮게 섞는다.','듣기 버튼으로 유령 편지의 짧은 안내를 재생한다.','자동 재생이나 비명은 없고 자막으로도 같은 내용을 읽을 수 있다.','중간'),
 ('유령에게 자리 내주기','{seat} 옆에 캐릭터를 방해하지 않는 작은 종이 유령을 둔다.','{care} 후 종이 유령을 정리 칸으로 돌려보낸다.','실제 좌석 점유나 통로 차단 없이 짧은 인사만 보여 준다.','낮음'),
 ('생일 기념 장면','{motif}와 {view}를 배경으로 크림색 액자 구도를 마련한다.','세 캐릭터별 다른 인사 자세로 기념 장면을 남긴다.','사진 저장은 직접 실행하며 출석·멤버십 도장은 별도 규칙을 유지한다.','중간'),
 ('파티의 조용한 끝','{display}에 사용한 종이를 담는 작은 정리 칸을 둔다.','생일 카드와 장식을 접어 원래 상태로 돌린다.','개인 기록을 지우지 않고 장식의 상태만 복원한다.','낮음')],
 '비 오는 날':[
 ('비를 맞고 도착하기','{display} 근처에 {motif}를 보이게 하고 젖은 효과는 보행 면 바깥에 한정한다.','실외에서 들어온 경우 준비 자리에서 우산과 물기를 정리한다.','실내에서 이동해 온 캐릭터에게 젖은 효과를 새로 만들지 않는다.','중간'),
 ('회색 빛의 온도','{view}의 대비를 부드럽게 낮추고 {light}는 독서 밝기를 보충한다.','자연광 중심과 따뜻한 독서광 중심 중 선호를 선택한다.','공간이 어두워지는 연출보다 얼굴·길·글씨 가시성을 우선한다.','중간'),
 ('마른 자리','{seat} 주변을 마른 표면으로 유지하고 처마 바깥만 젖게 한다.','준비된 휴식 자리에 머물며 비가 닿는 경계를 바라본다.','야외 휴식 조건이 맞지 않으면 가장 가까운 실내 자리로 안내한다.','중간'),
 ('잔과 빗소리','{drink}에 물방울이 묻지 않는 작은 받침을 둔다.','따뜻한 음료나 차가운 음료를 골라 직접 한 모금 마신다.','김 효과는 따뜻한 음료에만, 결로는 차가운 잔에만 적용한다.','중간'),
 ('비의 문장','{display}에 {reading}와 물결 모양 책갈피를 둔다.','비에 관한 한 문장 또는 영화 감상을 개인 메모에 적는다.','영화관 리클라이너에서는 책 선택 대신 감상 카드만 제공한다.','낮음'),
 ('물방울 관찰','{motif}의 작은 변화 두세 개를 가까운 거리에서만 표현한다.','관찰 모드에서 떨어짐·번짐·흔들림을 차례로 살펴본다.','낮은 그래픽 품질에서는 입자 수와 갱신 빈도를 줄인다.','중간'),
 ('표면마다 다른 소리','{sound}와 바깥 빗소리를 다른 음역으로 분리한다.','듣기 모드에서 바깥 비와 실내 소리의 균형을 조절한다.','한 지점에서 끊기는 대신 위치에 따라 소리를 부드럽게 전환한다.','중간'),
 ('물기 뒤의 정돈','{seat}에서 통로를 벗어난 곳에 작은 마른 천을 둔다.','{care}와 함께 가까운 개인 사용 면을 정돈한다.','청소하지 않았다는 이유로 미끄러지거나 이동 불이익을 주지 않는다.','낮음'),
 ('비가 지난 순간','{view}에 비가 약해진 변형과 {motif}의 잔물기를 남긴다.','비가 잦아든 장면을 골라 전후 풍경을 비교한다.','사용자가 정한 날씨를 영구 변경하지 않고 미리보기 종료 때 복원한다.','높음'),
 ('빗소리 속 마감','{display}의 종이를 닫힌 위치에 두고 표면 반사를 낮춘다.','사용한 카드와 잔을 정리하고 원래 이동 상태로 돌아간다.','환경음은 갑자기 끊지 않으며 비가 없는 실내 공간으로 자연스럽게 이어진다.','낮음')],
 '눈 오는 날':[
 ('눈을 털고 도착하기','{display} 주변에서 {motif}가 보이되 이동 가능한 바닥은 구분한다.','실외에서 들어온 캐릭터는 현관 준비 지점에서 눈을 턴다.','실내 방문에는 눈을 묻히지 않고 눈 입자는 짧게만 보여 준다.','중간'),
 ('흰 풍경과 따뜻한 실내','{view}의 눈 반사광을 부드럽게 하고 {light}의 따뜻함을 유지한다.','창밖과 실내를 번갈아 보며 눈부심을 낮추는 모드를 선택한다.','자동 노출 변화는 완만하게 하고 상품 색이 하얗게 날아가지 않게 한다.','중간'),
 ('겨울의 휴식 자세','{seat} 가까이에 두껍게 접힌 담요를 준비한다.','가능한 휴식 자리에서 기대거나 발을 올린다.','앉으면 담요를 자동 적용하되 온천 안에서는 담요 대신 머리 수건을 쓴다.','중간'),
 ('두 손으로 머그 들기','{drink}에 두 손으로 잡기 쉬운 겨울 머그를 둔다.','따뜻한 잔을 두 손으로 감싸고 직접 마시기를 실행한다.','차가운 음료는 김을 만들지 않고 기존 잔 형태를 유지한다.','중간'),
 ('눈 오는 날의 한 쪽','{display}에 {reading}와 눈꽃 모서리 장식을 둔다.','지금 떠오르는 문장이나 장면을 비공개 카드에 남긴다.','다른 기기에 동기화하더라도 공개 큐레이션으로 자동 전환하지 않는다.','낮음'),
 ('녹고 남는 모양','{motif}의 작은 부분을 눈이 쌓인 상태와 녹은 상태로 준비한다.','두 상태를 비교해 표면과 색의 차이를 관찰한다.','실시간 유체 대신 제한된 형태 변형을 쓰고 실제 보행 높이는 바꾸지 않는다.','중간'),
 ('눈 속의 소리','{sound} 바깥의 높은 음을 조금 줄여 먼 풍경을 차분하게 만든다.','듣기 모드에서 실내와 눈 덮인 바깥 소리를 비교한다.','발소리와 안내 소리는 묻히지 않게 남기고 음소거 설정을 존중한다.','중간'),
 ('따뜻한 자리 돌려놓기','{seat} 주변의 담요·슬리퍼 보관 위치를 분명히 한다.','{care}로 사용한 물건을 정리한다.','정리된 소품은 충돌 영역과 겹치지 않는 원래 자리로 돌아간다.','낮음'),
 ('짧은 입김','{view}를 보는 실외 지점에서만 찬 공기 표현을 준비한다.','잠시 멈춰 바깥 풍경을 바라본다.','낮은 기온에서만 짧은 입김을 만들고 온천 김과 겹치면 밀도를 줄인다.','중간'),
 ('눈길에서 돌아오기','{display}의 안내에 가장 가까운 마른 복귀 경로를 표시한다.','눈 풍경 감상을 끝내고 실내 휴식 지점으로 돌아간다.','날씨가 바뀌어도 경로를 막지 않고 착용물·카메라를 이전 상태로 복원한다.','중간')],
}

VIEWS=['현관 바깥 정원','중앙홀 창 너머 정원','서가 창밖 들판','아치 밖 잔디','벽난로와 옆 창','작업실 창밖 바다','수평선과 가까운 파도','측면 창과 천창의 녹음','나무 사이 숲','열린 온천 측면의 숲','다락 창 너머 지붕','난간 위 하늘','북바의 중앙 소파와 창','책방 정면 통창','입구 너머 테라스','커피 바 옆 통창','상품 뒤 낮은 진열 배경','책장 옆 창','큰 통창 밖 정원','개인실 창밖 나무','로비의 상영 안내','영화 시작 전 스크린','산책로와 나무','바다와 들판의 경계','복도 끝 창']
ideas=[]
for season,recipes in RECIPES.items():
 for i,((space,goal,topics),anchor,motif,view) in enumerate(zip(ROWS,ANCHORS,MOTIFS[season],VIEWS)):
  seat,display,reading,sound,drink,care=anchor
  light=topics.split('|')[6]
  ctx=dict(space=space,seat=seat,display=display,reading=reading,sound=sound,drink=drink,care=care,light=light,motif=motif,view=view)
  for label,environment,action,automatic,cost in recipes:
   scene=environment.format(**ctx);act=action.format(**ctx);auto=automatic
   if space=='숲 온천' and label in ['포근한 머무름','겨울의 휴식 자세']:
    scene='탕 밖에 마른 수건을 접어 두고 반신욕 벤치에서는 허리 높이의 수면과 열린 숲 시선을 유지한다.'
    act='반신욕을 시작하고 수면 너머의 계절 풍경을 바라본다.'
    auto='입욕 시 모자·안경을 보관하고 머리 수건을 자동 적용한다. 담요는 탕 밖에서만 쓰고 출욕 시 착용물을 복원한다.'
   if space=='미니 영화관' and label in ['소리의 선물','속삭임 대신 종이','표면마다 다른 소리','눈 속의 소리']:
    scene='상영 전 준비 상태에서만 계절 공간음의 미리듣기를 제공한다.'
    act='상영을 시작하기 전에 짧은 공간음을 비교해서 듣거나 끈다.'
    auto='상영 시작 시 계절 효과음을 끄고 영화 소리와 자막에 집중한다.'
   execution=space
   if space in ['도서관 주서가','북카페 초대장 자리','북카페 커피 바','북카페 굿즈존','북카페 큐레이션 책장','계단과 연결 복도'] and label in ['포근한 머무름','겨울 한 모금','BOO 한 모금','마른 자리','잔과 빗소리','겨울의 휴식 자세','두 손으로 머그 들기']:
    execution=drink if '모금' in label or '머그' in label or '잔과' in label else '해당 구역과 인접한 기존 휴식 좌석'
   if space=='숲 온천' and label in ['겨울 한 모금','BOO 한 모금','잔과 빗소리','두 손으로 머그 들기']:
    execution='탕 밖 휴식대';act='탕에서 나온 뒤 수건을 정리하고 휴식대의 잔으로 직접 한 모금 마신다.'
   if season=='눈 오는 날' and label=='짧은 입김' and space not in ['별빛 테라스','정원 산책로','동쪽 잔디 들판','북카페 정면 테라스','숲 온천','숲 라운지']:
    scene=f'{view}에는 눈이 보이되 실내 캐릭터에게 입김을 만들지 않는다.'
    act='실내에서 따뜻하게 쉰 뒤 연결된 외부 관찰 지점을 선택해 눈 풍경을 본다.'
    auto='입김은 실제 실외 판정과 낮은 기온이 함께 충족될 때만 잠시 나타나고 실내로 돌아오면 사라진다.'
    execution='실내 휴식 후 기존 외부 출입구 가까운 관찰 지점'
   ideas.append({'id':f'I{len(ideas)+1:04}','season':season,'space':space,'title':f'{space} · {label}','environment':scene,'action':act,'automatic':auto,'execution':execution,'effort':cost,'state':'제안 · 미구현','constraint':goal})

RECOMMENDATIONS=[
 ('필사실·편지 공방','개인 작업실 옆 작은 알코브부터','펜을 골라 한 문장 필사하기 / 편지를 접고 봉인하기 / 1년 뒤 편지 우편함에 넣기','손가락보다 펜을 쥔 손 전체의 미세 동작, 종이 눌림, 잉크 번짐을 작게 표현','높음'),
 ('음악 감상실','북바 또는 다락의 방음된 작은 방','음반 고르기 / 바늘 올리기 / 눈을 감고 한 곡 듣기 / 감상 카드 남기기','음원 사용 권한을 확보한 곡으로 구성하고 헤드폰·스피커 선택 제공','높음'),
 ('비의 처마방','온실과 정원 사이 지붕 있는 회랑','젖은 우산 접기 / 차 마시기 / 처마에서 떨어지는 물방울 듣기','통로는 마르게 유지하고 지붕·나뭇잎·흙에 닿는 빗소리 분리','높음'),
 ('허브 찻방','온실에 붙은 작은 차 준비 공간','허브 향 카드 살피기 / 잎을 우리기 / 잔을 데우기 / 차 한 모금 마시기','찻잎·물·주전자 순서를 짧게, 실제 효능을 단정하는 설명은 피하기','높음'),
 ('별 편지 관측방','별빛 테라스의 작은 실내 연장','육안 별자리 찾기 / 오늘의 하늘 카드 쓰기 / 담요를 덮고 기다리기','제거 요청했던 망원경을 다시 놓지 않고 하늘 중심으로 구성','중간'),
 ('파도 청음실','바다 마루 옆 좁고 긴 조용한 자리','근거리 물결과 먼 파도 비교하기 / 호흡에 맞춰 쉬기 / 바다 엽서 남기기','창 앞 장식 최소화, 파도 음량은 기본적으로 낮게','중간'),
 ('이끼 중정','숲 라운지와 온천 사이 작은 외부 공간','돌에 앉기 / 이끼 가까이 보기 / 작은 물길 듣기 / 낙엽 한 장 줍기','진짜 이동 바닥과 관찰 화단을 분리하고 밟기 강요 없음','중간'),
 ('제본·책 수선실','도서관 서가 뒤 작은 작업대','책갈피 끼우기 / 느슨한 책등 수선하기 / 보호 커버 고르기','원본 독서 기록과 책 이미지를 바꾸지 않는 별도 체험 상태','중간'),
 ('향과 차의 기억 서랍','북카페 큐레이션 옆 작은 가구','향 이름 카드 열기 / 기억 문장 쓰기 / 책과 향 조합 선택하기','실제 냄새를 전달한다고 표현하지 않고 이미지·문장·소리로 연상','중간'),
 ('조용한 인쇄 공방','굿즈존 뒤 예약형 테이블','발도장 선택하기 / 엽서 한 장 인쇄하기 / 책갈피 포장하기','멤버십 출석 도장과 체험용 인쇄를 분리해 중복 적립 방지','중간'),
 ('낮잠 다실','예약 프라이빗실 중 한 공간의 선택 모드','책 덮기 / 담요 덮기 / 짧은 휴식 시작·종료하기','강제로 화면을 잠그거나 종료 시 큰 알람을 내지 않음','높음'),
 ('숲 관찰 은신처','들판 가장자리의 낮은 나무 관찰석','새를 조용히 찾기 / 잎 흔들림 비교하기 / 관찰 노트 남기기','동물 추격·포획 대신 정지 관찰, 가까운 식생만 세밀하게','중간'),
 ('계절 표본실','온실 한쪽 벽면의 작은 서랍장','낙엽·씨앗 표본 살피기 / 계절별 색 비교하기 / 관찰 카드 분류하기','실제 종명은 확인 후 사용하고 우선 가상의 정원 식물로 구성','중간'),
 ('돌과 모래 정원','온천 바깥 별도 작은 마른 마당','모래에 선 긋기 / 작은 돌 위치 고르기 / 완성 풍경 바라보기','선은 텍스처로 처리하고 수천 개 모래 입자 물리 연산은 피하기','낮음'),
 ('기억의 복도','중앙홀과 북바 연결부의 일부','읽은 책의 첫 만남 카드 보기 / 지난 계절 엽서 다시 보기','개인 기록은 본인에게만, 공개 전시는 직접 고른 항목만','높음'),
 ('온화한 퍼즐 살롱','서가 T자 공간의 한 테이블','제한 시간 없는 패턴 퍼즐 / 조용한 카드 배열 / 혼자 또는 함께 풀기','경쟁 방송 게임과 별도로 압박 없는 모드, 효과음 최소화','중간'),
]

assert len(ROWS)==25 and len(ANCHORS)==25 and len(VIEWS)==25
assert all(len(x[2].split('|'))==10 for x in ROWS)
assert all(len(m)==25 for m in MOTIFS.values())
assert len(questions)==1000 and len(ideas)==1000
assert len({q['question'] for q in questions})==1000
assert len({(i['season'],i['title']) for i in ideas})==1000
assert all(sum(i['season']==s for i in ideas)==250 for s in RECIPES)

for name,data in [('questions-1000.json',questions),('seasonal-ideas-1000.json',ideas),('space-recommendations.json',RECOMMENDATIONS)]:
 (OUT/name).write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
lines=['공간 제안 및 검토 안내','작성일: 2026-12-03','',
 '현재 적용: 설정·동기화 버튼 전용 스타일, 미니어처 재질, 얕은 쿠션 눌림, 개인실 니트 담요와 독서등.',
 '검증: 자동 검사 378개 및 배포용 빌드 통과. Computer Use·실제 화면 시각 검수는 하지 않음. 이번 수정의 공개 배포는 미실행.',
 '', '아래 추천과 2,000개 항목은 설계 후보입니다. 구현되었다는 뜻이 아닙니다.',
 '질문: 25개 구역 × 10개 대상 × 4개 독립 결정 = 1,000개.',
 '아이디어: 4개 주제 × 25개 구역 × 10개 행동·공간 변화 = 1,000개.',
 '질문은 모든 답을 한 번에 받을 필요가 없습니다. 구역 하나에서 재질·배치·행동을 먼저 선택해주세요.',
 '계절 아이디어는 공통 행동 체계를 공간마다 맞춘 변형을 포함합니다. 1,000개를 별도 기능으로 한꺼번에 만들자는 제안은 아닙니다.',
 '휴식 자리가 없는 진열·계단 구역에서는 휴식·음료 행동을 인접한 기존 휴게 자리에서 실행합니다.',
 '크리스마스·할로윈은 장식 테마, 비·눈은 날씨입니다. 함께 선택하면 날씨가 재질·음향을, 행사가 소품·문구를 맡습니다.',
 '항상 유지: 길·상품 밝기, 캐릭터 충돌, 출입구 여유, 개인 기록 비공개, 모바일 버튼 가시성.',
 '자동 연출: 앉기 시 담요·자세·눈, 온천 수건·착용물 보관, 기온에 따른 입김. 의도 동작: 마시기·먹기·쓰기·소품 선택.',
 '성능: 가까운 질감·장식만 정밀하게; 실시간 그림자·유체·입자 증가는 별도 성능 측정 후 적용.',
 '', '추천 공간:']
for n,(name,where,actions,detail,priority) in enumerate(RECOMMENDATIONS,1):
 lines.extend([f'{n}. {name} · 우선순위 {priority}',f'위치 제안: {where}',f'행동: {actions}',f'디테일: {detail}',''])
(OUT/'recommendations-and-guide.txt').write_text('\n'.join(lines),encoding='utf-8')
summary={'questions':len(questions),'questionsBySpace':dict(Counter(q['space'] for q in questions)),'ideas':len(ideas),'ideasByTheme':dict(Counter(i['season'] for i in ideas)),'uniqueQuestions':len({q['question'] for q in questions}),'uniqueIdeas':len({(i['season'],i['title']) for i in ideas}),'recommendations':len(RECOMMENDATIONS)}
(OUT/'validation.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2),encoding='utf-8')
qtext=['현재 공간 디테일 질문 1,000개 · 답변 전 검토안','']
for q in questions:
 qtext.extend([f"{q['id']} | {q['space']} | {q['category']} | {q['subject']}",q['question'],f"의도: {q['intent']}",'답변:',''])
(OUT/'questions-1000.txt').write_text('\n'.join(qtext),encoding='utf-8')
itext=['계절·날씨 아이디어 1,000개 · 모두 미구현 제안','']
for i in ideas:
 itext.extend([f"{i['id']} | {i['season']} | {i['title']}",f"공간 변화: {i['environment']}",f"직접 행동: {i['action']}",f"자동 연출·복원: {i['automatic']}",f"실행 위치: {i['execution']}",f"구현 부담: {i['effort']} · {i['state']}",''])
(OUT/'seasonal-ideas-1000.txt').write_text('\n'.join(itext),encoding='utf-8')
payload=json.dumps({'questions':questions,'ideas':ideas,'recommendations':RECOMMENDATIONS},ensure_ascii=False).replace('</','<\\/')
html='''<!doctype html>
<html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>BOOk · 공간을 다듬는 2,000개의 대화</title>
<style>
:root{color-scheme:light;--ink:#302e28;--paper:#f7f2e8;--line:#d9cfba;--green:#3f5749}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.7 'Malgun Gothic',sans-serif}header,main,footer{max-width:1150px;margin:auto;padding:32px 24px}header{padding-bottom:15px}.brand{font:24px Georgia,serif;letter-spacing:2px}h1{font-size:clamp(24px,4vw,38px);line-height:1.4;margin:16px 0}h2{font-size:20px}h3{font-size:18px;margin:10px 0}p{margin:8px 0}.muted{color:#706b5e;font-size:14px}.stats{display:flex;gap:25px;flex-wrap:wrap;margin:24px 0}.stats strong{font:32px Georgia,serif;display:block}.tabs,.filters,.pager,.actions{display:flex;gap:8px;flex-wrap:wrap;align-items:center}button,input,select,textarea{font:inherit;color:inherit}button,select,input{border:1px solid var(--line);border-radius:10px;padding:10px 14px;min-height:44px;background:#fffdf8}button{cursor:pointer}button[aria-pressed=true],.primary{background:var(--green);border-color:var(--green);color:white}button:disabled{opacity:.45;cursor:default}button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid #b08040;outline-offset:2px}.filters{margin:16px 0}.filters input{flex:1;min-width:160px}.filters select{max-width:100%}.note{border-left:3px solid #aa8851;background:#efe6d5;padding:14px 18px;margin:18px 0}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}.card{padding:22px;background:#fffdf8;border:1px solid var(--line);border-radius:16px;overflow-wrap:anywhere}.card p{font-size:15px}.meta{font-size:12px;letter-spacing:.03em;color:#746851}.card textarea{width:100%;min-height:90px;background:#f9f6ee;border:1px solid var(--line);border-radius:8px;padding:10px;resize:vertical;margin:8px 0}.card label{font-size:13px;color:#655c4c}.card .actions button{font-size:13px;min-height:38px;padding:7px 10px}.pager{justify-content:center;margin:24px 0}details{margin:14px 0}summary{cursor:pointer}.saved{font-size:13px;color:var(--green)}footer{border-top:1px solid var(--line);font-size:13px;color:#6b665b}#feedback{min-height:24px}a{color:var(--green)}@media(max-width:680px){.grid{grid-template-columns:1fr}header,main,footer{padding:20px 16px}.card{padding:18px}.stats{gap:18px}.filters input{flex-basis:100%}}@media print{.tabs,.filters,.pager,.actions,#feedback,.export{display:none}.grid{display:block}.card{break-inside:avoid;margin:12px 0}body{background:white}}
</style>
<header><div class="brand">BOOk / DESIGN CONVERSATIONS</div><h1>공간을 다듬는<br>2,000개의 대화</h1><p>정교한 미니어처 · 사실적인 재질과 빛 · 어렵지 않은 행동</p><div class="stats"><div><strong>25</strong>현재 공간의 세부 구역</div><div><strong>1,000</strong>디테일 질문</div><div><strong>1,000</strong>계절·날씨 아이디어</div><div><strong>16</strong>유사 공간 추천</div></div>
<div class="note">이 문서는 <b>검토할 후보 목록</b>입니다. 2,000개 항목이 구현되었다는 뜻이 아닙니다. 한 구역에서 3~5개를 골라 이야기한 뒤 반영하는 순서를 권합니다.</div>
<details><summary>현재 수정 상태와 사용 방법</summary><p class="muted">버튼·재질·좌석 수정: 자동 검사 378개와 배포용 빌드 통과. 이번 수정 공개 배포와 실제 화면 시각 검수는 미실행. 쿠션 눌림은 정적인 작은 형태 보완이며 실제 체중 시뮬레이션은 아닙니다.</p><p class="muted">크리스마스·할로윈은 행사 테마, 비·눈은 날씨입니다. 함께 선택할 때 행사는 소품과 문구, 날씨는 재질·빛·소리를 담당합니다. 길과 상품의 밝기, 충돌, 비공개 기록은 항상 유지합니다.</p><p class="muted">질문은 구역당 40개, 아이디어는 주제별 250개입니다. 아이디어에는 공통 행동을 공간별로 맞춘 변형도 포함됩니다. 구현 부담은 상대적 분류이며 시간 견적은 아닙니다.</p><p class="muted">검토 표시와 답변은 가능할 경우 이 브라우저에만 저장됩니다. 사이트 계정 동기화와 별개입니다. 작성 후 ‘답변·선택 내려받기’로 보관해주세요. 전체 텍스트 파일에는 모든 항목이 들어 있습니다.</p></details></header>
<main><nav class="tabs" aria-label="검토 종류"><button data-tab="questions" aria-pressed="true">질문 1,000</button><button data-tab="ideas" aria-pressed="false">계절·날씨 1,000</button><button data-tab="recommendations" aria-pressed="false">공간 추천 16</button></nav>
<div class="filters"><input id="search" type="search" aria-label="항목 검색" placeholder="공간·소품·행동 검색"><select id="space" aria-label="공간"><option value="">모든 공간</option></select><select id="theme" aria-label="주제"><option value="">모든 주제</option></select><select id="state" aria-label="검토 상태"><option value="">모든 검토 상태</option><option>우선 검토</option><option>보류</option><option>답변 있음</option></select></div>
<div class="actions export"><button id="download" class="primary">답변·선택 내려받기</button><a href="questions-1000.txt" download>질문 전체 텍스트</a><a href="seasonal-ideas-1000.txt" download>아이디어 전체 텍스트</a><a href="recommendations-and-guide.txt" download>추천·안내</a></div><p id="feedback" class="saved" role="status"></p><p id="count" class="muted" role="status"></p><div id="cards" class="grid"></div><div class="pager"><button id="prev">이전</button><span id="page"></span><button id="next">다음</button></div></main><footer>2026-12-03 · 제안 문서 · 외부 스크립트·폰트·서버 연결 없이 작동합니다. 공유 전 답변에 개인 정보가 포함되었는지 확인해주세요.</footer>
<script id="data" type="application/json">__DATA__</script>
<script>
const data=JSON.parse(document.getElementById('data').textContent),$=id=>document.getElementById(id),size=40;let tab='questions',page=0,notes={};const storageKey='book-spatial-review-20261203';try{notes=JSON.parse(localStorage.getItem(storageKey)||'{}')}catch{}
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
for(const value of [...new Set(data.questions.map(q=>q.space))])$('space').add(new Option(value,value));
function save(){try{localStorage.setItem(storageKey,JSON.stringify(notes));$('feedback').textContent='이 브라우저에 검토 내용을 저장했습니다. 다른 기기로 옮기려면 내려받기를 사용하세요.'}catch{$('feedback').textContent='브라우저 저장이 제한됩니다. 답변·선택 내려받기로 보관해주세요.'}}
function controls(id){const n=notes[id]||{};return `<label>나의 답변·메모<textarea data-note="${id}" placeholder="원하는 느낌이나 우선순위를 적어주세요.">${esc(n.answer||'')}</textarea></label><div class="actions"><button data-mark="${id}" data-value="우선 검토" aria-pressed="${n.state==='우선 검토'}">우선 검토</button><button data-mark="${id}" data-value="보류" aria-pressed="${n.state==='보류'}">보류</button></div>`}
function filtered(){const query=$('search').value.trim().toLowerCase(),space=$('space').value,theme=$('theme').value,state=$('state').value;return data[tab].filter((row,index)=>{const id=row.id||'R'+String(index+1).padStart(2,'0'),n=notes[id]||{};return (!query||JSON.stringify(row).toLowerCase().includes(query))&&(!space||tab==='recommendations'||row.space===space)&&(!theme||row.season===theme||row.category===theme)&&(!state||(state==='답변 있음'?Boolean(n.answer?.trim()):n.state===state))})}
function render(){const rows=filtered(),pages=Math.max(1,Math.ceil(rows.length/size));page=Math.min(page,pages-1);$('count').textContent=`${rows.length.toLocaleString()}개 항목 · ${rows.length?page*size+1:0}–${Math.min(rows.length,(page+1)*size)} 표시`;$('page').textContent=`${page+1} / ${pages}`;$('prev').disabled=page===0;$('next').disabled=page===pages-1;
$('cards').innerHTML=rows.slice(page*size,(page+1)*size).map(row=>{if(tab==='questions')return `<article class="card"><div class="meta">${row.id} · ${esc(row.space)} · ${esc(row.category)}</div><h3>${esc(row.subject)}</h3><p>${esc(row.question)}</p><p class="muted">공간 의도: ${esc(row.intent)}</p>${controls(row.id)}</article>`;
if(tab==='ideas')return `<article class="card"><div class="meta">${row.id} · ${esc(row.season)} · 구현 부담 ${esc(row.effort)} · 제안</div><h3>${esc(row.title)}</h3><p><b>공간 변화</b><br>${esc(row.environment)}</p><p><b>직접 행동</b><br>${esc(row.action)}</p><p><b>자동 연출·복원</b><br>${esc(row.automatic)}</p><p class="muted">실행 위치: ${esc(row.execution)}</p>${controls(row.id)}</article>`;
const id='R'+String(data.recommendations.indexOf(row)+1).padStart(2,'0');return `<article class="card"><div class="meta">${id} · 우선순위 ${esc(row[4])} · 새로운 공간 제안</div><h3>${esc(row[0])}</h3><p>${esc(row[1])}</p><p><b>할 수 있는 행동</b><br>${esc(row[2])}</p><p class="muted">${esc(row[3])}</p>${controls(id)}</article>`}).join('')||'<p>조건에 맞는 항목이 없습니다. 검색어나 필터를 줄여보세요.</p>'}
document.querySelectorAll('[data-tab]').forEach(button=>button.addEventListener('click',()=>{tab=button.dataset.tab;page=0;document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-pressed',b===button));$('space').disabled=tab==='recommendations';$('theme').replaceChildren(new Option('모든 주제',''));for(const value of [...new Set((data[tab]||[]).map(r=>r.season||r.category).filter(Boolean))])$('theme').add(new Option(value,value));$('theme').disabled=tab==='recommendations';render()}));
for(const value of [...new Set(data.questions.map(q=>q.category))])$('theme').add(new Option(value,value));
for(const id of ['search','space','theme','state'])$(id).addEventListener(id==='search'?'input':'change',()=>{page=0;render()});
$('cards').addEventListener('input',e=>{const id=e.target.dataset.note;if(id){notes[id]={...notes[id],answer:e.target.value};save()}});
$('cards').addEventListener('click',e=>{const b=e.target.closest('[data-mark]');if(!b)return;const id=b.dataset.mark;notes[id]={...notes[id],state:notes[id]?.state===b.dataset.value?'':b.dataset.value};save();render()});
for(const [id,step] of [['prev',-1],['next',1]])$(id).addEventListener('click',()=>{page+=step;render();$('count').scrollIntoView({block:'start'})});
$('download').addEventListener('click',()=>{const blob=new Blob([JSON.stringify({version:1,date:'2026-12-03',notes},null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='book-spatial-review-answers.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});render();
</script></html>'''
(OUT/'index.html').write_text(html.replace('__DATA__',payload),encoding='utf-8')
print(json.dumps({'questions':len(questions),'ideas':len(ideas),'recommendations':len(RECOMMENDATIONS)}))
