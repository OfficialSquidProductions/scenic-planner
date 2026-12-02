const checks=[];
function check(value,label){if(!value)throw Error(label);checks.push(label);}
const capture=canvas.setPointerCapture;
canvas.setPointerCapture=()=>{};
function point(type,p,attrs={}) {
 const r=canvas.getBoundingClientRect();
 canvas.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,button:0,pointerId:17,pointerType:'mouse',clientX:r.left+view.x+p.x*view.z,clientY:r.top+view.y+p.y*view.z,...attrs}));
}
function move(from,to){point('pointerdown',from);point('pointermove',to);point('pointerup',to);}
const actors=()=>scene().objects.filter(o=>o.type==='actor');
const find=id=>scene().objects.find(o=>o.id===id);
try {
 doc={version:1,projectId:'movement-qa',name:'Synthetic blocking test',theme:'dark',active:'stage',scenes:[{id:'stage',title:'Stage',ambient:100,objects:[]}]};
 workspace={version:2,activeProject:doc.projectId,projects:[doc]};history=[];future=[];simulation=false;showShots(false);applyTheme();refresh();resize();view={x:30,y:30,z:1};snap=false;
 addObject('actor',{x:190,y:135});const lead=selected;Object.assign(object(),{name:'Monster',color:'#d2c600',pathDuration:12,marks:[{x:190,y:135,rotation:24,notes:'Start at door'},{x:280,y:175,rotation:-34,notes:'Pause'},{x:340,y:140,rotation:0,notes:''},{x:400,y:220,rotation:9,notes:'End'}]});
 addObject('actor',{x:215,y:275});const partner=selected;Object.assign(object(),{name:'Second actor',marks:[{x:215,y:275,rotation:0,notes:''},{x:300,y:260,rotation:0,notes:''}]});refresh();
 const before=structuredClone(find(lead)),partnerBefore=JSON.stringify(find(partner)),n=history.length;
 const from={x:282,y:176},to={x:314,y:198};
 point('pointermove',from);check(canvas.style.cursor==='grab','Hover on another actor’s visible letter shows a grab cursor');
 point('pointerdown',from);point('pointermove',to);
 check(selected===lead&&find(lead).marks[1].x===312&&find(lead).marks[1].y===197,'Pointer moves the marker live and retains its grab offset');
 check(history.length===n,'Preview does not create undo entries');
 point('pointerup',to);
 check(history.length===n+1&&find(lead).x===before.x&&find(lead).y===before.y&&find(lead).rotation===before.rotation,'One Undo step; actor pose stays in place');
 check(find(lead).marks.every((m,i)=>i===1?m.rotation===-34&&m.notes==='Pause':JSON.stringify(m)===JSON.stringify(before.marks[i]))&&JSON.stringify(find(partner))===partnerBefore,'Other waypoints, order, facing, notes and the second actor are unchanged');
 check(document.querySelector('[data-go-mark="1"] span').textContent===formatLength(312)+', '+formatLength(197),'Inspector coordinates refresh');
 undo();check(JSON.stringify(find(lead))===JSON.stringify(before),'Undo restores the prior route');
 redo();check(find(lead).marks[1].x===312,'Redo restores the edited route');
 const count=history.length;point('pointerdown',{x:312,y:197});point('pointerup',{x:312,y:197});check(history.length===count,'Click without moving does not add Undo');
 point('pointerdown',{x:312,y:197});point('pointermove',{x:330,y:200});point('pointercancel',{x:330,y:200});
 check(find(lead).marks[1].x===312&&history.length===count,'Cancel restores the point without creating Undo');
 snap=true;view={x:20,y:20,z:.65};move({x:400,y:220},{x:429,y:234});check(find(lead).marks[3].x===429&&find(lead).marks[3].y===234,'Zoomed-in/out world coordinates follow grid snapping');
 move({x:190,y:135},{x:210,y:144});check(find(lead).x===190&&find(lead).marks[0].x===210,'Marker is draggable even when it overlaps the actor');
 choose(lead);const original=JSON.stringify(find(lead).marks),btn=$('talent-visibility');check(btn?.getAttribute('aria-pressed')==='true','Talent header contains a visible-state eye button');
 btn.click();check(ScenicModel.talentHidden(find(lead))&&$('talent-visibility').getAttribute('aria-pressed')==='false','Eye hides only the selected actor');
 check(!hit({x:190,y:135})&&!ScenicModel.pickMovementMark(scene().objects,{x:312,y:197},view.z)&&ScenicModel.visibleRoute(find(partner)),'Neither hidden actor nor route is picked; second route remains visible');
 check(ScenicModel.motionDuration(scene().objects)===5000&&document.querySelector('[data-object="'+lead+'"] small').textContent==='HIDDEN','Scene playback skips hidden talent; Layers shows the hidden actor');
 const dragStart={x:140,y:90},dragEnd={x:235,y:180};point('pointerdown',dragStart);point('pointermove',dragEnd);point('pointerup',dragEnd);check(!selectedIds.has(lead),'Canvas box selection excludes hidden actors');
 const parsed=ScenicProjectFile.parse(ScenicProjectFile.serialize(doc));
 check(parsed.scenes[0].objects.find(o=>o.id===lead).talentHidden===true&&JSON.stringify(parsed.scenes[0].objects.find(o=>o.id===lead).marks)===original,'Save and reopen preserve visibility, letters and notes');
 document.querySelector('[data-object="'+lead+'"]').click();check(selected===lead,'Hidden talent stays selectable from Layers');
 $('talent-visibility').click();check(!ScenicModel.talentHidden(find(lead))&&JSON.stringify(find(lead).marks)===original,'Second click unhides the same actor and route');
 undo();check(ScenicModel.talentHidden(find(lead)),'Visibility is undoable');redo();check(!ScenicModel.talentHidden(find(lead)),'Visibility is redoable');
 choose(lead);find(lead).showRoute=false;check(!ScenicModel.pickMovementMark(scene().objects,{x:312,y:197},view.z)&&!!hit({x:190,y:135}),'Existing path-only visibility does not hide the actor');
 find(lead).showRoute=true;view={x:45,y:85,z:1.1};refresh();draw();await scenicFlush();

 return {passed:true,checks};
}finally {canvas.setPointerCapture=capture;}
