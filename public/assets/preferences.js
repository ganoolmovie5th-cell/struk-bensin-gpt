import {translate} from './translations.js';
const root=document.documentElement;
const originals=new WeakMap();
const attributes=new WeakMap();
const excluded='script,style,#receipt,input,textarea,option,[data-preferences]';
const observer=new MutationObserver(applyLanguage);
function localise(current,previous) {
 const source=previous && current===previous.rendered ? previous.source : current;
 const trimmed=source.trim();
 return {source,rendered:source.replace(trimmed,translate(trimmed,root.lang))};
}
function applyLanguage(){
 observer.disconnect();
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(!node.textContent.trim() || node.parentElement.closest(excluded))continue;
  const value=localise(node.textContent,originals.get(node));originals.set(node,value);
  if(node.textContent!==value.rendered)node.textContent=value.rendered;
 }
 for(const element of document.querySelectorAll('[placeholder],[aria-label],meta[name="description"],meta[property="og:title"],meta[property="og:description"],meta[property="og:image:alt"],title')){
  if(element.closest('#receipt,[data-preferences]'))continue;
  const saved=attributes.get(element)||{};
  for(const name of ['placeholder','aria-label','content',...(element.tagName==='TITLE'?['textContent']:[])]){
   const current=name==='textContent'?element.textContent:element.getAttribute(name);
   if(current===null)continue;
   const value=localise(current,saved[name]);saved[name]=value;
   if(current!==value.rendered){if(name==='textContent')element.textContent=value.rendered;else element.setAttribute(name,value.rendered);}
  }
  attributes.set(element,saved);
 }
 document.querySelector('meta[property="og:locale"]').content=root.lang==='en'?'en_US':'id_ID';
 for(const button of document.querySelectorAll('[data-language]'))button.setAttribute('aria-pressed',String(button.dataset.language===root.lang));
 for(const element of document.querySelectorAll('[data-preferences]'))element.setAttribute('aria-label',translate('Preferensi tampilan',root.lang));
 updateThemeControl();
 observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['aria-label','placeholder']});
}
function updateThemeControl(){
 const button=document.querySelector('#theme-toggle'),dark=root.dataset.theme==='dark';
 button.setAttribute('aria-pressed',String(dark));
 button.setAttribute('aria-label',root.lang==='en'?'Dark mode':'Mode gelap');
 button.querySelector('span').textContent=translate(dark?'Gelap':'Terang',root.lang);
 document.querySelector('meta[name="theme-color"]').content=dark?'#101c18':'#193c34';
}
function save(key,value){try{localStorage.setItem(key,value);}catch{ /* Preferences still work for the current page without storage. */ }}
for(const button of document.querySelectorAll('[data-language]'))button.addEventListener('click',()=>{root.lang=button.dataset.language;save('struk-language',root.lang);applyLanguage();});
document.querySelector('#theme-toggle').addEventListener('click',()=>{root.dataset.theme=root.dataset.theme==='dark'?'light':'dark';save('struk-theme',root.dataset.theme);updateThemeControl();});
applyLanguage();
