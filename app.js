const $=id=>document.getElementById(id);
const configured=window.SUPABASE_URL?.includes(".supabase.co")&&!window.SUPABASE_URL.includes("DEIN-PROJEKT")&&window.SUPABASE_ANON_KEY&&!window.SUPABASE_ANON_KEY.includes("DEIN-ANON");
let sb=null,user=null,items=[],editing=null,photoFile=null;
if(configured&&window.supabase) sb=window.supabase.createClient(window.SUPABASE_URL,window.SUPABASE_ANON_KEY);
function msg(t){$("status").textContent=t}
function authmsg(t){$("authmsg").textContent=t}
async function boot(){if(!sb){authmsg("Cloud noch nicht eingerichtet. Bitte zuerst die Supabase-Konfiguration eintragen.");return}const {data:{session}}=await sb.auth.getSession();if(session){user=session.user;await showApp()}else{$("auth").classList.remove("hidden")}}
$("login").onclick=async()=>{if(!sb)return authmsg("Cloud-Konfiguration fehlt.");const {error}=await sb.auth.signInWithPassword({email:$("email").value,password:$("password").value});authmsg(error?.message||"Angemeldet.");if(!error){user=(await sb.auth.getUser()).data.user;await showApp()}};
$("signup").onclick=async()=>{if(!sb)return authmsg("Cloud-Konfiguration fehlt.");const {error}=await sb.auth.signUp({email:$("email").value,password:$("password").value});authmsg(error?.message||"Konto erstellt. Falls aktiviert, bestätige deine E-Mail.")};
$("logout").onclick=async()=>{await sb.auth.signOut();location.reload()};
async function showApp(){$("auth").classList.add("hidden");$("app").classList.remove("hidden");await loadItems()}
async function loadItems(){msg("Lade deine Filamente aus der Cloud …");const {data,error}=await sb.from("filaments").select("*").order("id");if(error){msg("Fehler beim Laden: "+error.message);return}items=data||[];if(!items.length){const seed=window.INITIAL_FILAMENTS.map(x=>({...x,user_id:user.id}));const {data:added,error:e}=await sb.from("filaments").insert(seed).select();if(e){msg("Daten konnten nicht initialisiert werden: "+e.message);return}items=added||[]}render();msg("Cloud synchronisiert · "+user.email)}
function render(){const q=$("q").value.toLowerCase(),f=$("ft").value,s=$("fs").value,sort=$("sort").value;let a=items.filter(x=>(!f||x.type===f)&&(!s||x.state===s)&&(!q||[x.type,x.color,x.grams,x.capacity,x.state,x.note].join(" ").toLowerCase().includes(q)));a.sort((x,y)=>sort==="desc"?y.grams-x.grams:sort==="asc"?x.grams-y.grams:sort==="color"?x.color.localeCompare(y.color,"de"):x.type.localeCompare(y.type,"de")||x.color.localeCompare(y.color,"de"));$("grid").innerHTML=a.map(x=>{let pct=Math.max(0,Math.min(100,(x.grams||0)/(x.capacity||1000)*100));return `<article class="item"><div class="itemhead"><div class="photo">${x.photo_url?`<img src="${x.photo_url}">`:"📦"}</div><div><div class="name">${esc(x.color)}</div><div class="muted">${esc(x.type)}</div><span class="tag">${esc(x.state||"Offen")}</span></div></div><div class="line" style="margin:14px 0 6px"><b>${x.grams??"–"} g</b><small>${Math.round(pct)} %</small></div><div class="bar"><div class="fill ${pct<=20?"low":pct<=50?"mid":""}" style="width:${pct}%"></div></div><div class="actions"><button data-edit="${x.id}">Bearbeiten</button><button class="alt" data-del="${x.id}">Löschen</button></div></article>`}).join("")||"<p>Keine passenden Rollen.</p>";$("shown").textContent=`${a.length} von ${items.length}`;$("count").textContent=items.length;$("total").textContent=items.reduce((n,x)=>n+(+x.grams||0),0)+" g";$("sealed").textContent=items.filter(x=>x.state==="Geschlossen").length;$("types").textContent=new Set(items.map(x=>x.type)).size;const old=$("ft").value,types=[...new Set(items.map(x=>x.type))].sort();$("ft").innerHTML='<option value="">Alle Materialien</option>'+types.map(t=>`<option>${esc(t)}</option>`).join("");$("ft").value=old}
function esc(s){return String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function open(id){editing=id;photoFile=null;let x=items.find(v=>v.id===id)||{type:"",color:"",grams:1000,capacity:1000,state:"Offen",note:""};$("mt").textContent=id?"Filament bearbeiten":"Filament hinzufügen";for(let k of ["type","color","grams","capacity","state","note"])$(k).value=x[k]??"";$("photo").value="";$("modal").style.display="flex"}
$("add").onclick=()=>open(null);$("cancel").onclick=()=>$("modal").style.display="none";$("photo").onchange=e=>photoFile=e.target.files[0]||null;
$("save").onclick=async()=>{let x={user_id:user.id,type:$("type").value.trim(),color:$("color").value.trim()||"–",grams:+$("grams").value,capacity:+$("capacity").value||1000,state:$("state").value,note:$("note").value.trim()};if(!x.type)return alert("Bitte Material eintragen.");if(photoFile){const path=user.id+"/"+crypto.randomUUID()+".jpg";const {error}=await sb.storage.from("filament-photos").upload(path,photoFile,{upsert:true});if(error)return alert(error.message);x.photo_path=path;const {data}=await sb.storage.from("filament-photos").createSignedUrl(path,3600);x.photo_url=data?.signedUrl||null}let result=editing?await sb.from("filaments").update(x).eq("id",editing).select().single():await sb.from("filaments").insert(x).select().single();if(result.error)return alert(result.error.message);$("modal").style.display="none";await loadItems()};
$("grid").onclick=async e=>{let edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-del]");if(edit)open(Number(edit.dataset.edit));if(del&&confirm("Filament löschen?")){let {error}=await sb.from("filaments").delete().eq("id",Number(del.dataset.del));if(error)alert(error.message);else await loadItems()}};
$("sync").onclick=loadItems;["q","ft","fs","sort"].forEach(id=>$(id).addEventListener("input",render));

// Model-/G-Code-Verbrauchsprüfung
function parseGcodeGrams(text){
 const patterns=[
  /;\s*total filament weight\s*=\s*([0-9]+(?:[.,][0-9]+)?)/i,
  /;\s*total filament used\s*\[g\]\s*=\s*([0-9]+(?:[.,][0-9]+)?)/i,
  /;\s*filament used\s*\[g\]\s*=\s*([0-9]+(?:[.,][0-9]+)?)/i,
  /;\s*filament_used_g\s*=\s*([0-9]+(?:[.,][0-9]+)?)/i,
  /;\s*total filament weight\s*:\s*([0-9]+(?:[.,][0-9]+)?)/i
 ];
 for(const p of patterns){const m=text.match(p);if(m)return Number(m[1].replace(",","."))}
 return null;
}
$("modelFile").onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 const ext=file.name.split(".").pop().toLowerCase();
 $("modelResult").textContent="Datei wird geprüft …";
 if(["gcode","gco","gc"].includes(ext)){
  const text=await file.text();const grams=parseGcodeGrams(text);
  const type=text.match(/;\s*filament_type\s*=\s*["']?([^\\r\\n"']+)/i);
  if(type&&!$("modelType").value)$("modelType").value=type[1].trim().split(/[;,]/)[0];
  if(grams!==null){$("modelGrams").value=grams.toFixed(1);$("modelResult").textContent=`G-Code erkannt: ${grams.toFixed(1)} g geschätzter Verbrauch. Bitte Material/Farbe prüfen und Verfügbarkeit berechnen.`}
  else $("modelResult").textContent="Datei geladen, aber kein eindeutiger Gewichts-Eintrag gefunden. Bitte den Verbrauch aus der Bambu-Studio-Vorschau eintragen.";
 }else{
  $("modelResult").textContent="Modell-Datei ausgewählt. STL/3MF enthält nicht zuverlässig den fertigen Filamentverbrauch. Bitte slice das Modell in Bambu Studio und trage den dort angezeigten Verbrauch in Gramm ein – oder lade den exportierten G-Code hoch.";
 }
};
$("checkModel").onclick=()=>{
 const grams=Number($("modelGrams").value),type=$("modelType").value.trim().toLowerCase(),color=$("modelColor").value.trim().toLowerCase();
 if(!Number.isFinite(grams)||grams<=0){$("modelResult").textContent="Bitte zuerst den Verbrauch in Gramm aus der Slicer-Vorschau eintragen oder einen auslesbaren G-Code hochladen.";return}
 if(!type){$("modelResult").textContent="Bitte das benötigte Filamentmaterial eintragen (z. B. PLA oder PETG).";return}
 const matching=items.filter(x=>String(x.type||"").toLowerCase()===type&&(!color||String(x.color||"").toLowerCase().includes(color)));
 const total=matching.reduce((n,x)=>n+(Number(x.grams)||0),0);
 if(!matching.length){$("modelResult").textContent=`Kein passendes ${$("modelType").value} ${color?"in "+$("modelColor").value:""} im Lager gefunden.`;return}
 const enough=total>=grams;
 const remaining=total-grams;
 const details=matching.map(x=>`${x.color}: ${Number(x.grams)||0} g`).join(" · ");
 $("modelResult").innerHTML=`<div style="padding:12px;border-radius:12px;background:${enough?"#eaf8f0":"#fff0f0"};color:${enough?"#146c43":"#a32929"}"><b>${enough?"✓ Dein Filament reicht aus.":"⚠ Dein Filament reicht insgesamt nicht aus."}</b><br>Benötigt: ${grams.toFixed(1)} g · Vorhanden: ${total.toFixed(1)} g<br>${enough?"Übrig nach dem Druck: "+remaining.toFixed(1)+" g":"Es fehlen: "+Math.abs(remaining).toFixed(1)+" g"}<br><small>${details}</small></div>`;
};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js"));
boot();
