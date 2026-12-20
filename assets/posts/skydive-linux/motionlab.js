(() => {
  'use strict';
  const byId = id => document.getElementById('sd-' + id);
  const zh = document.documentElement.lang.startsWith('zh');
  const local = (cn, en) => zh ? cn : en;
  const seconds = n => n.toFixed(2) + ' s';

  function connectVideos() {
    const film = byId('comparison').querySelector('video');
    const sorting = byId('sorting').querySelector('video');
    const chapters = [...document.querySelectorAll('.sd-results .sd-seek')];
    film.addEventListener('play', () => sorting.pause());
    sorting.addEventListener('play', () => film.pause());

    // Keep real media-fragment URLs for new tabs and browsers without JS.
    const players = new Map([film, sorting].map(video => [video.querySelector('source').src, video]));
    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'sd-back';
    back.textContent = local('返回刚才的段落', 'Back to reading');
    for (const link of document.querySelectorAll('a.sd-cue, a.sd-seek')) {
      const url = new URL(link.href);
      const time = Number(url.hash.slice(3));
      if (!url.hash.startsWith('#t=') || !Number.isFinite(time) || time < 0) continue;
      url.hash = '';
      const video = players.get(url.href);
      if (!video || !video.canPlayType('video/mp4')) continue;
      link.addEventListener('click', e => {
        if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        video.currentTime = time;
        video.play().catch(() => { /* Native controls remain available. */ });
        video.focus({preventScroll: true});
        video.scrollIntoView({block: 'center', behavior: 'instant'});
        back.remove();
        const rect = link.getBoundingClientRect();
        if (rect.top < 72 || rect.bottom > innerHeight) {
          video.closest('figure').querySelector('figcaption').append(back);
          back.onclick = () => {
            video.pause();
            back.remove();
            link.focus({preventScroll: true});
            link.scrollIntoView({block: 'center', behavior: 'instant'});
          };
        }
      });
    }
    film.addEventListener('timeupdate', () => {
      const t = film.currentTime;
      chapters.forEach((a, i) => {
        const end = chapters[i + 1]?.dataset.seconds ?? 80.133;
        if (t >= +a.dataset.seconds && t < +end) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }

  function timeline() {
    const root = byId('time'), origin = byId('origin'), scrub = byId('scrub');
    const play = byId('play'), elapsed = byId('elapsed');
    const lanes = [...root.querySelectorAll('.sd-lane')].map(node => ({
      raw: node.dataset.times.split(',').map(Number),
      count: node.querySelector('span'), end: node.querySelector('strong'),
      rail: node.querySelector('.sd-rail')
    }));
    let frame = 0, end;
    function draw(ms) {
      const t = Math.min(end, Math.round(ms));
      scrub.value = t;
      elapsed.value = seconds(t / 1000);
      const counts = [];
      for (const lane of lanes) {
        const count = lane.hits.filter(hit => hit <= t).length;
        counts.push(count);
        lane.count.textContent = count + ' / 5';
        lane.rail.style.setProperty('--at', 100 * t / end + '%');
        lane.rail.style.setProperty('--fill', 100 * Math.min(t, lane.hits[4]) / end + '%');
        [...lane.rail.children].forEach((dot, i) => dot.classList.toggle('sd-hit', i < count));
      }
      scrub.setAttribute('aria-valuetext', elapsed.value + ', Skydive ' + counts[0] + '/5, CUA ' + counts[1] + '/5');
    }
    function pause() {
      cancelAnimationFrame(frame);
      frame = 0;
      play.textContent = local('从头播放', 'Replay');
    }
    function align() {
      pause();
      for (const lane of lanes) {
        const zero = origin.value === 'hit' ? lane.raw[0] : 0;
        lane.hits = lane.raw.map(s => Math.round((s - zero) * 1000));
      }
      end = Math.max(...lanes.map(lane => lane.hits[4]));
      scrub.max = end;
      for (const lane of lanes) {
        lane.end.textContent = local('完成用时 ', 'Finish ') + seconds(lane.hits[4] / 1000);
        lane.rail.replaceChildren();
        for (const ms of lane.hits) {
          const dot = document.createElement('i');
          dot.title = seconds(ms / 1000);
          dot.style.left = 100 * ms / end + '%';
          lane.rail.append(dot);
        }
      }
      const axis = root.querySelector('.sd-axis');
      axis.replaceChildren();
      for (let s = 0; s < end / 1000 - 3; s += 5) {
        const label = document.createElement('span');
        label.textContent = s;
        label.style.left = 100000 * s / end + '%';
        axis.append(label);
      }
      const limit = document.createElement('span');
      limit.textContent = seconds(end / 1000);
      limit.style.left = '100%';
      axis.append(limit);
      draw(lanes[0].hits[4]);
    }
    play.onclick = () => {
      if (frame) { pause(); return; }
      const start = performance.now();
      play.textContent = local('暂停', 'Pause');
      const tick = now => {
        const ms = Math.max(0, now - start);
        draw(ms);
        if (ms < end) frame = requestAnimationFrame(tick);
        else pause();
      };
      frame = requestAnimationFrame(tick);
    };
    byId('split').onclick = () => { pause(); draw(lanes[0].hits[4]); };
    scrub.oninput = () => { pause(); draw(+scrub.value); };
    origin.onchange = align;
    align();
    root.hidden = false;
  }

  // The web exercises never connect to an agent or send form values anywhere.
  const board = byId('board'), task = byId('task'), msg = byId('msg'), timer = byId('timer');
  const next = byId('next');
  const colors = ['#62bbff', '#ffcb58', '#ff849e'];
  const rules = [
    local('先点左边的绿色按钮，再点右边出现的蓝色按钮。', 'Click the green button on the left, then the blue one that appears on the right.'),
    local('点中 5 个黄色圆靶。每命中一个，下一枚才会出现。', 'Hit five yellow targets. Each hit reveals the next one.'),
    local('成功率至少 90% 的方案里，选择延迟最低的。按提示填报告，只附上曲线。', 'Pick the lowest latency with at least 90% success. Copy the report ID and attach only the curve.'),
    local('看第 6 秒的竖线，按读数从高到低选择曲线，再核对。', 'At the six-second line, select the curves from highest to lowest, then check.'),
    local('把左侧图形拖到右侧对应的虚线槽。也可以先点图形，再点槽位。', 'Drag each shape to its matching outline. You can also select a shape, then its slot.'),
    local('每个种子至少成功 108 次，P95 延迟 ≤ 45 ms。总数最高者胜，并列时选延迟低的。提交时勾选保留失败样本。', 'Require ≥108 successes per seed and P95 ≤45 ms. Maximize total successes. Lower latency breaks ties. Keep failed samples when submitting.')
  ];
  let begin, tick, ended, misses;
  function status(text, result = '') {
    msg.dataset.result = result;
    msg.textContent = text + (misses ? local(' · 失误 ' + misses + ' 次', ' · Misses: ' + misses) : '');
  }
  function start() {
    if (begin !== null || ended) return;
    begin = performance.now();
    const update = () => {
      timer.textContent = seconds((performance.now() - begin) / 1000);
      tick = requestAnimationFrame(update);
    };
    update();
  }
  function miss(note) { start(); misses++; status(note, 'error'); }
  function finish(text, ok = true) {
    ended = true;
    cancelAnimationFrame(tick);
    timer.textContent = seconds((performance.now() - begin) / 1000);
    status(text, ok ? 'ok' : 'error');
    board.querySelectorAll('button,input').forEach(control => { control.disabled = true; });
    next.hidden = false;
    next.focus({preventScroll: true});
  }
  function button(label, handler, style = '') {
    const el = document.createElement('button');
    el.type = 'button';
    el.textContent = label;
    el.className = style;
    el.onclick = handler;
    return el;
  }

  function buttons() {
    board.classList.add('sd-grid');
    const target = button(local('绿色', 'Green'), () => {
      start();
      target.textContent = local('蓝色', 'Blue');
      target.classList.add('blue');
      status(local('还差右边一个', 'One more on the right'));
      target.onclick = () => finish(local('两次点击完成', 'Both buttons clicked'));
    }, 'sd-switch sd-primary');
    board.append(target);
  }

  function targets() {
    // Centers from the test window, normalized to the playable rectangle.
    const points = [[121,396],[614,258],[370,411],[1105,273],[883,562]]
      .map(([x,y]) => [(x-46)/11.88, (y-197)/4.31]);
    const trail = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    trail.setAttribute('class', 'sd-trail');
    trail.setAttribute('viewBox', '0 0 100 100');
    trail.setAttribute('preserveAspectRatio', 'none');
    trail.innerHTML = '<polyline fill="none" stroke="#64b3ac" stroke-width="1.5" stroke-dasharray="5 5" vector-effect="non-scaling-stroke"/>';
    board.classList.add('sd-grid', 'sd-chase');
    board.append(trail);
    function pin(el, [x,y]) {
      el.classList.add('sd-pin');
      el.style.left = x + '%';
      el.style.top = y + '%';
      if (!el.isConnected) board.append(el);
    }
    for (const xy of [[14,24],[34,71],[56,27],[70,52],[27,30],[48,46],[85,62]]) {
      pin(document.createElement('span'), xy);
    }
    let n = 0;
    const target = button('', e => {
      e.stopPropagation();
      start();
      const mark = document.createElement('span');
      mark.textContent = n + 1;
      mark.className = 'done';
      pin(mark, points[n++]);
      trail.firstChild.setAttribute('points', points.slice(0,n).map(p => p.join(',')).join(' '));
      if (n === 5) {
        target.remove();
        board.classList.remove('sd-chase');
        finish(local('五个靶全部命中', 'All five hit'));
      } else {
        status(local('已命中 ', 'Hits ') + n + ' / 5');
        show();
      }
    });
    function show() {
      target.setAttribute('aria-label', local('黄色靶标 ', 'Yellow target ') + (n + 1));
      pin(target, points[n]);
    }
    board.onclick = () => { if (!ended) miss(local('没打中，再试一下', 'Missed. Try again.')); };
    show();
  }

  function choices(headers, rows, select, audit = false) {
    const list = document.createElement('div');
    list.className = 'sd-choice-list' + (audit ? ' sd-audit' : '');
    list.setAttribute('role', 'table');
    for (const values of [headers, ...rows]) {
      const row = document.createElement('div');
      row.setAttribute('role', 'row');
      for (const value of values) {
        const cell = document.createElement('span');
        cell.setAttribute('role', values === headers ? 'columnheader' : 'cell');
        cell.textContent = value;
        row.append(cell);
      }
      const action = document.createElement('span');
      const head = values === headers;
      action.setAttribute('role', head ? 'columnheader' : 'cell');
      if (head) action.textContent = local('操作', 'Pick');
      else {
        const pick = button(local('选用', 'Use'), () => { start(); select(values); });
        pick.setAttribute('aria-label', local('选用 ', 'Use ') + values[0]);
        action.append(pick);
      }
      row.append(action);
      list.append(row);
    }
    board.replaceChildren(list);
  }

  function formFor(title, fields, goBack, submit) {
    const form = document.createElement('form');
    form.autocomplete = 'off';
    const name = document.createElement('b');
    name.textContent = title;
    form.append(name);
    const inputs = fields.map(([caption, type, checked = false]) => {
      const label = document.createElement('label'), input = document.createElement('input');
      const check = type === 'checkbox';
      input.type = check ? 'checkbox' : 'text';
      if (check) input.checked = checked;
      else { input.inputMode = type; input.maxLength = 20; input.spellcheck = false; }
      if (check) label.append(input, caption);
      else label.append(caption, input);
      form.append(label);
      return input;
    });
    const actions = document.createElement('div');
    actions.className = 'sd-actions';
    const save = button(local('确认提交', 'Submit'), null, 'sd-primary');
    save.type = 'submit';
    actions.append(button(local('返回重选', 'Go back'), goBack), save);
    form.append(actions);
    form.onsubmit = e => {
      e.preventDefault();
      if (!ended) submit(inputs.map(f => f.type === 'checkbox' ? f.checked : f.value.trim()));
    };
    board.replaceChildren(form);
    inputs[0].focus({preventScroll:true});
  }

  function report() {
    const rows = [['NOVA',89,32],['PINE',92,38],['LUNA',98,65],['MINT',86,21],['WAVE',94,47]];
    const best = rows.filter(r => r[1] >= 90).sort((a,b) => a[2] - b[2])[0][0];
    const name = 'RUN-737';
    choices([local('方案','Name'),local('成功率','Rate'),local('延迟','Latency')],
      rows.map(([n,rate,ms]) => [n, rate + '%', ms + ' ms']), ([policy]) => {
        if (policy !== best) { miss(local('再核对成功率和延迟', 'Check the success rate and latency')); return; }
        status(local('仅附上曲线', 'Attach the curve only'));
        formFor(policy + '  /  ' + name, [
          [local('原样填入报告编号','Copy the report ID'), 'text'],
          [local('附上曲线', 'Attach curve'), 'checkbox'],
          [local('包含原始数据','Include raw data'), 'checkbox', true]
        ], report, ([id,curve,raw]) => {
          if (id === name && curve && !raw) finish(local('报告核对通过', 'Report verified'));
          else miss(local('核对编号和两个勾选项', 'Check the ID and both boxes'));
        });
      });
  }

  function curves() {
    const lines = [
      [20,31,51,46,53,67,81,86,72,44,35],
      [77,68,55,40,29,23,32,39,60,81,91],
      [45,62,72,78,73,61,55,48,35,28,19]
    ];
    const letters = ['A','B','C'];
    const answer = [0,1,2].sort((a,b) => lines[b][6] - lines[a][6]).map(i => letters[i]);
    const x = i => 54 + 53 * i, y = n => 284 - 2.55 * n;
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', local('第六秒读数', 'Values at 6 seconds') + ' A 81, B 32, C 55');
    svg.setAttribute('viewBox', '0 0 616 326');
    let plot = '';
    for (let i = 0; i <= 100; i += 20) {
      plot += '<path d="M54 ' + y(i) + 'H584" stroke="#36506b"/>' +
        '<text x="44" y="' + (y(i)+6) + '" text-anchor="end">' + i + '</text>';
    }
    for (let i = 0; i <= 10; i++) {
      plot += '<text x="' + x(i) + '" y="312" text-anchor="middle">' + i + '</text>';
    }
    plot += '<path stroke="#e2ebf7" stroke-dasharray="6 4" stroke-width="2" d="M372 20V285"/>';
    lines.forEach((data, i) => {
      const points = data.map((v,j) => x(j) + ',' + y(v)).join(' ');
      plot += '<polyline points="' + points + '" fill="none" stroke="' + colors[i] +
        '" stroke-width="4.5" stroke-linejoin="round"/>' +
        '<circle cx="372" cy="' + y(data[6]) + '" r="9" stroke="#091929" stroke-width="3" fill="' + colors[i] + '"/>' +
        '<text x="590" y="' + (y(data[10])+7) + '" fill="' + colors[i] + '">' + letters[i] + '</text>';
    });
    svg.innerHTML = '<g fill="#d2e5fa" font-size="20">' + plot + '</g>';
    board.classList.add('sd-graph');
    const picks = document.createElement('div'), actions = document.createElement('div');
    picks.className = actions.className = 'sd-actions';
    const order = document.createElement('span');
    order.className = 'sd-order';
    let sequence = [];
    function refresh() {
      order.textContent = letters.map((_,i) => sequence[i] || '·').join(' › ');
      check.disabled = sequence.length !== 3;
    }
    const reset = () => {
      sequence = [];
      picks.querySelectorAll('button').forEach(b => { b.disabled = false; });
      refresh();
    };
    const check = button(local('核对','Check'), () => {
      if (sequence.join() === answer.join()) finish(local('正确', 'Correct') + ' · ' + answer.join(' > '));
      else { miss(local('顺序不对，再试一次', 'Try a different order')); reset(); }
    }, 'sd-primary');
    letters.forEach((letter,i) => {
      const el = button(letter, () => {
        start();
        sequence.push(letter);
        el.disabled = true;
        refresh();
      }, 'sd-series');
      el.style.color = colors[i];
      picks.append(el);
    });
    picks.append(order);
    actions.append(button(local('重选','Clear'), reset), check);
    board.append(svg,picks,actions);
    refresh();
  }

  function matchParts() {
    board.classList.add('sd-grid', 'sd-parts');
    const shape = ['<circle cx="50" cy="50" r="43"/>','<path d="M50 4L96 50 50 96 4 50Z"/>','<path d="M50 5L96 89H4Z"/>'];
    const names = [local('圆形','circle'),local('菱形','diamond'),local('三角形','triangle')];
    const pieces = [], slots = [];
    let chosen = null, done = 0;
    function icon(id, empty) {
      const style = empty ? 'fill="none" stroke="' + colors[id] + '" stroke-width="5" stroke-dasharray="11 7"'
        : 'fill="' + colors[id] + '"';
      return '<svg aria-hidden="true" viewBox="0 0 100 100"><g ' + style + '>' + shape[id] + '</g></svg>';
    }
    function choose(piece) {
      if (chosen) chosen.setAttribute('aria-pressed', 'false');
      chosen = piece;
      if (!chosen) return;
      start();
      chosen.setAttribute('aria-pressed', 'true');
      status(local('已选', 'Selected ') + names[chosen.dataset.piece]);
    }
    function drop(slot) {
      if (!chosen) { status(local('请先选左侧的图形','Pick a shape on the left first')); return; }
      if (chosen.dataset.piece !== slot?.dataset.slot) {
        miss(local('请对准同形槽位', 'Aim for the matching slot'));
        return;
      }
      chosen.disabled = slot.disabled = true;
      chosen.classList.add('used');
      chosen.textContent = '✓';
      slot.innerHTML = icon(+slot.dataset.slot, false);
      slot.classList.add('matched');
      choose(null);
      done++;
      if (done === 3) finish(local('全部配对成功', 'All three matched'));
      else status(local('已就位 ', 'Matched ') + done + ' / 3');
    }
    for (const i of [0,1,2]) {
      const part = button('', () => choose(part), 'sd-piece');
      const slot = button('', () => drop(slot), 'sd-piece');
      part.dataset.piece = slot.dataset.slot = i;
      part.setAttribute('aria-label', local('工件', 'Part ') + names[i]);
      part.setAttribute('aria-pressed', 'false');
      slot.setAttribute('aria-label', local('槽位', 'Slot ') + names[i]);
      part.innerHTML = icon(i, false);
      slot.innerHTML = icon(i, true);
      pieces.push(part);
      slots.push(slot);
      let drag = null;
      part.onpointerdown = e => {
        if (!e.isPrimary || e.button !== 0 || part.disabled) return;
        choose(part);
        drag = {id:e.pointerId, x:e.clientX, y:e.clientY, moved:false};
        part.setPointerCapture(e.pointerId);
      };
      part.onpointermove = e => {
        if (drag?.id !== e.pointerId) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 5) return;
        drag.moved = true;
        part.classList.add('moving');
        part.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
      };
      const release = () => {
        drag = null;
        part.style.removeProperty('transform');
        part.classList.remove('moving');
      };
      part.onlostpointercapture = part.onpointercancel = release;
      part.onpointerup = e => {
        if (drag?.id !== e.pointerId) return;
        const moved = drag.moved;
        release();
        if (!moved) return;
        const destination = slots.find(s => {
          const r = s.getBoundingClientRect();
          return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
        });
        drop(destination);
      };
    }
    board.append(pieces[0],slots[1],pieces[2],slots[0],pieces[1],slots[2]);
  }

  function policies() {
    const rows = [
      ['HALO',124,111,120,38],['WAVE',108,118,123,25],['DUNE',114,123,117,31],
      ['SAGE',120,122,113,41],['ECHO',126,120,115,49],['KITE',128,107,126,34]
    ];
    const sum = r => r[1] + r[2] + r[3];
    const best = rows.filter(r => Math.min(r[1],r[2],r[3]) >= 108 && r[4] <= 45)
      .sort((a,b) => sum(b) - sum(a) || a[4] - b[4])[0];
    const percent = (100 * sum(best) / 384).toFixed(1);
    choices([local('策略','Policy'),local('种子1','S1'),local('种子2','S2'),local('种子3','S3'),'P95 (ms)'], rows, row => {
      status(local('本题只能提交一次','One submission per attempt'));
      const title = row[0] + '  /  ' + row.slice(1,4).join(' + ') + '  /  ' + row[4] + ' ms';
      formFor(title, [
        [local('总成功次数（共 384 回合）','Successes out of 384'), 'numeric'],
        [local('成功率（%，保留一位小数）','Success rate (%, one decimal)'), 'decimal'],
        [local('保留失败样本','Keep failed samples'), 'checkbox']
      ], policies, ([count,rate,keep]) => {
        const ok = row === best && count === String(sum(best)) && rate === percent && keep;
        const answer = best[0] + ' · ' + sum(best) + '/384 · ' + percent + '%';
        if (ok) finish(local('通过 · ', 'Passed · ') + answer);
        else finish(local('正确答案为 ', 'Expected ') + answer + local('，并保留失败样本。',' with failed samples kept.'), false);
      });
    }, true);
  }

  const games = [buttons, targets, report, curves, matchParts, policies];
  function reset() {
    cancelAnimationFrame(tick);
    begin = null;
    ended = false;
    misses = 0;
    next.hidden = true;
    timer.textContent = seconds(0);
    status(local('首次操作开始计时', 'Timer starts on your first action'));
    byId('rules').textContent = rules[+task.value];
    board.onclick = null;
    board.className = '';
    board.replaceChildren();
    games[+task.value]();
  }
  byId('reset').onclick = task.onchange = reset;
  next.onclick = () => {
    task.value = (+task.value + 1) % games.length;
    reset();
    task.focus({preventScroll:true});
  };
  connectVideos();
  timeline();
  reset();
  byId('lab').hidden = false;
})();
