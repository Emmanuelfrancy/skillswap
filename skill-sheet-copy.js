(() => {
  const intro=document.querySelector('.tutor-intro');
  const status=document.querySelector('#coach-status');
  const banner=document.querySelector('.custom-banner p');
  if(intro)intro.textContent='On AI-enabled hosting, the coach sends the skill, goal, language, current lesson, and recent chat to OpenAI. You choose whether to opt in.';
  if(status)status.textContent='OPT-IN REQUIRED';
  if(banner)banner.textContent='Build a starter schedule for any goal. Add an AI-generated plan after secure hosting is configured.';
  const tutor=document.querySelector('#tutor-card');
  if(tutor){
    const consent=document.createElement('label');consent.className='ai-consent';consent.innerHTML='<input type="checkbox" id="ai-consent"><span><b>Allow live AI use</b><small>Send my skill, goal, lesson, language, and recent chat to OpenAI for coaching. <a href="privacy.html" target="_blank" rel="noreferrer">Data details</a></small></span>';
    tutor.append(consent);
    const checkbox=consent.querySelector('input');
    checkbox.checked=localStorage.getItem('skillsheet-ai-consent-v1')==='yes';
    checkbox.addEventListener('change',()=>localStorage.setItem('skillsheet-ai-consent-v1',checkbox.checked?'yes':'no'));
    const host=location.hostname;
    const serverHost=host.endsWith('.vercel.app')||host==='localhost'||host==='127.0.0.1';
    window.skillSheetHasConsent=()=>checkbox.checked;
    window.skillSheetCanUseAI=()=>checkbox.checked&&serverHost;
    if(checkbox.checked&&!serverHost&&status)status.textContent='SERVER NEEDED';
  }
  const content=document.querySelector('#modal-content');
  if(!content)return;
  const updateModalCopy=()=>{
    const description=content.querySelector('p');
    if(description&&description.textContent.includes('The coach will shape'))description.textContent='Create a local starter schedule for any skill. If you opt in on AI-enabled hosting, the AI can generate and adapt it.';
    const note=content.querySelector('.form-note');
    if(note&&note.textContent.includes('browser'))note.textContent='Your plan is saved on this device. AI planning sends the skill, goal, daily time, and selected language only after you opt in.';
    if(content.querySelector('#plan-form')&&!content.querySelector('.modal-ai-consent')){const label=document.createElement('label');label.className='ai-consent modal-ai-consent';label.innerHTML='<input type="checkbox" id="plan-ai-consent"><span><b>Allow AI plan generation</b><small>Send the skill, goal, daily time, and selected language to OpenAI through the SkillSheet server. <a href="privacy.html" target="_blank" rel="noreferrer">Data details</a></small></span>';const checkbox=label.querySelector('input');checkbox.checked=localStorage.getItem('skillsheet-ai-consent-v1')==='yes';checkbox.addEventListener('change',()=>{localStorage.setItem('skillsheet-ai-consent-v1',checkbox.checked?'yes':'no');const mainCheckbox=document.querySelector('#ai-consent');if(mainCheckbox)mainCheckbox.checked=checkbox.checked;});const actions=content.querySelector('.modal-actions');if(actions)actions.before(label);}
  };
  new MutationObserver(updateModalCopy).observe(content,{childList:true,subtree:true});
})();
