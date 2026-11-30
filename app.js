const select=document.querySelector('#role');
const button=document.querySelector('#go');
const box=document.querySelector('#results');
const err=document.querySelector('#error');
let profiles=[];

fetch('/data/roles.json')
  .then(response=>{if(!response.ok)throw Error(`Profile data returned ${response.status}`);return response.json()})
  .then(data=>{profiles=data;select.innerHTML='<option value="">Select a role</option>'+profiles.map(profile=>`<option>${escapeHtml(profile.role_name)}</option>`).join('')})
  .catch(error=>{select.innerHTML='<option value="">Role profiles unavailable</option>';err.textContent=`Could not load the bundled role data (${error.message}).`});

const aliases={powerbi:'power bi','ms excel':'excel',spreadsheet:'excel',pandas:'python','scikit learn':'machine learning',ml:'machine learning','data viz':'data visualization',tableau:'data visualization',presentations:'business communication','rest apis':'apis','api development':'apis','git/github':'git'};
function normalize(skill){const value=skill.toLowerCase().replace(/[^a-z0-9+# ]/g,' ').replace(/\s+/g,' ').trim();return aliases[value]||value}

button.addEventListener('click',()=>{
  err.textContent='';
  const profile=profiles.find(item=>item.role_name===select.value);
  if(!profile){err.textContent='Choose a target role to continue.';return}
  const skills=document.querySelector('#skills').value.split(/[\n,;]/).map(normalize).filter(Boolean);
  const matched=[],gaps=[];
  for(const skill of profile.required_skills){
    const target=normalize(skill);
    if(skills.includes(target)||skills.some(value=>value.length>2&&(value.includes(target)||target.includes(value))))matched.push(skill);
    else gaps.push(skill);
  }
  const recommendations=profile.upskill_topics.map((topic,index)=>({
    topic,priority:index<gaps.length?'High':'Recommended',addresses_gap:gaps[index]||null,
    reason:gaps[index]?`Builds the missing ${gaps[index]} capability for ${profile.role_name}.`:`Further development for the ${profile.role_name} role.`
  })).slice(0,5);
  render({role:profile.role_name,sector:profile.sector,matched_skills:matched,skill_gaps:gaps,recommendations,profile_source:profile.source,note:'Advisory demo using the bundled illustrative role profile. Confirm gaps with the employee and a role expert.'});
});

function render(data){
  const topics=data.recommendations.map(item=>`<div class="topic"><div><strong>${escapeHtml(item.topic)}</strong><small>${escapeHtml(item.reason)}</small></div><span class="priority">${escapeHtml(item.priority)}</span></div>`).join('');
  box.innerHTML=`<div class="result-head"><div><h2>${escapeHtml(data.role)}</h2><div class="summary">${escapeHtml(data.sector)} · India role profile</div></div><span class="pill">DEVELOPMENT PLAN</span></div><div class="stats"><div class="stat"><strong>${data.matched_skills.length}</strong><span>skills matched</span></div><div class="stat"><strong>${data.skill_gaps.length}</strong><span>growth areas</span></div></div><div class="section-title">Your role skills</div><div class="skillset">${data.matched_skills.map(skill=>`<span class="chip">✓ ${escapeHtml(skill)}</span>`).join('')}${data.skill_gaps.map(skill=>`<span class="chip gap">↗ ${escapeHtml(skill)}</span>`).join('')}</div><div class="section-title">Suggested upskilling topics</div>${topics}<div class="notice">${escapeHtml(data.note)} Source: ${escapeHtml(data.profile_source)}</div>`;
}

function escapeHtml(value){return String(value).replace(/[&<>"']/g,char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]))}
