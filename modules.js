import * as lumbar from './protocol.js';
import * as hip from './hip.js';
import * as shoulder from './shoulder.js';
import {guides as lumbarGuides} from './guide.js';
import {hipGuides,shoulderGuides} from './regional-guides.js';
const config=(engine,region,name,description,guides,create,refs)=>({...engine,region,name,description,guides,create,refs});
export const modules={
 lumbar:config(lumbar,'lumbar','Columna lumbar','Cinco patrones direccionales de flexión, extensión y rotación.',lumbarGuides,()=>lumbar.newCase(),'Cap. 3 pp.55–127; cap. 6 pp.282–345'),
 hip:config(hip,'hip','Cadera','Exploración por lado; movilidad fisiológica e indicios accesorios.',hipGuides,()=>hip.newHipCase(),'Cap. 4 pp.129–207; cap. 6'),
 shoulder:config(shoulder,'shoulder','Hombro / cintura escapular','Exploración por lado, con hipótesis escapulares y glenohumerales.',shoulderGuides,()=>shoulder.newShoulderCase(),'Cap. 5 pp.209–279; cap. 6 pp.346–384')
};
export const moduleFor=c=>modules[c?.region]||modules.lumbar;
export const evaluateCase=c=>moduleFor(c).evaluate(c);
export const getCaseSafety=c=>moduleFor(c).safety(c);
export const sideLabel=c=>c?.side==='D'?'Derecha':c?.side==='I'?'Izquierda':'Sin lado';
export const caseRegion=c=>moduleFor(c).name+(moduleFor(c).region!=='lumbar'?' · '+sideLabel(c):'');
