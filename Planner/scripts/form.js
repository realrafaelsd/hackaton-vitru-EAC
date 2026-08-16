const form = document.getElementById('onboardingForm');
const fill = document.getElementById('progressFill');

function updateProgress(){
  const fields = form.querySelectorAll('input[required], input[type=radio], input[type=checkbox], textarea, select');
  const groups = {};
  fields.forEach(f => {
    if(!groups[f.name]) groups[f.name] = false;
    if(f.type === 'radio' || f.type === 'checkbox'){
      if(f.checked) groups[f.name] = true;
    } else if(f.value.trim() !== ''){
      groups[f.name] = true;
    }
  });
  const total = Object.keys(groups).length;
  const done = Object.values(groups).filter(Boolean).length;
  fill.style.width = total ? (done/total*100) + '%' : '0%';
}
form.addEventListener('input', updateProgress);
form.addEventListener('change', updateProgress);
updateProgress();

form.addEventListener('submit', function(e){
  e.preventDefault();
  fill.style.width = '100%';
  alert('Plano gerado! (isto é um protótipo — plugue aqui a chamada para sua API de planner)');
});
const objetivoOutroWrap = document.getElementById('objetivoOutroWrap');
const objetivoRadios = form.querySelectorAll('input[name="objetivo"]');
const objetivoOutroTextarea = objetivoOutroWrap.querySelector('textarea');

objetivoRadios.forEach(radio => {
  radio.addEventListener('change', () => {
    const isOutro = document.getElementById('objetivoOutro').checked;
    objetivoOutroWrap.classList.toggle('open', isOutro);
    if(isOutro){
      objetivoOutroTextarea.setAttribute('required', 'required');
      objetivoOutroTextarea.focus();
    } else {
      objetivoOutroTextarea.removeAttribute('required');
    }
  });
});