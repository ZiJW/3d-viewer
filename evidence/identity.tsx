import {createRoot} from "react-dom/client"
import {CadViewer} from "../../src/CadViewer"
import {Vector3} from "three"
const json=[
 {type:"source_component",source_component_id:"old",name:"R9"},
 {type:"source_component",source_component_id:"other",name:"J8"},
 {type:"pcb_component",pcb_component_id:"pcb1",source_component_id:"old"},
 {type:"cad_component",cad_component_id:"cad1",source_component_id:"old",pcb_component_id:"pcb1"},
 {type:"cad_component",cad_component_id:"cad2",source_component_id:"old",pcb_component_id:"pcb1"},
 {type:"cad_component",cad_component_id:"unrelated",source_component_id:"other",pcb_component_id:"pcb72"},
]
const mode=new URLSearchParams(location.search).get("source")
let viewport
window.target = ()=>{
 if(!viewport || !viewport.getComponentObjects("pcb1").length) return
 const point=new Vector3(5,7,3).project(viewport.camera)
 const rect=viewport.canvas.getBoundingClientRect()
 return {x:rect.left+(point.x+1)*rect.width/2,y:rect.top+(1-point.y)*rect.height/2}
}
window.visibleIds=()=>{
 const ids=[]
 window.__TSCIRCUIT_THREE_OBJECT?.traverseVisible(node=>{if(node.userData.cad_component_id)ids.push(node.userData.cad_component_id)})
 return ids.sort().join(",")
}
const bytes=mode==="bytes"?await fetch("renderer-test.glb").then(r=>r.arrayBuffer()):undefined
createRoot(document.getElementById("root")).render(
 <div style={{width:"100vw",height:"100vh",background:"#c5d5e0"}}>
   <CadViewer circuitJson={mode==="glb"?undefined:json}
    glbUrl={bytes?undefined:"renderer-test.glb"} glbData={bytes}
    onViewportReady={value=>{viewport=value}}
    onViewSchematicComponent={value=>{window.picked=value}}
    autoRotateDisabled />
 </div>)
