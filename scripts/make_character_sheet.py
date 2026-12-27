"""Lay out the real Cycles renders with Korean labels for delivery."""
from pathlib import Path
import argparse
from PIL import Image,ImageDraw,ImageFont

ROOT=Path(__file__).resolve().parents[1]
FOLDER=ROOT/'outputs/character-cast'
font=Path('C:/Windows/Fonts/malgun.ttf')
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--date',default='2026.12.04')
args=parser.parse_args()
def face(size):return ImageFont.truetype(str(font),size)
sheet=Image.new('RGB',(1760,1340),'#f4f0e7')
draw=ImageDraw.Draw(sheet)
draw.text((74,44),'여덟 캐릭터',font=face(49),fill='#332e29')
draw.text((76,116),'BLENDER CYCLES  /  실제 사이트 모델 · '+args.date,font=face(21),fill='#756b60')
rows=[('ghost','여백','흰 유령','편지 · 시 · 빗소리'),('noa','누아','검은 유령','무성영화 · 심야 재즈'),
 ('fox','우여','주황 여우','추리소설 · 에스프레소'),('saha','사하','사막여우','여행기 · 지도 · 소리 수집'),
 ('labrador','라도','베이지 래브라도','축구 · 아스날'),('jindo','시루','하얀 아기 시고르자브종','UFC'),
 ('rabbit','오레','흰 토끼','흑백영화 · 재즈 · 밀크티'),('oat','오트','베이지 토끼','차 · 쿠키 · 실험')]
for i,(id,name,species,taste) in enumerate(rows):
 x=64+(i%4)*414;y=190+(i//4)*544
 draw.rounded_rectangle((x,y,x+390,y+520),radius=23,fill='#faf8f3',outline='#ded7ca',width=2)
 image=Image.open(FOLDER/(id+'.png')).convert('RGBA')
 image.thumbnail((350,382),Image.Resampling.LANCZOS)
 sheet.paste(image,(x+(390-image.width)//2,y+12+(382-image.height)//2),image)
 draw.text((x+24,y+402),name,font=face(32),fill='#40382e')
 draw.text((x+24,y+448),species,font=face(19),fill='#766954')
 draw.text((x+24,y+483),taste,font=face(17),fill='#8a7c6c')
draw.text((76,1296),'같은 모델을 웹용 GLB와 편집용 .blend로 저장했습니다.',font=face(18),fill='#817468')
sheet.save(FOLDER/'eight-characters-blender.png')
print(FOLDER/'eight-characters-blender.png')

if all((FOLDER/(id+'-back.png')).exists() for id in ['labrador','jindo']):
 dogs=Image.new('RGB',(1800,1360),'#f4f0e7');draw=ImageDraw.Draw(dogs)
 draw.text((68,35),'라도 · 시루',font=face(46),fill='#332e29')
 draw.text((70,104),'BLENDER CYCLES  /  실제 사이트 모델 · '+args.date,font=face(21),fill='#756b60')
 for row,(id,title,detail) in enumerate([
   ('labrador','라도 · 래브라도','크림 베이지 · 넓게 처진 귀 · 아스날 유니폼과 목도리'),
   ('jindo','시루 · 시고르자브종','우윳빛 흰 털 · 살짝 접힌 귀 · UFC 후드와 빨간 손목 밴드')]):
  y=160+row*578
  draw.rounded_rectangle((50,y,1750,y+552),radius=24,fill='#faf8f3',outline='#ded7ca',width=2)
  for col,(suffix,label) in enumerate([('-front','정면'),('-side','측면'),('-back','후면')]):
   frame=Image.open(FOLDER/(id+suffix+'.png')).convert('RGBA');frame.thumbnail((500,430),Image.Resampling.LANCZOS)
   x=85+col*550
   dogs.paste(frame,(x+(500-frame.width)//2,y+14+(430-frame.height)//2),frame)
   draw.text((x+250,y+446),label,font=face(18),fill='#8a7c6c',anchor='mt')
  draw.text((82,y+480),title,font=face(25),fill='#40382e')
  draw.text((430,y+485),detail,font=face(20),fill='#766954')
 dogs.save(FOLDER/'dogs-reference-blender.png')
 print(FOLDER/'dogs-reference-blender.png')

if all((FOLDER/(id+'-cloth-back.png')).exists() for id in ['labrador','jindo']):
 cloth=Image.new('RGB',(1520,1420),'#f4f0e7');draw=ImageDraw.Draw(cloth)
 draw.text((48,30),'라도 · 시루 | 의상 마감',font=face(38),fill='#332e29')
 draw.text((50,91),'BLENDER CYCLES / 니트 목도리 · 면 후드 · 소매 마감',font=face(21),fill='#756b60')
 for row,(id,name) in enumerate([('labrador','라도'),('jindo','시루')]):
  labels=('앞면 · 목도리 두께와 소매','뒷면 · 목도리와 유니폼') if id=='labrador' else ('앞면 · 후드와 소매 마감','뒷면 · 후드의 두께와 볼륨')
  for col,(suffix,label) in enumerate(zip(['cloth-front','cloth-back'],labels)):
   x=32+col*744;y=140+row*632
   draw.rounded_rectangle((x,y,x+712,y+612),radius=22,fill='#faf8f3',outline='#ded7ca',width=2)
   frame=Image.open(FOLDER/(id+'-'+suffix+'.png')).convert('RGBA');frame.thumbnail((560,550),Image.Resampling.LANCZOS)
   cloth.paste(frame,(x+(712-frame.width)//2,y+12),frame)
   draw.text((x+28,y+566),name+' · '+label,font=face(21),fill='#766954')
 cloth.save(FOLDER/'dogs-clothing-details.png')
 print(FOLDER/'dogs-clothing-details.png')
