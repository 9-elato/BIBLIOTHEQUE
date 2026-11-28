export function resolvedSeason(value='none',date=new Date()){
 if(value==='auto')return ['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][date.getMonth()]
 return ({christmas:'winter',halloween:'autumn',books:'spring'})[value]||value
}
export function seasonalTint(season){return ({spring:'#bad48c',summer:'#83aa63',autumn:'#c48a42',winter:'#9daba0'})[season]||null}
