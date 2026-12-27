export const SHORTCUTS={KeyE:'interact',KeyR:'posture',KeyQ:'read',KeyB:'blanket',KeyP:'popcorn',KeyG:'cola',KeyH:'sky',KeyC:'camera',KeyV:'freeCamera',KeyI:'inspect',KeyF:'front',KeyT:'align',KeyM:'map',Escape:'close'}
export function shortcutAllowed(e){return !e.defaultPrevented&&!e.isComposing&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target?.closest?.('input,textarea,select,[contenteditable="true"],[contenteditable=""]')}
export function shortcutAction(e){return shortcutAllowed(e)&&!e.repeat?SHORTCUTS[e.code]||null:null}
export const TRANSPORT_SHORTCUT_HELP=[['이동수단','W 전진 · S 감속 · A/D 조향 · E 탑승/주차'],['자전거','↑↓ 또는 W/S로 속도 설정 · 손을 떼면 유지 · Space로 정지'],['탑승 중 F / Shift','벨·경적·균형 포즈 / 짧은 가속'],['Space / Ctrl','보드 Space 점프 · 유령 Space 상승 / Ctrl 하강 · 비행 버튼으로 착지']]
export const SHORTCUT_HELP=[['W A S D / 방향키','이동 · 사다리에서는 오르내리기 / 좌우 이동'],['마우스 드래그 / 휠','시야 회전 / 확대·축소 · 마우스 고정 버튼으로 자유롭게 둘러보기'],['모바일','왼쪽 방향 버튼 이동 · 오른쪽 화면 드래그로 시야 회전 · 두 손가락 확대'],['C / V / I','1·3인칭 전환 / 자유 카메라 / 사물 관찰'],['E','가까운 물건 사용 · 앉기 / 일어나기'],['R','북바 기대기 · 리클라이너 조절 · 데이베드 눕기'],['Q','들고 있는 책 펼치기'],['B','좌석에서 담요 덮기 / 내려놓기'],['P / G','팝콘 먹기 / 콜라 마시기 · 북카페·북바 G 한 모금'],['H','북카페·북바 잔 내려놓기 / 들기 · 잔디·테라스 하늘 보기'],['F','캐릭터 정면 보기'],['T','캐릭터 뒤로 시야 정렬 · 확대 초기화'],['M','지도 열기 / 닫기'],['Esc','열린 창 닫기 · 관찰 시점 종료 · 자동 이동 취소']]

SHORTCUT_HELP.push(...TRANSPORT_SHORTCUT_HELP)
