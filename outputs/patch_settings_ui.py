from pathlib import Path
p=Path('src/main.jsx');s=p.read_text(encoding='utf-8')
s="import SettingsTabs from './SettingsTabs'\n"+s
s=s.replace("import './style.css'","import './style.css'\nimport './miniatureUi.css'")
start=s.index(" {panel==='settings'&&")
end=s.index("\n {panel==='music'",start)
block=s[start:end]
def section(a,b):return block[block.index(a):block.index(b)]
invite=section('<h3>초대</h3>','<h3>그래픽 품질</h3>')
space=section('<h3>그래픽 품질</h3>','<h3>화면 표시</h3>')
control=section('<h3>화면 표시</h3>','<SyncStatus/>')
records=block[block.index('<SyncStatus/>'):block.rindex('</>}')]
new=""" {panel==='settings'&&<><p className="eyebrow">MY LITTLE LIBRARY</p><h2>나의 서재 설정</h2><SettingsTabs sections={[
 {id:'space',label:'공간 연출',content:<>"""+space+"""</>},
 {id:'controls',label:'조작·캐릭터',content:<>"""+control+"""<ShortcutGuide/></>},
 {id:'share',label:'계정·공유',content:<><AccountSettings db={db} session={session} owner={owner}/>"""+invite+records+"""</>}
 ]}/></>}
"""
s=s[:start]+new+s[end:]
p.write_text(s,encoding='utf-8')
p=Path('src/style.css');s=p.read_text(encoding='utf-8');s=s.replace('family=DM+Sans:wght@400;500;600;700&','family=Gowun+Dodum&family=DM+Sans:wght@400;500;600;700&',1);p.write_text(s,encoding='utf-8')
