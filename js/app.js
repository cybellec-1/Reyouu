
const defaults = [
 ["Empathy","Emotional attunement","Interpersonal",62],["Assertiveness","Direct expression of needs","Communication",55],
 ["Nurturance","Care-oriented expression","Interpersonal",48],["Ambition","Goal-directed drive","Motivation",74],
 ["Risk-taking","Willingness to approach uncertainty","Behavior",42],["Sensitivity","Awareness of emotional nuance","Interpersonal",70],
 ["Independence","Preference for autonomy","Identity",78],["Cooperation","Collaborative orientation","Behavior",66],
 ["Leadership","Taking initiative in groups","Social",58],["Creativity","Novel and expressive thinking","Cognition",81],
 ["Competitiveness","Drive to compare performance","Motivation",35],["Confidence","Self-assured expression","Identity",72],
 ["Gentleness","Softness in interpersonal style","Communication",60],["Resilience","Recovery after difficulty","Coping",68]
];
const storeKey="reyou_state_v1";
function state(){try{return JSON.parse(localStorage.getItem(storeKey))||{traits:defaults.map(x=>({name:x[0],desc:x[1],category:x[2],value:x[3],custom:false})),notes:"",applied:false}}catch{return {traits:defaults.map(x=>({name:x[0],desc:x[1],category:x[2],value:x[3],custom:false})),notes:"",applied:false}}}
function save(s){localStorage.setItem(storeKey,JSON.stringify(s))}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function page(){return document.body.dataset.page||"overview"}
function nav(){document.querySelectorAll(".nav a").forEach(a=>{if(a.dataset.page===page())a.classList.add("active")})}
function traitCount(){return state().traits.length}
function mean(){let t=state().traits;return t.length?Math.round(t.reduce((a,x)=>a+x.value,0)/t.length):0}
function renderOverview(){
 const s=state();
 document.getElementById("traitCount").textContent=s.traits.length;
 document.getElementById("customCount").textContent=s.traits.filter(t=>t.custom).length;

 // The snapshot follows the most recently applied Neuralink Lab profile.
 // It does not show a stale default average before the user applies a profile.
 let activeId=localStorage.getItem("reyou_active_implant_id");
 let profiles={};
 try{profiles=JSON.parse(localStorage.getItem("reyou_implant_profiles_v1")||"{}")}catch(e){}
 let active=activeId&&profiles[activeId]?profiles[activeId]:null;
 const meanEl=document.getElementById("meanValue");
 const listEl=document.getElementById("overviewTraits");
 if(active && active.traits){
   const entries=Object.entries(active.traits);
   const avg=entries.length?Math.round(entries.reduce((sum,[,v])=>sum+(Number(v)||0),0)/entries.length):0;
   meanEl.textContent=avg+"%";
   listEl.innerHTML=entries.slice(0,5).map(([name,value])=>`<div class="trait"><div><strong>${esc(name)}</strong><small>Applied identity setting · ${esc(activeId)}</small></div><span class="pill">${Number(value)||0}%</span></div>`).join("");
 }else{
   meanEl.textContent="—";
   listEl.innerHTML='<p class="muted">No configuration has been applied yet. Apply a profile in Neuralink Lab to see its values here.</p>';
 }
}
function renderTraits(){
 const s=state(),q=(document.getElementById("traitSearch")?.value||"").toLowerCase(),cat=document.getElementById("traitCategory")?.value||"All";
 let list=s.traits.filter(t=>(t.name+" "+t.desc+" "+t.category).toLowerCase().includes(q)&&(cat==="All"||t.category===cat));
 document.getElementById("traitList").innerHTML=list.map(t=>`<div class="trait"><div><strong>${esc(t.name)}</strong><small>${esc(t.desc)} · ${esc(t.category)} ${t.custom?'<span class="tag">CUSTOM</span>':''}</small></div><input aria-label="Select ${esc(t.name)}" type="checkbox" data-name="${esc(t.name)}" ${t.enabled===false?"":"checked"}></div>`).join("")||'<p>No traits match your search.</p>';
 document.getElementById("traitList").querySelectorAll("input").forEach(el=>el.addEventListener("change",()=>{let st=state(),t=st.traits.find(x=>x.name===el.dataset.name);if(t)t.enabled=el.checked;save(st)}));
}
function renderConfigure(){
 let s=state();document.getElementById("configControls").innerHTML=s.traits.map((t,i)=>`<div class="control"><label><span>${esc(t.name)} <span class="muted">· ${esc(t.category)}</span></span><output id="v${i}">${t.value}%</output></label><input type="range" min="0" max="100" value="${t.value}" data-i="${i}"></div>`).join("");
 document.querySelectorAll("#configControls input").forEach(el=>el.addEventListener("input",()=>{let st=state(),i=+el.dataset.i;st.traits[i].value=+el.value;document.getElementById("v"+i).textContent=el.value+"%";save(st);document.getElementById("configMean").textContent=mean()+"%"}));
 document.getElementById("configMean").textContent=mean()+"%";
}
function conditioning(){
 const s=state(),enabled=s.traits.filter(t=>t.enabled!==false);
 const coded={Empathy:["often coded as feminine in some cultural settings","care and emotional labour"],Assertiveness:["often coded as masculine in some cultural settings","authority and directness"],Nurturance:["often coded as feminine in some cultural settings","caregiving expectations"],Ambition:["often coded as masculine in some cultural settings","career drive and leadership"],"Risk-taking":["often coded as masculine in some cultural settings","bravery and risk"],Sensitivity:["often coded as feminine in some cultural settings","emotional openness"],Independence:["often coded as masculine in some cultural settings","autonomy"],Cooperation:["often coded as feminine in some cultural settings","communal behavior"],Leadership:["often coded as masculine in some cultural settings","authority"],Gentleness:["often coded as feminine in some cultural settings","softness"],Confidence:["often coded as masculine in some cultural settings","self-assurance"],Creativity:["not consistently gender-coded","individual expression"]};
 document.getElementById("analysisRows").innerHTML=enabled.map(t=>{let c=coded[t.name]||["context-dependent / not assigned a fixed gender code","social interpretation varies"];let intensity=t.value>=70?"strongly expressed":t.value>=40?"moderately expressed":"less expressed";return `<tr><td><b>${esc(t.name)}</b><div class="muted">${intensity}</div></td><td>${c[0]}</td><td>${c[1]}</td><td><span class="pill">${t.value}%</span></td></tr>`}).join("");
 document.getElementById("analysisSummary").textContent=`${enabled.length} traits are included in this configuration. The profile mean is ${mean()}%. These interpretations describe historically situated social coding, not biological differences or universal rules.`;
}
function addTrait(){
 const name=document.getElementById("newTrait").value.trim(),desc=document.getElementById("newDesc").value.trim(),cat=document.getElementById("newCategory").value;
 if(!name)return alert("Enter a trait name.");let s=state();if(s.traits.some(t=>t.name.toLowerCase()===name.toLowerCase()))return alert("That trait already exists.");
 s.traits.push({name,desc:desc||"User-defined expression trait",category:cat,value:50,custom:true});save(s);document.getElementById("newTrait").value="";document.getElementById("newDesc").value="";renderConfigure();alert("Custom trait added.");
}
function reportText(){let s=state();return ["RE:YOU — IDENTITY CONFIGURATION REPORT","Fictional speculative research prototype","Generated: "+new Date().toLocaleString(),"","Research question: If people could choose who they want to be, what would gender mean?","","TRAITS",...s.traits.map(t=>`${t.name} | ${t.category} | ${t.value}% | ${t.custom?"Custom":"Library"}`),"","INTERPRETATION","Trait values are user-selected expressive settings. Social coding is contextual and does not indicate biological sex, brain structure, or actual neural activity.","","THEORETICAL FRAMEWORK","Judith Butler: gender performativity — gender is constituted through repeated acts and expressions.","West & Zimmerman: doing gender — gender is accomplished and made accountable in everyday interaction.","","LIMITATION","This prototype is fictional and educational, not a medical, diagnostic, or neurotechnology tool."].join("\n")}
function download(name,content,type){let a=document.createElement("a"),u=URL.createObjectURL(new Blob([content],{type}));a.href=u;a.download=name;a.click();URL.revokeObjectURL(u)}
function initCommon(){nav();document.querySelectorAll("[data-action=reset]").forEach(b=>b.onclick=()=>{if(confirm("Reset all trait values to the default profile?")){localStorage.removeItem(storeKey);location.reload()}})}
document.addEventListener("DOMContentLoaded",()=>{
 initCommon();let p=page();
 if(p==="overview")renderOverview();
 if(p==="configure"){renderConfigure();document.getElementById("addTrait").onclick=addTrait}
 if(p==="library"){renderTraits();document.getElementById("traitSearch").oninput=renderTraits;document.getElementById("traitCategory").onchange=renderTraits}
 if(p==="conditioning")conditioning();
 // Reports and Neuralink Lab have dedicated page-specific controllers.
 // Keep shared initialization limited to navigation and the original studio pages.
});
