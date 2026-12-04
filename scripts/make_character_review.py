"""Assemble unretouched Blender review renders into numbered inspection sheets."""
from pathlib import Path
import json
import zipfile
from PIL import Image,ImageDraw,ImageFont

ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'outputs/character-review/2026-12-04'
SHEETS=OUT/'sheets';SHEETS.mkdir(exist_ok=True)
FONT=Path('C:/Windows/Fonts/malgun.ttf')
BOLD=Path('C:/Windows/Fonts/malgunbd.ttf')
def face(size,bold=False):return ImageFont.truetype(str(BOLD if bold else FONT),size)
CAST=[('ghost','여백','흰 유령'),('noa','누아','검은 유령'),('fox','우여','주황 여우'),('saha','사하','사막여우'),
      ('labrador','라도','래브라도 리트리버'),('jindo','진도','흰 진돗개'),('rabbit','오레','흰 토끼'),('oat','오트','베이지 토끼')]
manifest={r['id']:r for r in json.loads((OUT/'render-manifest.json').read_text(encoding='utf-8'))}
completed=[]
for number,(id,name,species) in enumerate(CAST,1):
    entry=manifest.get(id)
    if not entry or len(entry['shots'])!=6:continue
    sheet=Image.new('RGB',(2400,1910),'#ebe8e1');draw=ImageDraw.Draw(sheet)
    draw.text((62,38),f'{number:02d}  {name}',font=face(56,True),fill='#302e2b')
    draw.text((62,113),species+'  /  캐릭터 디테일 검토',font=face(26),fill='#6e685f')
    draw.text((2336,60),'BLENDER CYCLES',font=face(23),fill='#746c62',anchor='ra')
    draw.text((2336,101),'2026.12.04 · 현재 모델',font=face(22),fill='#80796f',anchor='ra')
    for index,shot in enumerate(entry['shots']):
        col=index%3;row=index//3;x=52+col*774;y=178+row*810
        draw.rounded_rectangle((x,y,x+748,y+784),radius=23,fill='#f5f3ee',outline='#d8d1c6',width=2)
        draw.text((x+26,y+24),f'{number:02d}-{index+1:02d}  '+shot['label'],font=face(27,True),fill='#554d43')
        frame=Image.open(OUT/shot['file']).convert('RGBA')
        frame.thumbnail((712,672),Image.Resampling.LANCZOS)
        sheet.paste(frame,(x+(748-frame.width)//2,y+85+(672-frame.height)//2),frame)
    draw.text((62,1838),'전신 높이를 맞춘 검토용 배치 · 같은 중성 조명 · 원본 모델 변경 없음',font=face(23),fill='#7b7266')
    path=SHEETS/f'{number:02d}-{id}-review.png';sheet.save(path,dpi=(180,180));completed.append(path)
    print(path)

if len(completed)==8:
    overview=Image.new('RGB',(2400,1700),'#ebe8e1');draw=ImageDraw.Draw(overview)
    draw.text((60,35),'여덟 캐릭터 · 검토 인덱스',font=face(48,True),fill='#302e2b')
    draw.text((62,107),'개별 시트마다 정면 · 측면 · 후면 · 확대샷 3종을 담았습니다.',font=face(25),fill='#6e685f')
    for i,(id,name,species) in enumerate(CAST):
        x=48+(i%4)*582;y=168+(i//4)*734
        draw.rounded_rectangle((x,y,x+558,y+704),radius=22,fill='#f5f3ee',outline='#d8d1c6',width=2)
        frame=Image.open(OUT/f'{i+1:02d}-{id}-01-front.png').convert('RGBA');frame.thumbnail((510,580),Image.Resampling.LANCZOS)
        overview.paste(frame,(x+(558-frame.width)//2,y+15+(580-frame.height)//2),frame)
        draw.text((x+26,y+605),f'{i+1:02d}  '+name,font=face(31,True),fill='#40382e')
        draw.text((x+26,y+655),species,font=face(23),fill='#766954')
    overview.save(OUT/'00-eight-character-index.png',dpi=(180,180))
    archive=OUT/'eight-character-review.zip'
    with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_STORED) as z:
        images=[OUT/'00-eight-character-index.png']+[OUT/shot['file'] for entry in manifest.values() for shot in entry['shots']]
        for file in sorted(images):z.write(file,file.name)
        for file in completed:z.write(file,'sheets/'+file.name)
        z.write(OUT/'render-manifest.json','render-manifest.json')
        z.writestr('README.txt',('캐릭터 검토 이미지 | 2026.12.04\n\n'
            '01 여백 / 02 누아 / 03 우여 / 04 사하 / 05 라도 / 06 진도 / 07 오레 / 08 오트\n'
            '각 캐릭터: 01 정면 / 02 측면 / 03 후면 / 04 얼굴 / 05 특징 / 06 연결부 디테일\n'
            'sheets 폴더: 캐릭터별 6컷 검토 시트 8장\n'
            '최상위 폴더: 개별 원본 렌더 48장과 전체 인덱스\n'
            '예: 05-02는 라도의 측면입니다.\n\n'
            'Blender Cycles 렌더입니다. 모델·재질은 수정하지 않았습니다.\n'
            '전신 높이를 맞춰 촬영했으므로 캐릭터 간 실제 게임 크기 비교용은 아닙니다.\n').encode('utf-8'))
    print(archive)
