
(()=>{
 const KEY='reyou_implant_profiles_v1';
 const $=id=>document.getElementById(id);
 const getProfiles=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'{}')}catch(e){return {}}};
 function populate(){
   const all=getProfiles(),select=$('profileSelect'),old=select.value,ids=Object.keys(all).sort();
   select.innerHTML='';
   if(!ids.length){
     select.add(new Option('No saved profiles yet',''));
     $('profileHint').textContent='No ID has been saved yet. Open Neuralink Lab, adjust the sliders, click Apply Configuration and confirm an ID.';
     return;
   }
   select.add(new Option('Choose an implant ID…',''));
   ids.forEach(id=>select.add(new Option(id,id)));
   const active=localStorage.getItem('reyou_active_implant_id');
   select.value=ids.includes(old)?old:(ids.includes(active)?active:'');
   $('profileHint').textContent=ids.length+' profile(s) saved in this browser.';
 }
 function escapeHtml(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
 function createReport(profile){
   const labels=['Confidence','Emotional Sensitivity','Sociability','Dominance','Nurturing','Risk-Taking'];
   const rows=labels.map(label=>{
     const value=Math.max(0,Math.min(100,Number(profile.traits?.[label]??0)));
     return `<tr><td>${escapeHtml(label)}</td><td>${value}%</td></tr>`;
   }).join('');
   const values=labels.map(label=>Number(profile.traits?.[label]??0));
   const average=Math.round(values.reduce((a,b)=>a+b,0)/values.length);
   const date=new Date(profile.updatedAt||Date.now()).toLocaleDateString(undefined,{day:'numeric',month:'long',year:'numeric'});
   const win=window.open('','_blank');
   if(!win){alert('Please allow pop-ups for this site to create the PDF report.');return;}
   win.document.open();
   win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>RE:YOU Profile Report</title>
   <style>
   @page{size:A4;margin:20mm}*{box-sizing:border-box}body{font-family:Arial,Helvetica,sans-serif;color:#26313b;margin:0;font-size:12px;line-height:1.55}
   header{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #8b69a1;padding-bottom:13px;margin-bottom:25px}
   .brand{font-size:20px;font-weight:700;letter-spacing:2px}.sub{font-size:9px;color:#687481;letter-spacing:1px;margin-top:3px}
   .lab{text-align:right;font-size:12px;font-weight:700;letter-spacing:1px}.lab small{display:block;font-weight:400;color:#687481;font-size:9px;margin-top:4px}
   h1{font-size:23px;margin:0 0 5px;color:#202b36}p{margin:5px 0 16px;color:#5d6872}
   .meta{display:grid;grid-template-columns:1fr 1fr;border:1px solid #d8dde2;margin:23px 0}
   .meta div{padding:11px 13px;border-bottom:1px solid #d8dde2}.meta div:nth-child(odd){border-right:1px solid #d8dde2}
   .meta span{display:block;font-size:9px;letter-spacing:.7px;color:#77828d;margin-bottom:4px}.meta strong{font-size:12px}
   h2{font-size:14px;margin:25px 0 9px;border-bottom:1px solid #d8dde2;padding-bottom:7px}
   table{width:100%;border-collapse:collapse}th{text-align:left;background:#f4f1f6;color:#4b4053;font-size:10px;padding:9px}td{padding:10px;border-bottom:1px solid #e1e4e8}
   .summary{padding:13px;background:#f8f7f9;border-left:3px solid #9b7aad;color:#4b5660}
   .signatures{display:grid;grid-template-columns:1fr 1fr;gap:55px;margin-top:55px}.sign{border-top:1px solid #929aa2;padding-top:8px}.sign b{display:block;font-size:12px}.sign small{display:block;color:#6d7780;margin-top:3px;font-size:10px}
   .note{font-size:8px;color:#b18a42;text-align:center;margin-top:35px}
   .print{margin:20px 0;padding:9px 15px;background:#362544;color:white;border:0;border-radius:5px;cursor:pointer}
   @media print{.print{display:none}}
   </style></head><body>
   <header><div><div class="brand">RE:YOU</div><div class="sub">NEURAL IDENTITY INTERFACE</div></div><div class="lab">NEURALINK LAB<small>RE:YOU PROJECT · PROFILE REPORT</small></div></header>
   <h1>Identity configuration</h1><p>A summary of the settings selected for this profile.</p>
   <div class="meta"><div><span>IMPLANT ID</span><strong>${escapeHtml(profile.implantId)}</strong></div><div><span>DATE</span><strong>${escapeHtml(date)}</strong></div></div>
   <h2>Selected traits</h2><table><thead><tr><th>Trait</th><th>Selected value</th></tr></thead><tbody>${rows}</tbody></table>
   <h2>Short summary</h2><div class="summary">This profile has an average setting of ${average}%. The percentages show the choices saved by the user for this RE:YOU project.</div>
   <div class="signatures"><div class="sign"><b>Cibelle Al Ghaith</b><small>RE:YOU project</small></div><div class="sign"><b>Neuralink Lab</b><small>Project interface</small></div></div>
   <div class="note">Made by Cibelle · Neuralink is fictional :)</div>
   <button class="print" onclick="window.print()">Print / Save as PDF</button>
   <script>window.onload=()=>setTimeout(()=>window.print(),250);<\/script>
   </body></html>`);
   win.document.close();
 }
 $('refreshProfiles').addEventListener('click',populate);
 $('generatePdf').addEventListener('click',()=>{
   const id=$('profileSelect').value,profile=getProfiles()[id];
   if(!id||!profile){alert('No saved profile selected. Go to Neuralink Lab, enter your implant ID and confirm Apply Configuration first.');return;}
   createReport(profile);
 });
 populate();
})();
