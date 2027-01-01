'use strict';
window.BWShort=(()=>{
 // Existing class aliases are bound to persistent IDs, not mutable display names.
 const classes=Object.freeze({
  ie9:'0f7daece-d205-4a16-b669-e1c232a6e2c0',
  ie10:'60f2b87d-0008-47f0-a9ec-ea128de9c55c',
  ie11:'30244fd8-bba1-49f5-9893-d9a4ce79e7a7',
  ie13:'ee1089d3-ad6a-44d3-9004-116e921c601a',
  teacher:'053431ea-dd1b-42ba-b352-c0085224d59c'
 });
 const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 function compact(id){
  id=String(id??'');if(!uuid.test(id))return id;
  return btoa(String.fromCharCode(...id.replace(/-/g,'').match(/../g).map(x=>parseInt(x,16)))).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
 }
 function unpack(value){
  if(!/^[A-Za-z0-9_-]{22}$/.test(value))return '';
  try{const h=Array.from(atob(value.replace(/-/g,'+').replace(/_/g,'/')+'=='),x=>x.charCodeAt(0).toString(16).padStart(2,'0')).join('');
   return h.length===32?h.replace(/^(........)(....)(....)(....)(............)$/,'$1-$2-$3-$4-$5'):'';
  }catch{return ''}
 }
 const classToken=id=>Object.keys(classes).find(k=>classes[k]===String(id))||('c-'+compact(id));
 function classID(token){return (Object.prototype.hasOwnProperty.call(classes,token)?classes[token]:'')||(/^c-[A-Za-z0-9_-]{1,120}$/.test(token)?(unpack(token.slice(2))||token.slice(2)):'')}
 const skillSet=new Set(['reading','listening','writing','flashcard','video','foundation','shadowing']);
 const textSlug=v=>String(v??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[đĐ]/g,'d').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,44).replace(/-+$/,'')||'bai-hoc';
 function semantic(row){const t=String(row?.title||row?.name||'').match(/^\s*vol\s*0*(\d+)\s*[·.\-–—:\s]+test\s*0*(\d+)(?:\s*[·.\-–—:\s]+(part|passage)\s*0*(\d+))?/i);return t?'vol'+Number(t[1])+'test'+Number(t[2])+(t[3]?t[3].toLowerCase()+Number(t[4]):''):'';}
 const shortId=id=>uuid.test(String(id))?String(id).replace(/-/g,'').slice(0,10).toLowerCase():compact(id);
 function lessonSlug(skill,row,rows=[]){
  const id=String(row?.id||'');if(!id)return '';
  const s=['reading','listening'].includes(skill)?semantic(row):'';
  if(/(?:part|passage)\d+$/.test(s)&&(!rows.length||rows.filter(r=>semantic(r)===s).length===1))return s;
  const short=shortId(id);const token=rows.some(r=>String(r.id)!==id&&shortId(r.id)===short)?compact(id):short;
  return textSlug(row.title||row.name)+'~'+token;
 }
 function matchesLesson(row,slug,rows=[]){
  if(!row||!slug)return false;const id=String(row.id||''),cut=slug.lastIndexOf('~');
  if(cut>=0){const token=slug.slice(cut+1);
   if(token===compact(id))return true;
   return token===shortId(id)&&(!rows.length||rows.filter(r=>shortId(r.id)===token).length===1);
  }
  return semantic(row)===slug&&(!rows.length||rows.filter(r=>semantic(r)===slug).length===1);
 }
 const fullSlug=rows=>semantic(rows?.[0]).replace(/(?:part|passage)\d+$/,'');
 const matchesFull=(rows,slug)=>!!slug&&rows?.length>0&&rows.every(r=>semantic(r).replace(/(?:part|passage)\d+$/,'')===slug)&&fullSlug(rows)===slug;
 const rootURL=()=>new URL('/',location.origin);
 function legacyURL(path,params={}){
  const u=new URL(String(path||'/').replace(/^\.\//,'/'),rootURL());
  for(const [k,v] of Object.entries(params))if(v!==undefined&&v!==null&&String(v)!=='')u.searchParams.set(k,String(v));return u;
 }
 function lessonURL(skill,classId,row,opts={}){
  const u=rootURL(),slug=lessonSlug(skill,row,opts.rows||[]);
  if(!slug||!skillSet.has(skill)||(!classId&&skill!=='video'))throw Error('Thiếu thông tin link bài.');
  u.pathname=(classId?'/'+classToken(classId):'')+'/'+skill+'/'+encodeURIComponent(slug);
  if(opts.section!=null&&Number.isInteger(Number(opts.section))&&Number(opts.section)>=0)u.searchParams.set('section',String(opts.section));
  if(opts.mode&&opts.mode!=='result')u.searchParams.set('mode',opts.mode);else if(opts.mode==='result')u.searchParams.set('mode','exam');
  if(opts.study==='quiz'||opts.quiz)u.searchParams.set('study','quiz');
  return u;
 }
 function fullURL(skill,classId,rows){
  const slug=fullSlug(rows);
  if(slug&&classId&&matchesFull(rows,slug)){const u=rootURL();u.pathname='/'+classToken(classId)+'/'+skill+'/'+slug;return u;}
  return legacyURL('/practice',{skill,studentClass:classId,full:rows.map(r=>r.id).join(',')});
 }
 function foundationURL(classId,slot,activity=''){
  const u=rootURL(),slug=slot==='test'?'kiem-tra-dau-vao':slot==='daily'?'daily-practice':/^u\d+$/.test(slot)?'unit'+Number(slot.slice(1)):'';
  if(!classId||!slug)return legacyURL('/foundation',{studentClass:classId,lesson:slot,activity});
  u.pathname='/'+classToken(classId)+'/foundation/'+slug;
  if(activity==='practice'&&/^u\d+$/.test(slot))u.pathname+='-practice';
  return u;
 }
 function params(){
  const p=new URLSearchParams(location.search);let bits;
  try{bits=location.pathname.split('/').filter(Boolean).map(decodeURIComponent)}catch{return p;}
  let cls='',skill='',slug='';
  if(bits.length===2&&bits[0]==='video'){skill='video';slug=bits[1];}
  else if(bits.length===3&&skillSet.has(bits[1])){cls=classID(bits[0]);if(!cls)return p;skill=bits[1];slug=bits[2];}
  if(!slug||slug.length>180||!/^[-~\w]+$/.test(slug))return p;
  if(cls){p.delete('class');p.set('studentClass',cls);}
  if(skill==='reading'||skill==='listening'){
   p.set('skill',skill);p.delete('assignment');p.delete('full');p.delete('lessonSlug');p.delete('fullSlug');
   p.set(/^vol\d+test\d+$/.test(slug)?'fullSlug':'lessonSlug',slug);
  }else if(skill==='flashcard'){p.delete('set');p.delete('video');p.delete('videoSlug');p.set('setSlug',slug);}
  else if(skill==='video'){p.delete('set');p.delete('video');p.delete('setSlug');p.set('videoSlug',slug);}
  else if(skill==='writing'){p.delete('assignment');p.set('lessonSlug',slug);}
  else if(skill==='foundation'){
   const m=slug.match(/^unit(\d+)(-practice)?$/);
   if(m){p.set('lesson','u'+m[1]);if(m[2])p.set('activity','practice');else p.delete('activity');}
   else if(slug==='kiem-tra-dau-vao')p.set('lesson','test');
   else if(slug==='daily-practice')p.set('lesson','daily');
  }
  return p;
 }
 return {params,classID,classToken,lessonURL,lessonSlug,matchesLesson,fullURL,matchesFull,foundationURL,legacyURL,semantic,textSlug};
})();
