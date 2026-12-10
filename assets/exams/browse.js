(()=>{
'use strict';
const $=id=>document.getElementById(id),C=ExamCore,U=ExamUI,P=ExamPractice,S=ExamSelection,basket=new P.Basket();
let directTopics=false;
let entries=[],visible=[],busy=false,downloadURL=null,answersURL=null,pendingClosest=null,lastGenerated=[],lastTarget=null;
const ids=['examBoard','examYear','paper','series','minMarks','maxMarks'];
const topicPicker=new ExamMultiSelect($('topic'),'Topics',()=>{if($('topicControl').hidden)topicPicker.clear();refreshSubtopics();filtersChanged();});
const subtopicPicker=new ExamMultiSelect($('subtopic'),'Subtopics',filtersChanged);
function filters(){return {...U.values(),...Object.fromEntries(ids.map(k=>[k,k==='examBoard'&&$('examBoardLabel').hidden?'':$(k).value])),topic:(directTopics?[]:topicPicker.values()).map(c=>c.value),routes:subtopicPicker.values().map(c=>({topic:c.group,subtopic:c.value}))};}
function refreshSubtopics(){const scope=C.filter(entries,U.values()),selected=directTopics?[]:topicPicker.values().map(c=>c.value),topics=selected.length?selected:C.unique(scope.flatMap(C.topics));subtopicPicker.setChoices(topics.flatMap(topic=>C.unique(C.filter(scope,{topic}).flatMap(e=>e.subtopics)).map(subtopic=>({key:JSON.stringify([topic,subtopic]),value:subtopic,label:subtopic,group:topic}))));}
function filtersChanged(){pendingClosest=null;lastGenerated=[];lastTarget=null;$('useClosest').hidden=true;$('selectionStatus').textContent='';render();}
function node(tag,text,className){const e=document.createElement(tag);if(text!==undefined)e.textContent=text;if(className)e.className=className;return e;}
function selectionMode(mode,{focus=false}={}){for(const key of ['manual','random','target']){const active=key===mode;$(key+'Mode').hidden=!active;$(key+'Tab').setAttribute('aria-selected',String(active));$(key+'Tab').tabIndex=active?0:-1;if(active&&focus)$(key+'Tab').focus();}pendingClosest=null;$('useClosest').hidden=true;$('selectionStatus').textContent='';}
for(const key of ['manual','random','target'])$(key+'Tab').addEventListener('click',()=>selectionMode(key));
document.querySelector('.selection-modes').addEventListener('keydown',event=>{const keys=['manual','random','target'],current=keys.findIndex(k=>$(k+'Tab')===document.activeElement);if(current<0)return;let next;if(event.key==='ArrowRight')next=(current+1)%keys.length;else if(event.key==='ArrowLeft')next=(current+2)%keys.length;else if(event.key==='Home')next=0;else if(event.key==='End')next=2;else return;event.preventDefault();selectionMode(keys[next],{focus:true});});
function modeNotices(){const size=basket.items.length,description=size+' question'+(size===1?'':'s')+' · '+basket.marks+' marks';$('randomNotice').textContent=$('randomAction').value==='add'?'Adds new questions; already-selected questions are excluded.':size?'Replaces your current selection ('+description+').':'Creates a new selection. Select again to regenerate.';$('targetNotice').textContent=size?'Replaces your current selection ('+description+'). A lower total needs confirmation.':'Creates a new selection. A lower total needs confirmation.';}
$('randomAction').addEventListener('change',modeNotices);
$('quickExport').addEventListener('click',()=>{if(!busy)$('createPractice').click();});
function render(){
 const f=filters();$('questions').replaceChildren();visible=[];$('selectVisible').textContent='Select All (0)';$('selectVisible').disabled=true;$('matchingMarks').textContent='0 available marks';$('randomSelect').disabled=$('generatePaper').disabled=true;
 if(!U.ready(f)){$('status').textContent='Choose a qualification and its tier or year and component.';return;}
 if((f.minMarks&&(+f.minMarks<1||!Number.isInteger(+f.minMarks)))||(f.maxMarks&&(+f.maxMarks<1||!Number.isInteger(+f.maxMarks)))||(f.minMarks&&f.maxMarks&&+f.minMarks>+f.maxMarks)){$('status').textContent='Enter a valid whole-number marks range.';return;}
 const found=C.filter(entries,f).sort((a,b)=>b.examYear-a.examYear||String(a.question).localeCompare(String(b.question),undefined,{numeric:true}));
 $('status').textContent=found.length+' question'+(found.length===1?'':'s')+' found.';
 $('matchingMarks').textContent=S.marks(found)+' available marks';$('randomSelect').disabled=$('generatePaper').disabled=busy||!found.length;
 visible=found;$('selectVisible').textContent='Select All ('+found.length+')';$('selectVisible').disabled=busy||!found.length;
 for(const e of found){
 const card=node('article',undefined,'question-card question-row');card.classList.toggle('selected',basket.has(e.id));
 const label=node('label',undefined,'select-question'),input=document.createElement('input');input.type='checkbox';input.checked=basket.has(e.id);input.disabled=busy;input.setAttribute('aria-label','Select '+e.examBoard+' '+e.paperCode+' '+P.series(e)+' question '+e.question);
 input.addEventListener('change',()=>{if(busy)return;if(input.checked)basket.add(e);else basket.remove(e.id);card.classList.toggle('selected',input.checked);renderBasket();});
 const number=node('span','Q'+e.question,'question-number');
 const source=node('span',[e.examBoard,C.paper(e),e.paperCode,P.series(e)].filter(Boolean).join(' · '),'question-source');
 const topic=node('span',e.topic,'question-topic');
 const marks=node('span',e.marks+' marks','question-marks');
 const subtopic=node('span',e.subtopic||e.subtopics[0],'question-subtopic');
 for(const field of [source,topic,subtopic])field.title=field.textContent;
 topic.title=C.topics(e).join(', ');subtopic.title=e.subtopics.join(', ');subtopic.setAttribute('aria-label','Skills: '+e.subtopics.join(', '));
 label.append(input,number,source,topic,marks,subtopic);
 const a=node('a','Preview ↗','question-preview');a.href=e.questionFile;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label','Preview question '+e.question+' '+P.series(e));
 const links=node('div',undefined,'question-links');links.append(a);for(const material of e.requiredMaterials||[]){const link=node('a','Reading insert','question-preview');link.href=material.file;link.target='_blank';link.rel='noopener noreferrer';link.setAttribute('aria-label','Reading insert for question '+e.question);links.append(link);}card.append(label,links);$('questions').append(card);
 }
}
function renderBasket(focus){
 $('basketCount').textContent='Selected Questions ('+basket.items.length+')';$('basketMarks').textContent=basket.marks+' total marks';$('basketSummary').textContent=basket.items.length+' selected · '+basket.marks+' marks';$('selectedList').replaceChildren();
 basket.items.forEach((e,i)=>{const li=node('li'),info=node('div',undefined,'basket-question');info.append(node('strong',(i+1)+'. Q'+e.question+' · '+e.topic),node('p',[e.paperCode,P.series(e),e.marks+' marks'].join(' · ')));info.title=[e.examBoard,e.paperCode,P.series(e),e.marks+' marks'].join(' · ');li.append(info);const controls=node('div',undefined,'basket-controls');for(const [action,text,icon,disabled] of [['up','Move up','↑',i===0],['down','Move down','↓',i===basket.items.length-1],['remove','Remove','×',false]]){const b=node('button',icon);b.type='button';b.disabled=busy||disabled;b.dataset.id=e.id;b.dataset.action=action;b.setAttribute('aria-label',text+' question '+e.question+' '+e.paperCode+' '+P.series(e));b.title=b.getAttribute('aria-label');b.addEventListener('click',()=>{if(busy)return;if(action==='remove')basket.remove(e.id);else basket.move(e.id,action==='up'?-1:1);renderBasket({id:e.id,action});render();});controls.append(b);}li.append(controls);$('selectedList').append(li);});
 $('basketEmpty').hidden=basket.items.length>0;$('createPractice').disabled=busy||!basket.items.length;$('clearAll').disabled=busy||!basket.items.length;$('clearSelection').disabled=busy||!basket.items.length;
 $('quickExport').disabled=busy||!basket.items.length;modeNotices();
 if(focus){const candidates=[...$('selectedList').querySelectorAll('button')];const target=candidates.find(b=>b.dataset.id===focus.id&&b.dataset.action===focus.action&&!b.disabled)||candidates.find(b=>b.dataset.id===focus.id&&!b.disabled)||$('basketHeading');target.focus();}
}
function course(){const values=U.values(),gcse=values.qualification==='GCSE Maths',ready=U.ready(values);for(const key of ['paper','series']){$(key+'Label').hidden=!gcse;if(!gcse)$(key).value='';}const scoped=C.filter(entries,values),topics=C.unique(scoped.flatMap(C.topics));directTopics=topics.length===1;topicPicker.setChoices(topics.map(topic=>({key:topic,value:topic,label:topic})),{keep:false});$('topicControl').hidden=!ready||directTopics;if($('topicControl').hidden)topicPicker.clear();$('subtopicControl').hidden=!ready;subtopicPicker.clear();subtopicPicker.setLabel(directTopics?'Topics':'Subtopics',{showGroups:!directTopics});refreshSubtopics();const boards=C.unique(scoped.map(e=>e.examBoard));U.options('examBoard',boards);$('examBoardLabel').hidden=boards.length<=1;if($('examBoardLabel').hidden)$('examBoard').value='';U.options('examYear',C.unique(scoped.map(e=>e.examYear)).reverse());$('minMarks').value=$('maxMarks').value='';advancedSummary();filtersChanged();}
function advancedSummary(){const min=$('minMarks').value,max=$('maxMarks').value;$('advancedSummary').textContent='Advanced filters'+(min||max?' · Marks: '+(min||'any')+'–'+(max||'any'):'');}

U.courses(course);for(const id of ids)$(id).addEventListener('input',()=>{if(id==='minMarks'||id==='maxMarks')advancedSummary();filtersChanged();});
$('reset').addEventListener('click',()=>{for(const id of ids)$(id).value='';topicPicker.clear();subtopicPicker.clear();refreshSubtopics();advancedSummary();filtersChanged();});
function applyGenerated(result){basket.clear();for(const q of S.order(result.items,$('generatedOrder').value))basket.add(q);lastGenerated=result.items.slice();lastTarget=result.target;pendingClosest=null;$('useClosest').hidden=true;renderBasket();render();}
$('randomSelect').addEventListener('click',()=>{if(busy)return;pendingClosest=null;$('useClosest').hidden=true;try{const add=$('randomAction').value==='add',items=S.randomQuestions(visible,+$('randomCount').value,{existing:basket.items,add});if(!add)basket.clear();for(const q of items)basket.add(q);renderBasket();render();$('selectionStatus').textContent=(add?'Added ':'Selected ')+items.length+' random questions. Basket: '+basket.items.length+' questions · '+basket.marks+' marks.';}catch(error){$('selectionStatus').textContent=error.message+' Your selection has not changed.';}});
for(const b of document.querySelectorAll('[data-marks]'))b.addEventListener('click',()=>{$('targetMarks').value=b.dataset.marks;pendingClosest=null;$('useClosest').hidden=true;});
for(const id of ['targetMarks','balanceTopics','generatedOrder'])$(id).addEventListener('input',()=>{pendingClosest=null;$('useClosest').hidden=true;});
$('generatePaper').addEventListener('click',()=>{if(busy)return;try{const target=+$('targetMarks').value,result=S.generate(visible,target,{topics:topicPicker.values().map(c=>c.value),balanceTopics:$('balanceTopics').checked,previous:target===lastTarget?lastGenerated:[]});if(!result.exact){pendingClosest=result;$('useClosest').hidden=!result.marks;$('useClosest').textContent='Use '+result.marks+' marks';$('selectionStatus').textContent='An exact '+target+'-mark selection is impossible with these filters. '+(result.marks?'Closest total without exceeding the target: '+result.marks+' marks ('+result.items.length+' questions). Choose “Use '+result.marks+' marks” to replace the basket.':'No question fits within the target.')+' Your selection has not changed.';return;}applyGenerated(result);$('selectionStatus').textContent='Exact total: '+result.marks+' marks · '+result.items.length+' questions.'+(result.alternative===false?' No different exact selection exists.':' Generate again for another selection.')+($('balanceTopics').checked?' Topic balance is a best effort; each question’s marks count once.':'')+' You can now edit or export the basket.';}catch(error){$('selectionStatus').textContent=error.message+' Your selection has not changed.';}});
$('useClosest').addEventListener('click',()=>{if(busy||!pendingClosest)return;const result=pendingClosest;applyGenerated(result);$('selectionStatus').textContent='Accepted '+result.marks+' marks, below the '+result.target+'-mark target. You can edit or export this selection.';});
function clearSelection(){if(busy)return;basket.clear();renderBasket();render();}
$('clearAll').addEventListener('click',clearSelection);$('clearSelection').addEventListener('click',clearSelection);
$('selectVisible').addEventListener('click',()=>{if(busy)return;for(const e of visible)basket.add(e);renderBasket();render();});
$('createPractice').addEventListener('click',()=>{if(busy||!basket.items.length)return;const topics=C.unique(basket.items.map(e=>e.topic));$('paperTitle').value=topics.length===1?topics[0]+' Practice':'Mixed Topics Practice';$('exportStatus').textContent='Source details are included on every page.'+(C.requiredMaterials(basket.items).length?' Required reading inserts are included once at the end.':'');const available=basket.items.filter(e=>e.workingQuestionFile).length;$('includeWorkingSpace').checked=false;$('includeAnswers').checked=false;$('includeWorkingSpace').disabled=!available;$('workingSpaceHelp').textContent=available===basket.items.length?'Off: compact questions. On: retain the original exam answer space.':available?'Original working space is available for '+available+' of '+basket.items.length+' selected questions. Other courses keep their existing PDFs.':'Original working-space versions are not available for this selection. Existing question PDFs will be used.';$('exportDialog').showModal();$('paperTitle').focus();});
$('cancelExport').addEventListener('click',()=>{if(!busy)$('exportDialog').close();});$('exportDialog').addEventListener('cancel',e=>{if(busy)e.preventDefault();});
$('exportForm').addEventListener('submit',async event=>{
 event.preventDefault();if(busy||!basket.items.length)return;
 const title=$('paperTitle').value.trim();if(!title){$('exportStatus').textContent='Enter a practice paper title.';$('paperTitle').focus();return;}
 const includeWorkingSpace=$('includeWorkingSpace').checked,includeAnswers=$('includeAnswers').checked;busy=true;$('includeAnswers').disabled=true;$('includeWorkingSpace').disabled=true;$('buildPDF').disabled=true;$('cancelExport').disabled=true;$('paperTitle').disabled=true;$('exportDialog').setAttribute('aria-busy','true');$('exportStatus').textContent='Creating PDF…';$('downloadResult').replaceChildren();if(downloadURL){URL.revokeObjectURL(downloadURL);downloadURL=null;}if(answersURL){URL.revokeObjectURL(answersURL);answersURL=null;}renderBasket();render();
 const selected=basket.items.slice();
 try{
  if(!window.PDFLib)throw Error('The PDF library did not load. Reload the page and try again.');
  if(includeAnswers)P.requireAnswers(selected);
  const bytes=await P.build(selected,{title,lib:PDFLib,load:P.loadQuestion,includeWorkingSpace,onProgress:(i,total,q,material)=>{$('exportStatus').textContent=material?'Including required reading insert...':'Creating PDF… question '+(i+1)+' of '+total;}});
  const answerBytes=includeAnswers?await P.buildAnswers(selected,{title,lib:PDFLib,load:P.loadAnswer,onProgress:(i,total)=>{$('exportStatus').textContent='Creating answers… question '+(i+1)+' of '+total;}}):null;
  // Make downloads available only after both requested booklets have completed.
  downloadURL=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
  const a=node('a','Download practice PDF','primary-link');a.href=downloadURL;a.download=P.filename(title);
  const open=node('a','Open PDF in a new tab');open.href=downloadURL;open.target='_blank';open.rel='noopener';
  $('downloadResult').append(node('p','Ready: '+selected.length+' questions · '+selected.reduce((sum,e)=>sum+e.marks,0)+' marks'),a,open);
  if(answerBytes){
   answersURL=URL.createObjectURL(new Blob([answerBytes],{type:'application/pdf'}));
   const answers=node('a','Download answers / mark scheme','primary-link');answers.href=answersURL;answers.download=P.answerFilename(title);
   const preview=node('a','Open answers in a new tab');preview.href=answersURL;preview.target='_blank';preview.rel='noopener';
   $('downloadResult').append(node('p','Your matching official answers PDF is also ready.'),answers,preview);
  }
  // Keep an explicit answer download link: mobile browsers may block a second automatic download.
  a.click();$('exportDialog').close();$('downloadResult').focus();
 }
 catch(error){$('exportStatus').textContent=error.message+' No practice paper was created. Your selections have been kept.';}
 finally{busy=false;$('includeAnswers').disabled=false;$('includeWorkingSpace').disabled=!basket.items.some(e=>e.workingQuestionFile);$('buildPDF').disabled=false;$('cancelExport').disabled=false;$('paperTitle').disabled=false;$('exportDialog').setAttribute('aria-busy','false');renderBasket();render();}
});
renderBasket();U.index().then(data=>{entries=data;course();}).catch(e=>{$('status').textContent=e.message+' Serve this site over HTTP/HTTPS and check exams/data/exam-index.json.';});
window.addEventListener('pagehide',()=>{for(const url of [downloadURL,answersURL])if(url)URL.revokeObjectURL(url);downloadURL=answersURL=null;$('downloadResult').replaceChildren();});
})();
