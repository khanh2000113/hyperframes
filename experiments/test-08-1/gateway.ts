import * as s from "../semantic-motion-system/v1";
import type {Camera} from "../continuous-motion-composer/v1/composer";
import {portalState} from "../series3-pilot-08/objects";
import {phase} from "../character-system/v1";
import {at} from "../series3-pilot-08/events";
const outGlyphs=s.typeset("OUT",63,209,404,127);

export const aperture=s.mapContours(portalState(465).parts[0].contours,([x,y])=>
  [693+(x-693)*1.23,532+(y-532)*1.04+9]);
const gutter:s.Contours[]=[
  [[[726,679],[766,673],[910,673],[975,678],[968,682],[732,684]]],
  [[[820,693],[1060,693],[1068,697],[830,700]]]
];
const destinations=[aperture,...gutter];
export function gateway(f:number,camera:Camera){
  if(f<398||f>775)return {opacity:0,ring:[] as s.Contours,street:[] as s.Contours[]};
  const growth=phase(f,at("portal-growth"),at("portal-open"));
  const travel=phase(f,432,at("street"));
  const release=1-phase(f,731,775);
  // Convert the destination to the initial reading space before pairing the contours.
  const parts=outGlyphs.map((g,i)=>{
    const u=i?travel:growth;
    if(u===1)return destinations[i];
    const shiftX=camera.center[0]-270/camera.scale;
    const shiftY=camera.center[1]-480/camera.scale;
    const source=s.mapContours(g.contours,([x,y])=>[shiftX+x/camera.scale,shiftY+y/camera.scale]);
    if(u===0)return source;
    return s.morph(source,destinations[i],i?[806+57*i,682]:[693,535])(u);
  });
  return {opacity:phase(f,398,416)*release,ring:parts[0],street:parts.slice(1)};
}

