import {createServer} from "vite"
import {chromium} from "playwright"
import {readFileSync} from "node:fs"
import assert from "node:assert/strict"
const run=process.env.SNAPSHOT
assert.ok(["before","after"].includes(run))
const expected=run==="before"?"R9":"U1"
const fixture=readFileSync("../evidence/identity.tsx","utf8")
const glb=readFileSync("tests/assets/prerendered-components.glb")
const server=await createServer({configFile:"playwright/vite.config.ts",server:{port:5197,host:"127.0.0.1"},plugins:[{name:"test-fixture",enforce:"pre",load(id){if(id.endsWith("/app/renderer-loading.tsx"))return fixture}}]})
await server.listen()
const browser=await chromium.launch({headless:true,args:["--use-angle=swiftshader","--enable-unsafe-swiftshader"]})
try{
for(const mode of ["url","bytes","glb"]){
 const page=await browser.newPage({viewport:{width:1000,height:720}})
 const errors=[]
 page.on("pageerror",e=>{console.error(e.message);errors.push(e.message)})
 await page.route("**/renderer-test.glb",route=>route.fulfill({body:glb,contentType:"model/gltf-binary"}))
 await page.goto("http://127.0.0.1:5197/renderer-comparison/renderer-loading.html?source="+mode,{timeout:55000})
 page.setDefaultTimeout(10000)
 await page.waitForFunction(()=>window.target?.())
 await page.waitForTimeout(500)
 const target=await page.evaluate(()=>window.target())
 const item=name=>page.getByRole("menuitem",{name,exact:true})
 const open=async()=>{await page.mouse.click(target.x,target.y,{button:"right"});await item("Show on schematic").waitFor()}
 const name=mode==="glb"?"U1":expected
 await page.mouse.move(target.x,target.y)
 await page.waitForTimeout(350)
 await page.getByText("U1",{exact:true}).waitFor()
 await page.screenshot({path:"../captures/"+run+"-"+mode+"-hover.png"})
 await open()
 const hide=await page.getByRole("menuitem",{name:/^Hide "/}).innerText()
 await page.screenshot({path:"../captures/"+run+"-"+mode+"-menu.png"})
 console.log(mode,"target",target,"hide",hide)
 assert.equal(hide,'Hide "'+name+'"')
 await item("Show on schematic").click()
 const picked=await page.evaluate(()=>window.picked)
 assert.deepEqual(picked,{source_component_id:name==="U1"?"source1":"old",pcb_component_id:"pcb1",refdes:name})
 await open()
 await item('Isolate "'+name+'"').click()
 await page.waitForFunction(()=>window.visibleIds()==="cad1")
 await page.mouse.click(50,50,{button:"right"})
 await item("Unhide Components").hover()
 const sub=page.getByRole("menu",{name:"Unhide Components",exact:true})
 await sub.waitFor()
 const hidden=await sub.getByRole("menuitem").allInnerTexts()
 console.log(JSON.stringify({mode,hide,picked,hidden,errors}))
 await page.screenshot({path:"../captures/"+run+"-"+mode+"-isolate.png"})
 assert.deepEqual(hidden,name==="U1"?["Unhide All","U1"]:["Unhide All","R9","J8"])
 await sub.getByRole("menuitem",{name,exact:true}).click()
 await page.waitForFunction(()=>window.visibleIds()==="cad1,cad2")
 console.log(mode,"restored",await page.evaluate(()=>window.visibleIds()))
 assert.deepEqual(errors,[])
 await page.close()
}
}finally{await browser.close();await server.close()}
