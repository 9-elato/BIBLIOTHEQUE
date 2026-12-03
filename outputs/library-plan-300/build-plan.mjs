import fs from 'node:fs/promises';
import path from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const base = path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1'));
const bundled = 'C:/Program Files/WindowsApps/OpenAI.CodexPrimaryRuntime.v26-1119-907-0_26.1119.907.0_x64__3k8sg7r9htsxt/dependencies/node/node_modules';
const require = createRequire(import.meta.url);
const { Workbook, SpreadsheetFile } = await import(pathToFileURL(require.resolve('@oai/artifact-tool', { paths: [bundled] })).href);
const raw = await fs.readFile(path.join(base, 'plan-data.txt'), 'utf8');
const progress = JSON.parse(await fs.readFile(path.join(base,'progress.json'),'utf8').catch(()=>'{"items":{}}'));
const groups = []; let group;
for (const line of raw.split(/\r?\n/).filter(Boolean)) {
  if (line.startsWith('@')) {
    const [id, name, priority, criterion] = line.slice(1).split('|');
    group = { id: Number(id), name, priority, criterion, stages: [] }; groups.push(group);
  } else {
    const [title, list] = line.split('|'); const tasks = list.split(',');
    if (tasks.length !== 10) throw new Error(`${title}: ${tasks.length} items`);
    if (new Set(tasks).size !== 10) throw new Error(`Duplicate in ${title}`);
    group.stages.push({title, tasks});
  }
}
if (groups.length !== 30 || groups.some(g => g.stages.length !== 10)) throw new Error('Expected 30 × 10 stages');
const stages = []; const items = [];
const code = n => String(n).padStart(3, '0');
for (const g of groups) for (const s of g.stages) {
  const n = stages.length + 1;
  const firstInGroup = (n - 1) % 10 === 0;
  const prerequisite = n === 1 ? '없음 — 현재 상태 측정부터' : !firstInGroup ? `${code(n-1)} 단계 확인 후` : g.id === 2 ? '001–010 성능 기준' : g.id === 3 ? '011–020 구조 기준' : g.id === 30 ? '001–290 중 적용한 항목' : '011–030 구조·조작 기준';
  stages.push({ n, g, ...s, prerequisite });
  s.tasks.forEach((task, i) => {
    const kind = /제안|확장점|후보|정책|질문|재지정/.test(task) ? '선택 제안' : /재검증|확인|검사|검수|측정|비교|기록$|목록|대조|추적|유지$|검증/.test(task) ? '점검·재검증' : '개선 검토';
    items.push([`${code(n)}-${String(i+1).padStart(2,'0')}`, n, g.name, s.title, task, kind === '선택 제안' ? 'P2' : g.priority, kind, '미착수']);
  });
}
if (stages.length !== 300 || items.length !== 3000 || new Set(items.map(x => x[0])).size !== 3000) throw new Error('Count or ID failure');
for(const item of items) item[7]=progress.items?.[item[0]]||'미착수';
if (new Set(items.map(x => `${x[3]} / ${x[4]}`)).size !== 3000) throw new Error('Duplicate contextual task');
const wb = Workbook.create();
const overview = wb.worksheets.add('전체 계획');
const road = wb.worksheets.add('300단계');
const detail = wb.worksheets.add('3000개 항목');
const palette = { ink:'#26362D', green:'#334D40', cream:'#F3F5EF', gold:'#FFF1CA', muted:'#607265' };
function styleSheet(sheet, range, widths) {
  sheet.showGridLines = false;
  sheet.getRange(range).format.font = { name:'Malgun Gothic', size:11, color:palette.ink };
  sheet.getRange(range).format.verticalAlignment = 'center';
  sheet.getRange(range).format.wrapText = true;
  widths.forEach((w,i) => sheet.getRangeByIndexes(0,i,Number(range.match(/\d+$/)[0]),1).format.columnWidthPx = w);
}
function title(sheet, text, end) {
  sheet.getRange('A2').values = [[text]];
  sheet.getRange('A2').format.font = {name:'Malgun Gothic', size:16, bold:true, color:palette.green};
  sheet.getRange(`A2:${end}2`).format.rowHeightPx = 32;
  sheet.getRange(`A3:${end}3`).format.borders = {bottom:{style:'thin',color:'#AAB8AA'}};
}
function header(sheet, range) {
  sheet.getRange(range).format = {fill:palette.green, font:{name:'Malgun Gothic',size:11,bold:true,color:'#FFFFFF'}, rowHeightPx:32, horizontalAlignment:'center', verticalAlignment:'center',wrapText:true};
}
styleSheet(overview,'A1:F67',[80,225,120,120,150,560]);
overview.tabColor = palette.green;
title(overview,'BIBLIOTHEQUE · 300단계 세부 수정 계획','F');
// Unmerged, long opening labels deliberately span empty cells visually.
overview.getRange('A2').format.wrapText = false;
overview.getRange('A4').values = [['계획 범위']]; overview.getRange('B4').values = [['30개 분야 · 단계별 10개 항목']];
overview.getRange('D4').values = [['전체 단계']]; overview.getRange('E4').formulas = [["=COUNTA('300단계'!A7:A306)"]];
overview.getRange('D5').values = [['전체 항목']]; overview.getRange('E5').formulas = [["=COUNTA('3000개 항목'!A7:A3006)"]];
overview.getRange('A5').values = [['작성 기준']]; overview.getRange('B5:C5').values = [['2026-11-22','요청 이력 기반']];
overview.getRange('F4').values = [['현재 결함 3,000건을 확정한 목록이 아닙니다. 개선 검토·선택 제안·기존 수정 재검증을 포함한 작업 계획입니다.']];
overview.getRange('F5').values = [['이번 산출물은 계획 문서입니다. 앱 코드 수정·PC2 실행 검증·배포 완료를 뜻하지 않습니다.']];
overview.getRange('A4:F5').format.rowHeightPx = 48;
overview.getRange('A7:F10').values = [
 ['순서','P0 먼저','P1 다음','P2 선택','상태 입력','번호는 분야별 실행 순서입니다. P0 구조·성능을 먼저 해결하고 선행 조건을 확인한 뒤 장식과 제안을 적용합니다.'],
 ['의미','P0 안정성','P1 핵심 경험','P2 선택 확장','미착수로 시작','개선 검토는 현재 상태 확인 후 필요한 것만 수정합니다. 점검·재검증은 기존 변경의 유지 여부를 확인합니다.'],
 ['완료','증거 확인','기록 보존','성능 확인','노란 칸 수정','완료 상태는 실제 반영·검수 증거가 있을 때만 지정합니다. 행 수를 완성도 %나 수정 횟수로 환산하지 않습니다.'],
 ['사용법','분야 필터','우선순위 필터','상태 필터','ID로 지시','예: 103-01부터 103-10까지 진행. 단계별 완료 기준은 300단계 시트에 있습니다. 선택 제안은 확정 후 구현합니다.']
];
overview.getRange('A7:F10').format.rowHeightPx = 52;
overview.getRange('A7:E10').format.fill = palette.cream;
header(overview,'A12:F12');
overview.getRange('A12:F12').values = [['분야','범위','시작 단계','끝 단계','핵심 우선순위','분야 완료 기준']];
overview.getRange('A13:F42').values = groups.map(g => [g.id,g.name,(g.id-1)*10+1,g.id*10,g.priority,g.criterion]);
overview.getRange('A13:F42').format.rowHeightPx = 52;
for(let i=0;i<30;i++) if(i%2===0) overview.getRange(`A${13+i}:F${13+i}`).format.fill=palette.cream;
header(overview,'A45:F45'); overview.getRange('A45:F45').values=[['질문','관련 단계','결정 시점','권장 기본값','진행 영향','구체화할 사항 — 답변 전에는 해당 선택 기능의 구현을 보류']];
overview.getRange('A46:F53').values=[
 ['Q1','179','행동 확장 전','물가 휴식 유지','선택 기능','온천은 족욕까지만 허용할까요, 몸을 담그는 입욕도 원하시나요? 선택에 따라 자세·의상·카메라 범위가 달라집니다.'],
 ['Q2','214·211','배경 확장 전','기존 경관 보존','배경 제안','바다 원경에 작은 섬과 배를 추가할까요, 탁 트인 수평선만 유지할까요?'],
 ['Q3','267–268','전시 확장 전','기존 기록 보존','개인화','새 자료 전시는 직접 만든 사진·글 중심일까요, 독서 기록과 수집품 중심일까요?'],
 ['Q4','277','최종 정령 제작 전','임시 형태 유지','캐릭터 외형','종이·책갈피 정령은 추후 주실 이미지로 교체합니다. 개수와 대표 색상도 함께 확정하면 좋겠습니다.'],
 ['Q5','269·295','기기 간 저장 전','수동 백업 제공','데이터 설계','독서 기록을 계정으로 PC 간 동기화할까요, 파일 내보내기·가져오기로 관리할까요? Git 동기화와는 별개입니다.'],
 ['Q6','090·154','장부 확장 전','기존 메모 우선','기록 기능','글쓰기 시간과 별 관측 기록도 활동 장부에 남길까요, 독서·출석만 유지할까요?'],
 ['Q7','267','배치 확장 전','통로 보호 경고','배치 자유도','자유 배치 시 통로가 막히면 경고만 표시할까요, 반드시 이동 폭을 확보하도록 제한할까요?'],
 ['Q8','296–297','성능 목표 확정 전','동일 조건 전후 비교','품질 선택','PC2에서 가장 중요한 목표를 부드러운 60fps와 더 높은 화면 품질 중 어디에 둘까요? 사양별 목표는 실측 후 정합니다.']
];
overview.getRange('A46:F53').format.rowHeightPx=70;
overview.getRange('A56').values=[['반영 원칙']]; overview.getRange('B56:F56').values=[['유령·여우·래브라도','권투 장갑 제외','오후·저녁 2종','큰 우측 팝업 제거','작은 음악 컨트롤, 도서관 활동 장부, 부드러운 동화풍과 재질 디테일을 유지합니다.']];
overview.getRange('A56:F56').format.rowHeightPx=48;
overview.getRange('A58').values=[['근거']]; overview.getRange('B58').values=[['사용자 대화의 공간·캐릭터·기능 요구와 기존 구조 점검 사항.']]; overview.getRange('B58').format.wrapText=false;
overview.getRange('A59').values=[['주의']]; overview.getRange('B59').values=[['단계 내 항목은 수정·검증 단위입니다. 모든 항목을 새 기능으로 추가하라는 의미는 아닙니다.']]; overview.getRange('B59').format.wrapText=false;
overview.getRange('A60').values=[['판단']]; overview.getRange('B60').values=[['실제 시각 검수·성능 수치 없이 80%·95% 완성도 또는 2배·3배 개선을 확정하지 않습니다.']]; overview.getRange('B60').format.wrapText=false;

styleSheet(road,'A1:H306',[70,180,240,90,190,470,80,80]); road.tabColor='#607265';
title(road,'300단계 · 순서와 완료 기준','H'); road.getRange('A2').format.wrapText=false;
road.getRange('A4').values=[['분야별 단계 목록 · 선행 조건 확인 → 해당 단계 10개 항목 검토 → 실제 증거로 완료 판단']]; road.getRange('A4').format.wrapText=false;
road.getRange('A6:H6').values=[['단계','분야','단계 목표','우선순위','선행 조건','완료 기준','항목 수','완료 항목']]; header(road,'A6:H6');
road.getRange('A7:H306').values=stages.map(s=>[s.n,s.g.name,s.title,s.g.priority,s.prerequisite,`${s.title}: ${s.g.criterion}`,10,null]);
road.getRange('A7:H306').format.rowHeightPx=72;
road.getRange('H7:H306').formulas=stages.map(s=>[`=COUNTIFS('3000개 항목'!$B$7:$B$3006,A${s.n+6},'3000개 항목'!$H$7:$H$3006,"완료")`]);
road.tables.add('A6:H306',true,'StagePlan');
road.freezePanes.freezeRows(6);
for(let g=0;g<30;g++) if(g%2===0) road.getRange(`A${7+g*10}:H${16+g*10}`).format.fill=palette.cream;

styleSheet(detail,'A1:H3006',[95,65,180,220,380,85,125,95]); detail.tabColor='#A78850';
title(detail,'3,000개 항목 · 실행 및 재검증 목록','H'); detail.getRange('A2').format.wrapText=false;
detail.getRange('A4').values=[['상태만 노란색 입력 칸입니다. 완료는 반영·검수 증거가 있을 때 지정하세요. 개선 검토는 현 상태 확인 후 적용합니다.']]; detail.getRange('A4').format.wrapText=false;
detail.getRange('A6:H6').values=[['항목 ID','단계','분야','수정 대상','세부 수정·검증 사항','우선순위','구분','상태']]; header(detail,'A6:H6');
detail.getRange('A7:H3006').values=items;
detail.getRange('A7:H3006').format.rowHeightPx=38;
detail.tables.add('A6:H3006',true,'ActionItems');
for(let g=0;g<30;g++) if(g%2===0) detail.getRange(`A${7+g*100}:H${106+g*100}`).format.fill=palette.cream;
detail.getRange('H7:H3006').format.fill=palette.gold;
detail.getRange('H7:H3006').dataValidation={rule:{type:'list',values:['미착수','진행 중','검수 중','완료','보류','해당 없음']}};
detail.getRange('H7:H3006').conditionalFormats.add('containsText',{text:'완료',format:{fill:'#DFEBDD',font:{color:'#285934'}}});
detail.getRange('F7:F3006').conditionalFormats.add('containsText',{text:'P0',format:{font:{color:'#A33B2F',bold:true}}});
detail.freezePanes.freezeRows(6);
wb.recalculate();
console.log(JSON.stringify({groups:groups.length,stages:stages.length,items:items.length,uniqueIDs:new Set(items.map(x=>x[0])).size,perStage:10}));
console.log((await wb.inspect({kind:'region',sheetId:overview.name,range:'D4:F5',maxChars:1600})).ndjson);
console.log((await wb.inspect({kind:'region',sheetId:detail.name,range:'A2997:H3006',tableMaxRows:10,tableMaxCols:8,maxChars:2200})).ndjson);
const errors=await wb.inspect({kind:'match',searchTerm:'#REF!|#DIV/0!|#VALUE!|#NAME\\?|#N/A',options:{useRegex:true,maxResults:20},maxChars:1600}); console.log(errors.ndjson);
const xlsx=await SpreadsheetFile.exportXlsx(wb);
await xlsx.save(path.join(base,'BIBLIOTHEQUE_300단계_3000개_수정계획.xlsx'));
for(const [sheetName,range,name] of [
 ['전체 계획','A1:F16','overview'],['전체 계획','A45:F53','questions'],['300단계','A1:H10','stages'],['3000개 항목','A1:H17','items'],['3000개 항목','C2357:H2366','labrador'],['3000개 항목','A2997:H3006','last']
]) {
 const preview=await wb.render({sheetName,range,scale:1,format:'png'});
 await fs.writeFile(path.join(base,`preview-${name}.png`),new Uint8Array(await preview.arrayBuffer()));
}
await fs.writeFile(path.join(base,'validation.json'),JSON.stringify({groups:30,stages:300,items:3000,itemsPerStage:10,idsUnique:true,stageActionsUnique:true,generatedAt:'2026-11-22'},null,2));
console.log('EXPORTED');
