// Cross-section, radians per second, forearm arc, vertical travel, dance reach, lift time.
const profile=(width,pace,swing,bounce,flair,lift)=>({width,pace,swing,bounce,flair,lift})
const motions={
 ghost:profile(1.05,4.1,.08,.024,.85,.41),
 noa:profile(.93,4.8,.11,.017,1.03,.36),
 fox:profile(1.06,9.6,.24,.025,1,.34),
 saha:profile(.95,10.6,.27,.028,1.08,.30),
 rabbit:profile(1.02,10.2,.19,.039,.96,.37),
 oat:profile(.97,11,.22,.044,1.05,.32),
 labrador:profile(1.09,8.6,.21,.022,.92,.4),
 jindo:profile(1.02,9.4,.26,.028,1.02,.35)
}
export const companionMotion=id=>motions[id]||motions.ghost
export function liftProgress(progress,held,dt,motion){
 return Math.max(0,Math.min(1,progress+Math.min(dt,.1)*(held?1/motion.lift:-3.25)))
}
