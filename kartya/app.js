(() => {
  const cards = window.RESTAURANT_CARDS || [];
  const drawCard = document.getElementById('drawCard');
  const drawButton = document.getElementById('drawButton');
  const shuffleButton = document.getElementById('shuffleButton');
  const deckStage = document.getElementById('deckStage');
  const deckStack = document.getElementById('deckStack');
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
  let shuffleStepTimers = [];

  function shuffle(list) {
    const result = [...list];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function renderStack() {
    // Minden megmaradt lap saját DOM-elemet kap; a legfelső a húzható gomb.
    deckStack.innerHTML = '';
    const topCard = remaining[remaining.length - 1];
    remaining.slice(0, -1).forEach((card, index) => {
      const layer = document.createElement('div');
      layer.className = 'stack-card';
      layer.dataset.cardId = String(cards.indexOf(card));
      layer.setAttribute('aria-hidden', 'true');
      layer.style.zIndex = String(index + 1);
      layer.style.setProperty('--layer', index);
      deckStack.appendChild(layer);
    });
    if (topCard) {
      drawCard.dataset.cardId = String(cards.indexOf(topCard));
      drawCard.style.zIndex = String(remaining.length + 1);
      deckStack.appendChild(drawCard);
    } else {
      drawCard.remove();
    }
  }

  function update() {
    const count = remaining.length;
    renderStack();
    drawCard.disabled = count === 0 || busy;
    drawButton.disabled = count === 0 || busy;
    shuffleButton.disabled = busy;
    if (count === 0) resultMessage.textContent = 'Elfogyott a pakli. Keverd meg az újrakezdéshez.';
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
    shuffleStepTimers.forEach(timer => window.clearTimeout(timer));
    shuffleStepTimers = [];
    [...deckStack.querySelectorAll('*'), drawCard].forEach(card => {
      card.getAnimations().forEach(animation => animation.cancel());
    });
    deckStage.classList.remove('is-shuffling');

    const physicalCards = [...deckStack.querySelectorAll('.stack-card'), ...(drawCard.isConnected ? [drawCard] : [])];
    const count = physicalCards.length;
    if (count < 2) {
      update();
      return;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      resultMessage.textContent = 'A pakli megkeverve! Húzhatsz egy lapot.';
      update();
      return;
    }

    deckStage.classList.add('is-shuffling');
    shuffleButton.disabled = true;
    drawButton.disabled = true;
    drawCard.disabled = true;
    drawCard.style.pointerEvents = 'none';

    // Két jól elkülönülő félpakli, majd váltakozó, lapról lapra történő
    // visszafűzés. A kártyák tényleges z-indexe minden behelyezéskor változik.
    const midpoint = Math.ceil(count / 2);
    const leftPile = physicalCards.slice(0, midpoint);
    const rightPile = physicalCards.slice(midpoint);
    const splitX = Math.min(104, Math.max(76, window.innerWidth * .23));
    const splitY = Math.min(62, Math.max(44, window.innerWidth * .13));
    const splitDuration = 760;
    const riffleDuration = 560;
    const settleDuration = 520;
    const slotGap = 145;
    const animations = [];

    physicalCards.forEach((card, index) => {
      const isLeft = index < midpoint;
      const pileIndex = isLeft ? index : index - midpoint;
      const direction = isLeft ? -1 : 1;
      const fan = (pileIndex - ((isLeft ? leftPile : rightPile).length - 1) / 2) * 2.8;
      card.style.zIndex = String(count - index + 30);
      animations.push(card.animate([
        { transform: 'translate3d(0,0,0) rotate(0deg) scale(1)' },
        { transform: `translate3d(${direction * splitX * .62}px,${-splitY * .55}px,0) rotate(${direction * 8}deg) scale(1.045)`, offset: .62 },
        { transform: `translate3d(${direction * (splitX + fan)}px,${-splitY}px,0) rotate(${direction * 11}deg) scale(1.055)` }
      ], {
        duration: splitDuration,
        delay: pileIndex * 24,
        easing: 'cubic-bezier(.18,.72,.2,1)',
        fill: 'both'
      }));
    });

    const interleaveOrder = [];
    let leftIndex = 0;
    let rightIndex = 0;
    while (leftIndex < leftPile.length || rightIndex < rightPile.length) {
      if (leftIndex < leftPile.length) interleaveOrder.push(leftPile[leftIndex++]);
      if (rightIndex < rightPile.length) interleaveOrder.push(rightPile[rightIndex++]);
    }

    interleaveOrder.forEach((card, slot) => {
      const originalIndex = physicalCards.indexOf(card);
      const isLeft = originalIndex < midpoint;
      const pileIndex = isLeft ? originalIndex : originalIndex - midpoint;
      const direction = isLeft ? -1 : 1;
      const delay = splitDuration + slot * slotGap;
      const targetZ = slot + 60;

      // A z-index-váltás a visszafűzés közepén történik, amikor a lap
      // áthalad a pakli középvonalán, így a takarási sorrend is láthatóan cserélődik.
      shuffleStepTimers.push(window.setTimeout(() => {
        if (card.isConnected) card.style.zIndex = String(targetZ);
      }, delay + Math.round(riffleDuration * .42)));

      animations.push(card.animate([
        { transform: `translate3d(${direction * splitX}px,${-splitY}px,0) rotate(${direction * 11}deg) scale(1.055)`, offset: 0 },
        { transform: `translate3d(${direction * splitX * .58}px,${-splitY * .7}px,0) rotate(${direction * 7}deg) scale(1.05)`, offset: .38 },
        { transform: `translate3d(${-direction * 24}px,${-splitY * .25}px,0) rotate(${-direction * 4}deg) scale(1.035)`, offset: .72 },
        { transform: `translate3d(${(slot - (count - 1) / 2) * 1.4}px,0,0) rotate(0deg) scale(1.015)`, offset: 1 }
      ], {
        duration: riffleDuration,
        delay,
        easing: 'cubic-bezier(.2,.68,.18,1)',
        fill: 'both'
      }));
    });

    const riffleEnd = splitDuration + (count - 1) * slotGap + riffleDuration;
    physicalCards.forEach(card => {
      animations.push(card.animate([
        { transform: 'translate3d(0,0,0) scale(1.015)' },
        { transform: 'translate3d(0,0,0) scale(1)' }
      ], {
        duration: settleDuration,
        delay: riffleEnd,
        easing: 'cubic-bezier(.2,.72,.2,1)',
        fill: 'both'
      }));
    });

    const total = riffleEnd + settleDuration;
    shuffleTimer = window.setTimeout(() => {
      animations.forEach(animation => animation.cancel());
      deckStage.classList.remove('is-shuffling');
      physicalCards.forEach(card => {
        card.style.transform = '';
        card.style.opacity = '';
      });

      // A fizikai keverés eredménye a húzási sorrendben is érvényesül.
      remaining = shuffle(remaining);
      drawCard.style.pointerEvents = '';
      update();
      resultMessage.textContent = 'A pakli megkeverve! Húzhatsz egy lapot.';
    }, total + 140);
  }

  function reset() {
    if (busy) return;
    window.clearTimeout(shuffleTimer);
    remaining = shuffle(cards);
    drawn = 0;
    hasRevealedCard = false;
    drawCard.classList.remove('is-flipped');
    cardInner.classList.remove('is-flipped');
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
    if (busy) return;
    reset();
  });
  reset();
})();