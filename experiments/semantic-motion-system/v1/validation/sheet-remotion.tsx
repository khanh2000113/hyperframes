import {AbsoluteFill,Composition,registerRoot,useCurrentFrame} from "remotion";
import {renderSheet,sheetSize} from "./sheet";
function Sheet(){return <AbsoluteFill dangerouslySetInnerHTML={{__html:renderSheet(useCurrentFrame())}}/>;}
function Root(){return <Composition id="SemanticMotionSheet" component={Sheet} fps={30} durationInFrames={6}
  width={sheetSize.width} height={sheetSize.height}/>;}
registerRoot(Root);

