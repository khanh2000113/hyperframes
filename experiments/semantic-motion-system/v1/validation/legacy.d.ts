declare module "#legacy05" {
  type Shape=[number,number][][];
  export const original:{mappedAt(frame:number):Shape[][];reverseAt(frame:number):Shape};
}
declare module "#legacy051" { export {original} from "#legacy05"; }
