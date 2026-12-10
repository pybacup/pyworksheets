/* Touch/keyboard checkbox pickers. Native selects retain a compact state/API adapter. */
(function(root){
'use strict';
function el(tag,text){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;return n;}
class MultiSelect{
 constructor(select,label,onChange){
  this.select=select;this.label=label;this.showGroups=true;this.onChange=onChange;this.choices=[];this.selected=new Set();
  const container=el('div');container.className='multi-filter';container.id=select.id+'Control';const caption=el('span',label);caption.className='filter-caption';
  this.details=el('details');this.details.className='multi-picker';this.summary=el('summary');this.summary.id=select.id+'Summary';this.details.append(this.summary);
  const panel=el('div');panel.className='multi-panel';const actions=el('div');actions.className='multi-actions';
  for(const [text,all] of [['Select All',true],['Clear All',false]]){const b=el('button',text);b.type='button';b.setAttribute('aria-label',text+' '+label.toLowerCase());b.addEventListener('click',()=>{this.selected=new Set(all?this.choices.map(c=>c.key):[]);this.sync();this.onChange();});actions.append(b);}
  this.search=el('input');this.search.type='search';this.search.placeholder='Find '+label.toLowerCase();this.search.setAttribute('aria-label','Find '+label.toLowerCase());this.search.addEventListener('input',()=>this.draw());
  this.list=el('div');this.list.className='multi-choices';this.list.setAttribute('role','group');this.list.setAttribute('aria-label',label);panel.append(actions,this.search,this.list);this.details.append(panel);
  select.className='multi-native';select.multiple=true;select.setAttribute('aria-hidden','true');select.tabIndex=-1;const host=select.closest('label');host.replaceWith(container);container.append(caption,select,this.details);
  select.addEventListener('input',()=>{const values=[...select.selectedOptions].map(o=>o.value);this.selected=new Set(values.includes('')?[]:this.choices.filter(c=>values.includes(c.value)).map(c=>c.key));this.sync();this.onChange();});
  this.details.addEventListener('keydown',event=>{if(event.key==='Escape'){this.details.open=false;this.summary.focus();}});
 }
 setLabel(label,{showGroups=true}={}){this.label=label;this.showGroups=showGroups;this.select.parentElement.querySelector('.filter-caption').textContent=label;this.search.placeholder='Find '+label.toLowerCase();this.search.setAttribute('aria-label','Find '+label.toLowerCase());this.list.setAttribute('aria-label',label);for(const [i,b]of [...this.details.querySelectorAll('.multi-actions button')].entries())b.setAttribute('aria-label',(i?'Clear All ':'Select All ')+label.toLowerCase());this.sync();}
 setChoices(choices,{keep=true}={}){
  this.choices=choices;this.selected=new Set(keep?[...this.selected].filter(key=>choices.some(c=>c.key===key)):[]);this.search.value='';
  this.select.replaceChildren();for(const value of ['',...ExamCore.unique(choices.map(c=>c.value))]){const o=el('option',value||'All');o.value=value;this.select.append(o);}this.sync();
 }
 values(){return this.choices.filter(c=>this.selected.has(c.key));}
 clear(){this.selected.clear();this.sync();}
 sync(){const values=new Set(this.values().map(c=>c.value));for(const o of this.select.options)o.selected=o.value?values.has(o.value):!values.size;this.summary.textContent=this.selected.size?this.selected.size+' '+this.label.toLowerCase().replace(/s$/,this.selected.size===1?'':'s')+' selected':'All '+this.label.toLowerCase();this.draw();}
 draw(){
  this.list.replaceChildren();const query=this.search.value.toLowerCase();let group=null,count=0;
  for(const c of this.choices){if(![c.label,c.group||''].join(' ').toLowerCase().includes(query))continue;if(this.showGroups&&c.group&&c.group!==group){const heading=el('p',c.group);heading.className='multi-group';this.list.append(heading);group=c.group;}
   const label=el('label'),input=el('input');input.type='checkbox';input.checked=this.selected.has(c.key);input.dataset.key=c.key;input.setAttribute('aria-label',this.showGroups&&c.group?c.label+' — '+c.group:c.label);input.addEventListener('change',()=>{if(input.checked)this.selected.add(c.key);else this.selected.delete(c.key);const activeKey=c.key;this.sync();const replacement=[...this.list.querySelectorAll('input')].find(n=>n.dataset.key===activeKey);replacement?.focus();this.onChange();});label.append(input,el('span',c.label));this.list.append(label);count++;
  }
  if(!count)this.list.append(el('p',this.choices.length?'No matching labels.':'Choose a course to see options.'));
 }
}
root.ExamMultiSelect=MultiSelect;
})(globalThis);
