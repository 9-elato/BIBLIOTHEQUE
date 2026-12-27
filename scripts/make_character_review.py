"""Assemble unretouched Blender review renders into numbered inspection sheets."""
from pathlib import Path
import argparse
import json
import zipfile
from PIL import Image,ImageDraw,ImageFont

ROOT=Path(__file__).resolve().parents[1]
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--output',default='outputs/character-review/2026-12-04')
parser.add_argument('--updated',action='store_true')
parser.add_argument('--date',default='2026.12.04')
parser.add_argument('--caption',default='귀 / 코 / 안경 연결 / 몸통 배색 수정')
args=parser.parse_args()
OUT=ROOT/args.output
SHEETS=OUT/'sheets';SHEETS.mkdir(exist_ok=True)
FONT=Path('C:/Windows/Fonts/malgun.ttf')
BOLD=Path('C:/Windows/Fonts/malgunbd.ttf')
def face(size,bold=False):return ImageFont.truetype(str(BOLD if bold else FONT),size)
CAST=[('ghost','여백','흰 유령'),('noa','누아','검은 유령'),('fox','우여','주황 여우'),('saha','사하','사막여우'),
      ('labrador','라도','래브라도 리트리버'),('jindo','시루','하얀 아기 시고르자브종'),('rabbit','오레','흰 토끼'),('oat','오트','베이지 토끼')]
manifest={r['id']:r for r in json.loads((OUT/'render-manifest.json').read_text(encoding='utf-8'))}
completed=[]
for number,(id,name,species) in enumerate(CAST,1):
    entry=manifest.get(id)
    if not entry or len(entry['shots'])!=6:continue
    sheet=Image.new('RGB',(2400,1910),'#ebe8e1');draw=ImageDraw.Draw(sheet)
    draw.text((62,38),f'{number:02d}  {name}',font=face(56,True),fill='#302e2b')
    draw.text((62,113),species+'  /  캐릭터 디테일 검토',font=face(26),fill='#6e685f')
    draw.text((2336,60),'BLENDER CYCLES',font=face(23),fill='#746c62',anchor='ra')
    draw.text((2336,101),args.date+' · '+('디테일 수정본' if args.updated else '현재 모델'),font=face(22),fill='#80796f',anchor='ra')
    for index,shot in enumerate(entry['shots']):
        col=index%3;row=index//3;x=52+col*774;y=178+row*810
        draw.rounded_rectangle((x,y,x+748,y+784),radius=23,fill='#f5f3ee',outline='#d8d1c6',width=2)
        draw.text((x+26,y+24),f'{number:02d}-{index+1:02d}  '+shot['label'],font=face(27,True),fill='#554d43')
        frame=Image.open(OUT/shot['file']).convert('RGBA')
        frame.thumbnail((712,672),Image.Resampling.LANCZOS)
        sheet.paste(frame,(x+(748-frame.width)//2,y+85+(672-frame.height)//2),frame)
    draw.text((62,1838),'전신 높이를 맞춘 검토용 배치 · 같은 중성 조명 · '+('수정한 실제 Blender 모델' if args.updated else '원본 모델 변경 없음'),font=face(23),fill='#7b7266')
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
        z.writestr('README.txt',(f'캐릭터 검토 이미지 | {args.date}\n\n'
            '01 여백 / 02 누아 / 03 우여 / 04 사하 / 05 라도 / 06 시루 / 07 오레 / 08 오트\n'
            '각 캐릭터: 01 정면 / 02 측면 / 03 후면 / 04 얼굴 / 05 특징 / 06 연결부 디테일\n'
            'sheets 폴더: 캐릭터별 6컷 검토 시트 8장\n'
            '최상위 폴더: 개별 원본 렌더 48장과 전체 인덱스\n'
            '예: 05-02는 라도의 측면입니다.\n\n'
            'Blender Cycles 렌더입니다. 모델·재질은 수정하지 않았습니다.\n'
            '전신 높이를 맞춰 촬영했으므로 캐릭터 간 실제 게임 크기 비교용은 아닙니다.\n').encode('utf-8'))
    print(archive)

if args.updated:
    selected=[(i+1,id,name) for i,(id,name,_) in enumerate(CAST) if id in manifest and len(manifest[id]['shots'])==6]
    overview=Image.new('RGB',(500*len(selected),1500),'#ebe8e1');draw=ImageDraw.Draw(overview)
    draw.text((42,30),'캐릭터 디테일 수정 · 정면 / 측면',font=face(42,True),fill='#302e2b')
    for col,(number,id,name) in enumerate(selected):
        x=col*500
        draw.text((x+250,122),f'{number:02d}  {name}',font=face(33,True),fill='#554d43',anchor='ma')
        for row,shot in enumerate(['01-front','02-side']):
            y=182+row*640
            frame=Image.open(OUT/f'{number:02d}-{id}-{shot}.png').convert('RGBA');frame.thumbnail((470,605),Image.Resampling.LANCZOS)
            overview.paste(frame,(x+(500-frame.width)//2,y+(605-frame.height)//2),frame)
    draw.text((42,1445),'BLENDER CYCLES · '+args.caption,font=face(24),fill='#756c60')
    overview.save(OUT/'00-detail-fit-overview.png',dpi=(180,180))
    archive=OUT/'character-detail-fit-review.zip'
    with zipfile.ZipFile(archive,'w',compression=zipfile.ZIP_STORED) as z:
        z.write(OUT/'00-detail-fit-overview.png','00-detail-fit-overview.png')
        for entry in manifest.values():
            for shot in entry['shots']:z.write(OUT/shot['file'],shot['file'])
        for file in completed:z.write(file,'sheets/'+file.name)
        z.write(OUT/'render-manifest.json','render-manifest.json')
        clothing=ROOT/'outputs/character-cast'
        for filename in ['change-notes.txt','production-motion-audit.png']:
            file=OUT/filename
            if file.exists():z.write(file,filename)
        for dog in ['labrador','jindo']:
            for view in ['cloth-front','cloth-back']:
                file=clothing/f'{dog}-{view}.png'
                if file.exists():z.write(file,'clothing/'+file.name)
        if (clothing/'dogs-clothing-details.png').exists():z.write(clothing/'dogs-clothing-details.png','clothing/dogs-clothing-details.png')
        z.writestr('README.txt',(f'{args.date} 캐릭터 디테일 수정본\n'
            + ' / '.join(f'{number:02d} {name}' for number,_,name in selected)+'\n'
            +
            '01 정면 / 02 측면 / 03 후면 / 04 얼굴 / 05 수정부 확대 / 06 측면 연결부\n'
            'clothing: 라도 목도리와 시루 후드·소매의 앞뒤 확대 4컷과 비교 시트\n'
            '사이트에 사용하는 모델과 동일한 Blender 형상으로 렌더링했습니다.\n'
            '전신 높이를 맞춘 검토용 배치로, 게임 내 키 비교용은 아닙니다.\n').encode('utf-8'))
    print(archive)
