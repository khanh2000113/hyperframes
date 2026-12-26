import {createMotionClock,type MotionEvent} from "../character-system/v1";
import {footfalls} from "./route";

const e=(id:string,frame:number,kind:string,after:string[]=[],sfx?:MotionEvent["sfx"]):MotionEvent=>({id,frame,kind,after,sfx});
export const clock=createMotionClock(30,[
  e("hook",0,"action"),e("touch-4",18,"contact",["hook"],["click.wav",.10,.12,.1]),
  e("bed-fold",25,"morph",["touch-4"],["rubber",.27,.115,.1]),
  e("bed-lock",63,"assembly",["bed-fold"],["thud",.26,.16,-.12]),
  e("alarm",81,"alarm",["bed-lock"],["ding.wav",.62,.17,.2]),
  e("alarm-repeat",99,"alarm",["alarm"],["ding.wav",.38,.10,.2]),
  e("stretch",110,"stretch",["alarm"],["tension",.36,.09,-.08]),
  e("rise",128,"action",["stretch"]),e("soles",156,"plant",["rise"],["shoe",.15,.145,-.05]),
  e("up-pull",161,"deformation",["soles"],["rubber",.24,.09,-.09]),
  e("jacket-word",204,"reveal",["rise"]),e("jacket-fold",235,"morph",["jacket-word"],["reverse_whoosh.wav",.34,.115,.15]),
  e("jacket-sleeves",247,"morph",["jacket-fold"]),e("jacket-ready",272,"assembly",["jacket-sleeves"],["snap",.15,.12,.12]),
  e("reach",273,"action",["jacket-ready"]),e("grip",290,"contact",["reach"],["click.wav",.125,.11,.13]),
  e("dress",293,"action",["grip"],["scrape",.28,.10,.07]),
  e("jacket-on",326,"attachment",["dress"],["snap.wav",.17,.145,-.03]),
  e("release",331,"release",["jacket-on"]),e("hands-free",346,"action",["release"]),
  e("blink1",326,"blink",["grip"]),e("head-out",390,"action",["hands-free"]),
  e("portal-growth",425,"deformation",["head-out"],["rubber",.32,.115,.17]),
  e("portal-open",465,"open",["portal-growth"],["chime.wav",.4,.11,.12]),
  e("traverse",475,"portal-crossing",["portal-open"],["whoosh_soft.wav",.32,.11,.14]),
  e("street",496,"reveal",["traverse"]),e("blink2",521,"blink",["street"]),
  e("brake",567,"brake",["street"],["scrape",.18,.105,-.10]),
  e("turn",581,"change-direction",["brake"],["shoe",.15,.12,-.10]),
  e("come-back",594,"action",["turn"]),e("home-word",638,"reveal",["come-back"]),
  e("home-fold",662,"morph",["home-word"],["rubber",.27,.12,.14]),
  e("home-details",673,"morph",["home-fold"]),e("home-lock",709,"assembly",["home-details"],["snap",.19,.16,.02]),
  e("blink3",731,"blink",["home-lock"]),e("enter-home",768,"traverse",["home-lock"],["click.wav",.12,.12,-.12]),
  e("recap",750,"recap",["home-lock"]),e("return-four",785,"reverse",["recap","enter-home"],["reverse_whoosh.wav",.43,.09,-.08]),
  e("rest",811,"action",["return-four"],["thud",.18,.10,-.07]),
  e("loop",832,"lock",["rest"],["resolve",.20,.09,-.11]),
  ...footfalls.map(({f},i)=>e("step-"+i,f,"plant",["soles"], f===581||i%3===1?undefined:["shoe",.095,.085+i%3*.01,(i%5-2)*.06]))
]);
export const at=clock.frame;
