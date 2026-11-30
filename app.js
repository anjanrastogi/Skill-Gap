const select=document.querySelector('#role');
const button=document.querySelector('#go');
const box=document.querySelector('#results');
const err=document.querySelector('#error');
const builtInProfiles=[
  {role_name:'Data Analyst',sector:'IT-BPM',required_skills:['SQL','Excel','Data visualization','Statistics','Python','Business communication'],upskill_topics:['Advanced SQL and query optimization','Power BI or Tableau dashboards','Statistical inference and experimentation','Python for data analysis','Storytelling with data'],source:'Illustrative India role profile; validate against current standards and employer job descriptions.'},
  {role_name:'Data Scientist',sector:'IT-BPM',required_skills:['Python','Statistics','Machine learning','SQL','Data storytelling','Model evaluation'],upskill_topics:['Feature engineering and model validation','Supervised learning with scikit-learn','MLOps and model monitoring','Experiment design','Communicating uncertainty'],source:'Illustrative India role profile; validate against current standards and employer job descriptions.'},
  {role_name:'Software Engineer',sector:'IT-BPM',required_skills:['Programming','Data structures','Git','Testing','APIs','Cloud fundamentals'],upskill_topics:['Data structures and algorithms','Automated testing and code quality','REST API design','Cloud deployment fundamentals','Secure coding'],source:'Illustrative India role profile; validate against current standards and employer job descriptions.'},
  {role_name:'Product Manager',sector:'IT-BPM',required_skills:['Product discovery','Roadmapping','Analytics','Stakeholder management','Agile','Communication'],upskill_topics:['Customer research and problem framing','Product analytics and experimentation','Prioritization frameworks','Agile delivery','Executive communication'],source:'Illustrative India role profile; validate against current standards and employer job descriptions.'},
  {role_name:'HR Business Partner',sector:'Management',required_skills:['Employee relations','HR analytics','Labour compliance','Stakeholder management','Communication','Talent management'],upskill_topics:['People analytics with spreadsheets and SQL','Indian labour codes and compliance awareness','Workforce planning','Coaching and conflict resolution','Inclusive talent practices'],source:'Illustrative India role profile; validate against current standards and employer job descriptions.'},
  {role_name:'Financial Analyst',sector:'Financial Services',required_skills:['Excel','Accounting','Financial modeling','Data analysis','Communication','Risk awareness'],upskill_topics:['Advanced Excel and financial modeling','Accounting and variance analysis','SQL or Python for finance','Business forecasting','Risk and controls'],source:'Illustrative India role profile; validate against current standards and employer job descriptions.'}
];
let profiles=builtInProfiles;
function populateRoles(){select.innerHTML='<option value="">Select a role</option>'+profiles.map(profile=>`<option>${escapeHtml(profile.role_name)}</option>`).join('')}
populateRoles();
// Prefer the editable JSON catalog when it is deployed; embedded profiles keep the demo usable if it is omitted.
fetch('/data/roles.json').then(response=>{if(!response.ok)throw Error('Optional role catalog not found');return response.json()}).then(data=>{if(Array.isArray(data)&&data.length){profiles=data;populateRoles()}}).catch(()=>{});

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
