// Independent engine, tyre and drivetrain voices. No engine buzz on pedal/board vehicles.
export function transportAudioProfile(r){
 const silent={engine:0,roll:0,chain:0,hz:40,cutoff:900};
 if(!r||['approaching','boarding','dismounting'].includes(r.phase))return silent;
 const speed=Math.max(0,Math.min(9,Number(r.speed)||0));
 if(r.kind==='motorcycle')return {engine:r.engine?.055+speed*.009:0,roll:speed*.009,chain:0,hz:32+speed*11,cutoff:430+speed*65};
 if(r.kind==='bicycle')return {engine:0,roll:speed*.012,chain:speed>.12?.007:0,hz:40,cutoff:1100+speed*100};
 if(r.kind==='skateboard')return {engine:0,roll:speed*.021,chain:0,hz:40,cutoff:650+speed*150};
 return {...silent,engine:.018+speed*.003,hz:170};
}
