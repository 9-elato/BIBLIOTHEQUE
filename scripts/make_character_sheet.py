"""Lay out the real Cycles renders with Korean labels for delivery."""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont

ROOT=Path(__file__).resolve().parents[1]
FOLDER=ROOT/'outputs/character-cast'
font=Path('C:/Windows/Fonts/malgun.ttf')
def face(size):return ImageFont.truetype(str(font),size)
sheet=Image.new('RGB',(1760,1340),'#f4f0e7')
draw=ImageDraw.Draw(sheet)
draw.text((74,44),'여덟 캐릭터',font=face(49),fill='#332e29')
draw.text((76,116),'BLENDER CYCLES  /  실제 사이트 모델 · 2026.12.04',font=face(21),fill='#756b60')
rows=[('ghost','여백','흰 유령','편지 · 시 · 빗소리'),('noa','누아','검은 유령','무성영화 · 심야 재즈'),
 ('fox','우여','주황 여우','추리소설 · 에스프레소'),('saha','사하','사막여우','여행기 · 지도 · 소리 수집'),
 ('labrador','라도','베이지 래브라도','축구 · 아스날'),('jindo','진도','흰 진돗개','UFC'),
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
