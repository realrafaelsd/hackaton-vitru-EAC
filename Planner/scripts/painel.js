// painel.js — controla o cartão motivacional a partir do status
// das atividades da semana. Só aparece quando existe atraso real,
// evitando alertas repetitivos e mantendo um tom de apoio, não de cobrança.

(function () {
  const motivationCard = document.getElementById('motivationCard');
  const motivationIcon = document.getElementById('motivationIcon');
  const motivationTitle = document.getElementById('motivationTitle');
  const motivationText = document.getElementById('motivationText');

  // Progresso geral do curso, usado para personalizar a mensagem.
  const courseProgressEl = document.querySelector('.course-progress-bar-fill');
  const coursePct = courseProgressEl
    ? parseInt(courseProgressEl.style.width, 10) || 0
    : 0;

  const lessonItems = Array.from(document.querySelectorAll('.lesson-item'));
  const redCount = lessonItems.filter(el => el.dataset.status === 'red').length;
  const amberCount = lessonItems.filter(el => el.dataset.status === 'amber').length;

  // Mensagens de apoio — variam conforme a quantidade de atividades atrasadas.
  const messages = {
    red: {
      single: {
        icon: '💪',
        title: 'Não desista agora',
        html: `Você já concluiu <strong>${coursePct}%</strong> do curso — isso não se joga fora.
               Uma atividade atrasada não muda o quanto você já caminhou.
               Que tal reorganizarmos os próximos dias juntos?`
      },
      multiple: {
        icon: '🧭',
        title: 'Vamos retomar o ritmo?',
        html: `Percebemos que algumas atividades ficaram para trás, mas você já está com
               <strong>${coursePct}%</strong> do curso concluído. Isso é mais avanço do que parece.
               Podemos ajustar sua agenda para os próximos dias caberem melhor na sua rotina.`
      }
    },
    amber: {
      icon: '🙂',
      title: 'Você está quase lá',
      html: `Ainda dá tempo de concluir as atividades desta semana no prazo.
             Você já avançou <strong>${coursePct}%</strong> do curso — continue nesse ritmo.`
    }
  };

  function applyMessage(level, variant) {
    const data = variant ? messages[level][variant] : messages[level];
    motivationIcon.textContent = data.icon;
    motivationTitle.textContent = data.title;
    motivationText.innerHTML = data.html;
    motivationCard.classList.remove('level-amber', 'level-red');
    motivationCard.classList.add(level === 'red' ? 'level-red' : 'level-amber');
    motivationCard.classList.add('is-visible');
  }

  if (redCount >= 2) {
    applyMessage('red', 'multiple');
  } else if (redCount === 1) {
    applyMessage('red', 'single');
  } else if (amberCount > 0) {
    applyMessage('amber');
  }
  // Se não houver atrasos nem pendências em andamento, o cartão
  // permanece oculto (comportamento padrão definido em painel.css).
})();
