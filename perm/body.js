(() => {
  const body = document.querySelector('.b-main');
  if (!body) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.22,.78,.24,1)';
  const canMove = () => !reduced.matches && typeof body.animate === 'function';
  const filters = body.querySelector('.b-filters');
  const projects = [...body.querySelectorAll('.b-project')];
  const active = new WeakMap();

  function enter(node, delay = 0) {
    if (!canMove() || node.hidden) return;
    active.get(node)?.cancel();
    active.set(node, node.animate([
      {opacity: 0, transform: 'translateY(24px)'},
      {opacity: 1, transform: 'translateY(0)'}
    ], {duration: 610, delay, easing: ease, fill: 'backwards'}));
  }

  let observer;
  if ('IntersectionObserver' in window && canMove()) {
    observer = new IntersectionObserver(entries => {
      let index = 0;
      for (const {target, isIntersecting, boundingClientRect} of entries) {
        if (!isIntersecting) continue;
        observer.unobserve(target);
        if (boundingClientRect.top > innerHeight * .38) enter(target, Math.min(index++, 3) * 70);
      }
    });
    body.querySelectorAll('[data-b-enter]').forEach(node => observer.observe(node));
  }

  filters.hidden = false;
  filters.addEventListener('click', event => {
    const button = event.target.closest('[data-b-filter]');
    if (!button || button.getAttribute('aria-pressed') === 'true') return;
    const filter = button.dataset.bFilter;
    filters.querySelectorAll('button').forEach(item => item.setAttribute('aria-pressed', item === button));
    let count = 0;
    projects.forEach(item => {
      observer?.unobserve(item);
      item.hidden = filter !== 'all' && !item.dataset.bKind.split(' ').includes(filter);
      if (!item.hidden) enter(item, count++ * 45);
    });
    body.querySelector('.b-reader').textContent = 'Показано кейсов — ' + count;
  });

  body.querySelectorAll('.b-item').forEach(item => {
    const summary = item.querySelector('summary');
    const answer = item.querySelector('.b-answer');
    let motion;
    let closing = false;
    summary.addEventListener('click', event => {
      if (!canMove()) {
        motion?.cancel();
        closing = false;
        return;
      }
      event.preventDefault();
      const start = item.open ? answer.getBoundingClientRect().height : 0;
      motion?.cancel();
      closing = item.open && !closing;
      item.open = true;
      const height = answer.getBoundingClientRect().height;
      motion = answer.animate([
        {height: start + 'px', opacity: start / height, overflow: 'hidden', paddingBottom: '0px'},
        {height: (closing ? 0 : height) + 'px', opacity: closing ? 0 : 1, overflow: 'hidden', paddingBottom: '0px'}
      ], {duration: closing ? 240 : 370, easing: ease});
      motion.onfinish = () => {
        item.open = !closing;
        closing = false;
        motion = null;
      };
    });
  });
})();
