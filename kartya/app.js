(() => {
  const cards = window.RESTAURANT_CARDS || [];
  const drawCard = document.getElementById('drawCard');
  const drawButton = document.getElementById('drawButton');
  const shuffleButton = document.getElementById('shuffleButton');
  const resetButton = document.getElementById('resetButton');
  const deckStage = document.getElementById('deckStage');
  const deckStack = document.getElementById('deckStack');
  const deckCount = document.getElementById('deckCount');
  const cardInner = document.getElementById('cardInner');
  const foodIcon = document.getElementById('foodIcon');
  const restaurantName = document.getElementById('restaurantName');
  const cardNumber = document.getElementById('cardNumber');
  const resultMessage = document.getElementById('resultMessage');
  const icons = {
    pizza: '<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M17 25C47 8 81 13 104 31L57 106 17 25Z" fill="#D9A64E" stroke="#7D3427" stroke-width="4" stroke-linejoin="round"/><path d="M17 25C47 8 81 13 104 31" stroke="#9D4A32" stroke-width="9" stroke-linecap="round"/><path d="M27 33L89 34M34 47L78 48M41 62L69 63" stroke="#F5D98D" stroke-width="3" stroke-linecap="round"/><circle cx="47" cy="38" r="6" fill="#A93432"/><circle cx="69" cy="53" r="6" fill="#A93432"/><circle cx="51" cy="73" r="6" fill="#A93432"/><circle cx="78" cy="29" r="5" fill="#A93432"/><path d="M18 25L57 106" stroke="#F7E5B9" stroke-width="3"/></svg>',
    bagel: '<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M60 14C87 14 107 34 107 60S87 106 60 106 13 86 13 60 33 14 60 14Z" fill="#C98B42" stroke="#8A4B27" stroke-width="5"/><path d="M60 39C72 39 81 48 81 60S72 81 60 81 39 72 39 60 48 39 60 39Z" fill="#F4E4C8" stroke="#8A4B27" stroke-width="4"/><path d="M23 51C36 41 45 34 58 33M71 29C84 32 94 42 98 53M25 72C30 84 41 93 54 96M75 91C87 86 95 76 98 64" stroke="#F2D49A" stroke-width="4" stroke-linecap="round"/><g fill="#F8E8C4"><ellipse cx="42" cy="26" rx="3" ry="5" transform="rotate(-35 42 26)"/><ellipse cx="73" cy="22" rx="3" ry="5" transform="rotate(22 73 22)"/><ellipse cx="95" cy="70" rx="3" ry="5" transform="rotate(35 95 70)"/><ellipse cx="47" cy="94" rx="3" ry="5" transform="rotate(-20 47 94)"/></g></svg>',
    pasta: '<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M15 65H105C102 89 83 105 60 105S18 89 15 65Z" fill="#B94B35" stroke="#793024" stroke-width="4"/><path d="M12 63C27 53 93 53 108 63C108 75 12 75 12 63Z" fill="#E8C47A" stroke="#8A4B27" stroke-width="4"/><path d="M30 61C22 45 43 40 36 25M49 61C40 46 61 39 53 20M68 61C61 46 82 40 73 24M86 61C78 47 97 41 91 30" stroke="#D99D43" stroke-width="7" stroke-linecap="round"/><path d="M29 60C43 51 77 51 92 60" stroke="#F5E0A7" stroke-width="3" stroke-linecap="round"/><circle cx="42" cy="57" r="4" fill="#A83A2E"/><circle cx="78" cy="56" r="4" fill="#A83A2E"/><path d="M60 14C54 23 54 31 60 37C66 31 66 23 60 14Z" fill="#6B7E3B"/></svg>',
    salad: '<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M16 62H104C101 88 82 105 60 105S19 88 16 62Z" fill="#D7A95F" stroke="#87512F" stroke-width="4"/><path d="M12 61C28 49 92 49 108 61" stroke="#F3D99B" stroke-width="7" stroke-linecap="round"/><path d="M31 58C20 42 39 28 51 43C56 25 80 27 81 47C99 40 105 57 88 64" fill="#6F8C48" stroke="#405B35" stroke-width="3"/><path d="M43 57C38 45 52 38 59 51C65 36 81 42 78 57" fill="#9DB56A" stroke="#54703B" stroke-width="2"/><circle cx="39" cy="49" r="7" fill="#C84B3C"/><circle cx="73" cy="43" r="6" fill="#D9A64E"/><circle cx="84" cy="57" r="6" fill="#C84B3C"/><path d="M53 62l7-10 7 10" stroke="#F5E6BE" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };
  let remaining = [];
  let drawn = 0;
  let busy = false;
  let hasRevealedCard = false;
  let shuffleTimer;

  function shuffle(list) {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function renderStack() {
    deckStack.innerHTML = '';
    const layers = Math.max(0, remaining.length - 1);
    for (let i = 0; i < layers; i++) {
      const layer = document.createElement('div');
      layer.className = 'stack-card';
      layer.style.setProperty('--layer', i);
      layer.style.zIndex = String(i + 1);
      deckStack.appendChild(layer);
    }
    deckStack.appendChild(drawCard);
    drawCard.style.zIndex = String(layers + 2);
  }

  function update() {
    const count = remaining.length;
    renderStack();
    deckCount.textContent = count === 1 ? '1 kártya maradt a pakliban' : count + ' kártya van a pakliban';
    drawCard.disabled = count === 0 || busy;
    drawButton.disabled = count === 0 || busy;
    shuffleButton.disabled = count < 2 || busy;
    if (count === 0) resultMessage.textContent = 'Elfogyott a pakli. Kattints az Újrakezdésre az újabb húzáshoz.';
  }

  function reveal() {
    if (busy || remaining.length === 0) return;
    busy = true;
    const card = remaining.pop();
    drawn += 1;

    // A következő lap ugyanazon a helyen jelenik meg, ahol a pakli teteje volt.
    cardInner.classList.remove('is-flipped');
    drawCard.classList.remove('is-flipped');
    restaurantName.textContent = card.name;
    foodIcon.innerHTML = icons[card.icon] || icons.pasta;
    cardNumber.textContent = 'HÚZÁS · ' + String(drawn).padStart(2, '0');
    resultMessage.textContent = 'Ezt az éttermet húztad: ' + card.name + '!';
    drawCard.setAttribute('aria-label', 'Kihúzott kártya: ' + card.name);

    // Ha az előző lap már fel volt fordítva, röviden visszafordítjuk,
    // majd a következő kártyát ugyanott felfordítjuk.
    window.setTimeout(() => {
      drawCard.classList.add('is-flipped');
      busy = false;
      update();
    }, hasRevealedCard ? 240 : 80);
    hasRevealedCard = true;
    update();
  }

  function animateShuffle() {
    window.clearTimeout(shuffleTimer);
    deckStage.classList.remove('is-shuffling');

    const layers = [...deckStack.querySelectorAll('.stack-card')];
    const physicalCards = [...layers, drawCard];
    if (physicalCards.length < 2) return;

    // A pakli két félre nyílik. Ezután a lapok felváltva,
    // egyenként csúsznak a közös pakliba, mint a riffle shuffle-nél.
    const middle = Math.ceil(physicalCards.length / 2);
    const leftPile = physicalCards.slice(0, middle);
    const rightPile = physicalCards.slice(middle);
    const ordered = [];
    let li = leftPile.length - 1;
    let ri = rightPile.length - 1;
    while (li >= 0 || ri >= 0) {
      if (li >= 0) ordered.push({card:leftPile[li], side:-1}), li--;
      if (ri >= 0) ordered.push({card:rightPile[ri], side:1}), ri--;
    }

    // Rövid, látható szünet után a két csomag különválik.
    physicalCards.forEach((card,index) => {
      const side = index < middle ? -1 : 1;
      const offset = (index % Math.max(1,middle)) * 1.15;
      card.style.zIndex = String(index + 1);
      card.style.transform = `translate(${side * 27}px,${offset}px) rotate(${side * 3}deg)`;
    });

    drawCard.style.pointerEvents = 'none';
    const startDelay = 260;
    const step = 105;
    const duration = 310;

    ordered.forEach(({card,side},index) => {
      const offset = index * 0.9;
      card.animate([
        { transform: `translate(${side * 27}px,${offset - 5}px) rotate(${side * 3}deg)`, offset:0 },
        { transform: `translate(${side * 38}px,${offset - 17}px) rotate(${side * 5}deg)`, offset:.28 },
        { transform: `translate(${-side * 13}px,${offset - 8}px) rotate(${-side * 2}deg)`, offset:.68 },
        { transform: `translate(0px,${offset}px) rotate(0deg)`, offset:1 }
      ], {
        duration,
        delay:startDelay + index * step,
        easing:'cubic-bezier(.22,.75,.25,1)',
        fill:'forwards'
      });
      card.style.zIndex = String(layers.length + 3 + index);
    });

    const total = startDelay + Math.max(0,ordered.length - 1) * step + duration;
    shuffleButton.disabled = true;
    shuffleTimer = window.setTimeout(() => {
      physicalCards.forEach(card => {
        card.getAnimations().forEach(animation => animation.cancel());
        card.style.transform = '';
        card.style.zIndex = '';
      });
      drawCard.style.pointerEvents = '';
      update();
      resultMessage.textContent = 'A pakli megkeverve! Húzhatsz egy lapot.';
    }, total + 80);
  }

  function reset() {
    if (busy) return;
    remaining = shuffle(cards);
    drawn = 0;
    hasRevealedCard = false;
    drawCard.classList.remove('is-flipped');
    restaurantName.textContent = '';
    foodIcon.innerHTML = '';
    cardNumber.textContent = '';
    drawCard.setAttribute('aria-label', 'Húzz egy kártyát');
    resultMessage.textContent = 'Húzz egy kártyát a pakliból!';
    update();
    animateShuffle();
  }

  drawCard.addEventListener('click', reveal);
  drawButton.addEventListener('click', reveal);
  shuffleButton.addEventListener('click', () => {
    if (busy || remaining.length < 2) return;
    remaining = shuffle(remaining);
    update();
    animateShuffle();
  });
  resetButton.addEventListener('click', reset);
  reset();
})();