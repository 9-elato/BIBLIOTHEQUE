// Width is extra fabric on each side of the measured avatar. Depth is the
// distance the free hem extends below the hip in the local seated pose.
const cut=(color,weave,width,thickness,depth,fall)=>({color,weave,width,thickness,depth,fall})
export const BLANKETS={
 salon:cut('#ba7681','velvet',.05,.021,.12,.06),
 ballet:cut('#cab7ae','linen',.012,.013,.09,.058),
 movement:cut('#768e78','knit',.046,.023,.14,.087),
 atelier:cut('#887cb4','plush',.072,.029,.16,.095),
 cinema:cut('#514968','velvet',0,.016,.09,0),
 lounge:cut('#e4c77f','knit',0,.022,.09,.045),
 bookbar:cut('#642b3b','plush',.10,.035,.20,0),
 study:cut('#536556','linen',-.03,.012,.085,.057),
 veranda:cut('#779fa4','linen',.026,.013,.145,.088),
 conservatory:cut('#93a273','linen',.018,.014,.11,.067),
 garden:cut('#d0a875','knit',.04,.02,.143,.092),
 forest:cut('#527168','plush',.056,.03,.18,.097),
 spa:cut('#c4bba2','plush',.074,.034,.188,.109),
 deck:cut('#a5c4bc','linen',.033,.014,.158,.094),
 rain:cut('#687e96','knit',.054,.028,.153,.084),
 tavern:cut('#9d7049','knit',.025,.024,.12,.059),
 cafe:cut('#be8871','velvet',.02,.018,.114,.052),
 private:cut('#b4aa8e','plush',.045,.026,.135,.079),
 attic:cut('#818251','velvet',.018,.019,.14,.069),
 cushion:cut('#cca777','knit',.036,.023,.12,.103),
 bed:cut('#3f527a','plush',.098,.032,.164,.129),
 lying:cut('#3f527a','plush',.231,.032,.42,.262),
 roof:cut('#a07151','knit',.069,.03,.188,.117),
 terrace:cut('#5d638b','knit',.089,.027,.192,.124),
 cloud:cut('#c1bbdb','plush',.075,.034,.177,.121),
 dome:cut('#537184','velvet',.037,.022,.134,.081),
 reading:cut('#9a795c','knit',.015,.019,.112,.066),
}
const areas=[
 ['arcade','rain'],['salon','salon'],['ballet','ballet'],['movement','movement'],['atelier','atelier'],
 ['cinema','cinema'],['lounge','lounge'],['upper','bookbar'],['reading-sofa','bookbar'],
 ['attic-daybed','bed'],['attic-cushion','cushion'],['attic-writing','study'],['attic','attic'],
 ['roof','roof'],['terrace','terrace'],['dome','dome'],['cloud','cloud'],
 ['study','study'],['veranda','veranda'],['conservatory','conservatory'],['garden','garden'],['meadow','garden'],
 ['forest','forest'],['basement','forest'],['spa-deck','deck'],['spa-garden','garden'],['spa','spa'],['spring','spa'],
 ['rain','rain'],['tavern','tavern'],['cafe-private','private'],['cafe','cafe']
]
export const blanketProfile=id=>areas.find(([prefix])=>id?.startsWith(prefix))?.[1]||'reading'
export const coveredByDefault=id=>['bed','lounge','bookbar','private'].includes(blanketProfile(id))
