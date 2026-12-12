const $=s=>document.querySelector(s);
const catGrid=$("#catGrid"), galleryCount=$("#galleryCount"), toast=$("#toast");
let cats=[], shown=0, soundEnabled=true, eggOpened=false;
const PAGE=24;
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.classList.remove("show"),2200)}
function fallbackCats(start,count){return Array.from({length:count},(_,i)=>({id:"fallback-"+(start+i),url:"https://cataas.com/cat?width=520&height=520&"+(start+i),name:["Mochi","Mittens","Coco","Pudding","Luna","Muffin","Noodle","Pebble"][(start+i)%8]}))}
async function fetchCats(count=PAGE){try{const r=await fetch("https://api.thecatapi.com/v1/images/search?limit="+count+"&has_breeds=0");if(!r.ok)throw Error("Cat API unavailable");const data=await r.json();if(!Array.isArray(data)||!data.length)throw Error("No cats returned");return data.map((c,i)=>({...c,name:["Mochi","Mittens","Coco","Pudding","Luna","Muffin","Noodle","Pebble"][(shown+i)%8]}))}catch(e){return fallbackCats(shown,count)}}
function renderCats(list){list.forEach((cat,i)=>{const card=document.createElement("article");card.className="cat-card";const img=document.createElement("img");img.loading="lazy";img.alt="Cute cat "+cat.name;img.src=cat.url;img.onerror=()=>{img.onerror=null;img.src="https://cataas.com/cat?width=520&height=520&fallback="+Math.random()};const caption=document.createElement("div");caption.className="cat-caption";const name=document.createElement("span");name.textContent=cat.name+" "+(shown+i+1);const heart=document.createElement("span");heart.textContent="♡";heart.setAttribute("aria-label","A lovely cat");caption.append(name,heart);card.append(img,caption);catGrid.append(card)});shown+=list.length;galleryCount.textContent=shown+" fluffy friends loaded";$("#loadMore").hidden=shown>=120}
async function loadCats(reset=false){if(reset){cats=[];shown=0;catGrid.innerHTML="";$("#loadMore").hidden=false}$("#loadMore").disabled=true;$("#loadMore").textContent="Finding cats…";const next=await fetchCats(PAGE);cats.push(...next);renderCats(next);$("#loadMore").disabled=false;$("#loadMore").textContent="Show more cats ↓"}
$("#loadMore").addEventListener("click",()=>loadCats());$("#refreshCats").addEventListener("click",()=>loadCats(true));
$("#catSearch").addEventListener("input",e=>{const q=e.target.value.trim().toLowerCase();[...catGrid.children].forEach(card=>card.hidden=!card.textContent.toLowerCase().includes(q));galleryCount.textContent=q?"Showing matches for “"+q+"”":shown+" fluffy friends loaded"});
function meow(){if(!soundEnabled||!$("#meowToggle").checked){notify("Meow sound is turned off in settings.");return}const audio=$("#catMeowAudio");if(!audio){notify("Cat sound could not be loaded.");return}audio.currentTime=0;audio.volume=.85;audio.play().catch(()=>notify("Tap once more to allow the cat sound in your browser."))}
$("#heroMeow").addEventListener("click",meow);$("#soundTop").addEventListener("click",()=>{soundEnabled=!soundEnabled;$("#soundTop").textContent=soundEnabled?"🔊":"🔇";notify(soundEnabled?"Meow sound ready!":"Meow sound muted.")});
const surprises=[["😻","A purr-fect discovery!","You unlocked a bonus cuddle from the CatWorld cats."],["🐾","Paw-some explorer!","A tiny paw-print badge for your adventure."],["🌈","Rainbow whiskers!","May your day be as colourful as a kitten's dreams."],["💗","A pocket full of love!","Sending a little kindness and a whole lot of purrs."],["🎀","The secret kitten club!","You are officially an honorary CatWorld explorer."]];
function crackEgg(){if(!$("#eggToggle").checked){notify("Easter surprises are switched off.");return}if(eggOpened){showSurprise();return}eggOpened=true;$("#eggButton").classList.add("cracked");setTimeout(()=>{$("#eggButton").hidden=true;$("#surpriseCard").hidden=false;showSurprise();confetti()},650)}
function showSurprise(){const s=surprises[Math.floor(Math.random()*surprises.length)];$("#surpriseEmoji").textContent=s[0];$("#surpriseTitle").textContent=s[1];$("#surpriseText").textContent=s[2]}
function confetti(){for(let i=0;i<24;i++){const el=document.createElement("span");el.className="sparkle";el.textContent=["✦","♡","✿","★"][i%4];el.style.left=(25+Math.random()*50)+"%";el.style.top=(25+Math.random()*45)+"%";el.style.fontSize=(14+Math.random()*20)+"px";$("#sparkles").append(el);setTimeout(()=>el.remove(),1400)}}
$("#eggButton").addEventListener("click",crackEgg);$("#nextSurprise").addEventListener("click",showSurprise);
const ids=["pawToggle","catHandToggle","meowToggle","sparkleToggle","heartToggle","eggToggle"];
function applyAll(on){
  ids.forEach(id=>$("#"+id).checked=on);
  soundEnabled=on;
  updateCursorVisibility();
}
$("#allFeatures").addEventListener("change",e=>{
  applyAll(e.target.checked);
  notify(e.target.checked?"All cat magic enabled!":"All cat magic paused.");
});
ids.forEach(id=>$("#"+id).addEventListener("change",()=>{
  const every=ids.every(x=>$("#"+x).checked);
  $("#allFeatures").checked=every;
  // Individual switches control only their own feature; one disabled feature
  // must not turn off the others.
  if(id==="meowToggle")soundEnabled=$("#meowToggle").checked;
  updateCursorVisibility();
}));
const paw=$("#pawCursor"),catHand=$("#catHandCursor");let lastHeart=0;
function featureOn(id){return $("#"+id).checked}
function placeCursor(el,x,y){el.style.left=x+"px";el.style.top=y+"px";el.classList.add("visible")}
function updateCursorVisibility(){
  paw.classList.toggle("visible",featureOn("pawToggle"));
  catHand.classList.toggle("visible",featureOn("catHandToggle"));
}
function moveAt(x,y,isTouch=false){
  // Keep the artwork above the fingertip so it remains visible while touching.
  const visibleY=y-(isTouch?88:0);
  if(featureOn("pawToggle"))placeCursor(paw,x,visibleY);else paw.classList.remove("visible");
  if(featureOn("catHandToggle"))placeCursor(catHand,x,visibleY);else catHand.classList.remove("visible");
}
document.addEventListener("pointermove",e=>moveAt(e.clientX,e.clientY,e.pointerType==="touch"),{passive:true});
document.addEventListener("touchstart",e=>{
  const t=e.touches&&e.touches[0];if(t)moveAt(t.clientX,t.clientY,true);
},{passive:true});
document.addEventListener("touchmove",e=>{
  const t=e.touches&&e.touches[0];if(t)moveAt(t.clientX,t.clientY,true);
},{passive:true});
document.addEventListener("pointerdown",e=>{
  moveAt(e.clientX,e.clientY,e.pointerType==="touch");
  if(featureOn("catHandToggle")){
    catHand.classList.add("tapping");
    setTimeout(()=>catHand.classList.remove("tapping"),320);
  }
  if(featureOn("pawToggle")){
    paw.classList.add("paw-tap");
    const stamp=document.createElement("span");
    stamp.className="cat-paw-stamp";
    stamp.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><g fill="#b98269" stroke="#754d40" stroke-width="3"><ellipse cx="50" cy="66" rx="25" ry="20"/><ellipse cx="20" cy="38" rx="10" ry="14" transform="rotate(-22 20 38)"/><ellipse cx="40" cy="23" rx="10" ry="14" transform="rotate(-8 40 23)"/><ellipse cx="62" cy="23" rx="10" ry="14" transform="rotate(8 62 23)"/><ellipse cx="81" cy="39" rx="10" ry="14" transform="rotate(22 81 39)"/></g></svg>';
    stamp.style.left=e.clientX+"px";stamp.style.top=e.clientY+"px";
    document.body.append(stamp);setTimeout(()=>stamp.remove(),1800);
    setTimeout(()=>paw.classList.remove("paw-tap"),360);
  }
  if(featureOn("heartToggle")&&Date.now()-lastHeart>160){
    lastHeart=Date.now();const h=document.createElement("span");h.className="heart-pop";
    h.textContent=["💗","♡","✨"][Math.floor(Math.random()*3)];
    h.style.left=e.clientX+"px";h.style.top=e.clientY+"px";document.body.append(h);setTimeout(()=>h.remove(),950);
  }
},{passive:true});
function sparkle(){if(!$("#sparkleToggle").checked)return;const el=document.createElement("span");el.className="sparkle";el.textContent=["✦","✧","♡"][Math.floor(Math.random()*3)];el.style.left=Math.random()*100+"%";el.style.top=Math.random()*100+"%";el.style.fontSize=(10+Math.random()*12)+"px";$("#sparkles").append(el);setTimeout(()=>el.remove(),1400)}
setInterval(sparkle,850);
updateCursorVisibility();
loadCats();