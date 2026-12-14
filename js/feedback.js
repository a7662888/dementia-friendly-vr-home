import {icon} from './icons.js';

export const AUTHOR_NAME = '陳培豪 醫師';
export const AUTHOR_ORG = '馬偕紀念醫院 失智防治中心';
export const AUTHOR_EMAIL = 'a7662888@gmail.com';

// Google Apps Script Web App（先審後刊留言板後端）
export const FEEDBACK_ENDPOINT = 'https://script.google.com/macros/s/AKfycbyGyvgMAEeFAuEfczCgNFdXFFX7x_Jt4bO_w1FWfG9eAfsYSAk1TlB2vNuIDWXJmdkZ/exec';

const CATEGORIES = ['使用心得', '改進建議', 'Bug 回報'];
const ROOM_OPTIONS = [
  ['all', '全站通用'],
  ['living', '客廳'],
  ['kitchen', '餐廚'],
  ['bedroom', '臥室'],
  ['bathroom', '浴廁'],
  ['entryway', '玄關']
];

const MAIL_SUBJECTS = [
  '使用心得分享',
  '功能改進建議',
  '網頁 Bug 回報',
  '演講與衛教交流'
];

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'className') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2).toLowerCase(), v);
    else if (v !== false && v != null) node.setAttribute(k, String(v));
  }
  for (const c of children) {
    if (c == null) continue;
    node.append(typeof c === 'string' ? document.createTextNode(c) : c);
  }
  return node;
}

function buildMailtoUrl(subjectType, roomName, bodyText) {
  const subj = `[安居漫遊] ${subjectType}（${roomName}）`;
  const lines = [
    bodyText.trim() || '陳醫師您好，我想分享關於《安居漫遊》網站的建議／心得：',
    '',
    '---',
    `回報頁面：安居漫遊 3D 互動網站（目前空間：${roomName}）`,
    subjectType === '網頁 Bug 回報' ? `裝置視窗：${window.innerWidth}×${window.innerHeight}` : ''
  ].filter(Boolean);
  return `mailto:${AUTHOR_EMAIL}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(lines.join('\n'))}`;
}

async function copyText(text, btn, defaultLabel) {
  try {
    await navigator.clipboard.writeText(text);
    btn.textContent = '✓ 已複製';
    setTimeout(() => { btn.textContent = defaultLabel; }, 2000);
  } catch (_) {
    const ta = el('textarea', { value: text, 'aria-label': '複製內容' });
    ta.value = text;
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.append(ta);
    ta.select();
    try { document.execCommand('copy'); btn.textContent = '✓ 已複製'; }
    catch (__) { btn.textContent = '請手動選取複製'; }
    ta.remove();
    setTimeout(() => { btn.textContent = defaultLabel; }, 2200);
  }
}

export function openFeedback(modal, ctx = {}) {
  const currentRoomName = (ROOM_OPTIONS.find(([id]) => id === ctx.roomId) || ROOM_OPTIONS[0])[1];
  const dialog = document.querySelector('dialog');

  modal('留言回饋與聯絡作者', '<div id="fb-root"></div>', false);
  dialog.classList.add('fb-dialog');
  const root = document.getElementById('fb-root');

  // Tabs
  const tabBoardBtn = el('button', { type: 'button', className: 'fb-tab active', 'aria-selected': 'true', role: 'tab' });
  tabBoardBtn.innerHTML = icon('chat') + '公開留言板';
  const tabMailBtn = el('button', { type: 'button', className: 'fb-tab', 'aria-selected': 'false', role: 'tab' });
  tabMailBtn.innerHTML = icon('mail') + '寄信給作者';
  const tabs = el('div', { className: 'fb-tabs', role: 'tablist', 'aria-label': '回饋方式' }, tabBoardBtn, tabMailBtn);

  // ===== Panel 1: Public Message Board (Pre-moderated) =====
  const boardPanel = el('section', { className: 'fb-panel' });

  const notice = el('div', { className: 'fb-notice', role: 'note' },
    el('strong', { text: '先審後刊・隱私保護說明' }),
    el('p', {
      text: '歡迎分享使用心得、改進建議或回報 Bug！留言送出後將通知陳培豪醫師審核再公開顯示。請勿填寫病人或家屬真實姓名、電話、病歷號或個別診療問題；欲修改或刪除留言，請隨時來信 ' + AUTHOR_EMAIL + '。'
    })
  );

  // Form
  let selectedCat = CATEGORIES[0];
  const catRow = el('div', { className: 'fb-cats', role: 'group', 'aria-label': '留言分類' });
  const catBtns = CATEGORIES.map((c, idx) => {
    const b = el('button', {
      type: 'button',
      className: 'fb-cat' + (idx === 0 ? ' on' : ''),
      'aria-pressed': idx === 0 ? 'true' : 'false',
      text: c,
      onClick: () => {
        selectedCat = c;
        catBtns.forEach(x => {
          const on = x === b;
          x.classList.toggle('on', on);
          x.setAttribute('aria-pressed', String(on));
        });
      }
    });
    catRow.append(b);
    return b;
  });

  const nickInput = el('input', {
    type: 'text',
    id: 'fb-nick',
    maxlength: '20',
    placeholder: '選填（預設：熱心家屬）',
    autocomplete: 'nickname'
  });
  const roomSelect = el('select', { id: 'fb-room' },
    ...ROOM_OPTIONS.map(([, label]) => {
      const opt = el('option', { value: label, text: label });
      if (label === currentRoomName) opt.selected = true;
      return opt;
    })
  );

  const countLabel = el('span', { className: 'fb-count', text: '0 / 500' });
  const msgInput = el('textarea', {
    id: 'fb-msg',
    rows: '3',
    maxlength: '500',
    required: 'true',
    placeholder: '請輸入您的使用心得、建議或遇到的畫面／操作問題（5–500 字）…'
  });
  msgInput.addEventListener('input', () => {
    countLabel.textContent = `${msgInput.value.length} / 500`;
  });

  // Honeypot (hidden from humans)
  const hpInput = el('input', {
    type: 'text',
    name: 'website',
    tabindex: '-1',
    autocomplete: 'off',
    'aria-hidden': 'true',
    className: 'fb-hp'
  });

  const consentCheck = el('input', { type: 'checkbox', id: 'fb-consent' });
  const consentLabel = el('label', { className: 'fb-consent', for: 'fb-consent' },
    consentCheck,
    el('span', { text: '我確認留言未包含病人或家屬真實姓名、聯絡方式或病歷個資，並同意審核後公開顯示。' })
  );

  const statusBox = el('div', { className: 'fb-status', role: 'status', 'aria-live': 'polite' });
  const submitBtn = el('button', { type: 'submit', className: 'primary fb-submit', text: '送出留言（審核後公開）' });

  const form = el('form', { className: 'fb-form' },
    el('div', { className: 'fb-field' }, el('label', { text: '留言分類' }), catRow),
    el('div', { className: 'fb-row2' },
      el('div', { className: 'fb-field' }, el('label', { for: 'fb-nick', text: '暱稱（選填）' }), nickInput),
      el('div', { className: 'fb-field' }, el('label', { for: 'fb-room', text: '相關空間' }), roomSelect)
    ),
    el('div', { className: 'fb-field' },
      el('div', { className: 'fb-label-row' }, el('label', { for: 'fb-msg', text: '留言內容（必填）' }), countLabel),
      msgInput
    ),
    hpInput,
    consentLabel,
    submitBtn,
    statusBox
  );

  // Approved Messages List
  const listHead = el('div', { className: 'fb-list-head' },
    el('h3', { text: '已公開的家屬與夥伴留言' })
  );
  const listWrap = el('div', { className: 'fb-list' });

  function renderList(items) {
    listWrap.replaceChildren();
    if (!items.length) {
      listWrap.append(el('p', { className: 'fb-empty', text: '目前尚無公開留言，歡迎成為第一位分享心得的夥伴！' }));
      return;
    }
    for (const item of items) {
      const card = el('article', { className: 'fb-card' },
        el('div', { className: 'fb-card-meta' },
          el('span', { className: 'fb-badge cat', text: String(item.category || '使用心得') }),
          el('span', { className: 'fb-badge room', text: String(item.room || '全站通用') }),
          el('strong', { className: 'fb-author', text: String(item.nickname || '熱心家屬') }),
          el('time', { className: 'fb-date', text: String(item.date || '') })
        ),
        el('p', { className: 'fb-card-msg', text: String(item.message || '') })
      );
      listWrap.append(card);
    }
  }

  async function loadMessages() {
    if (!FEEDBACK_ENDPOINT) {
      listWrap.replaceChildren(
        el('p', {
          className: 'fb-empty',
          text: '線上留言板後端尚未連結（或目前為離線模式）。歡迎直接切換至「寄信給作者」將心得、建議或 Bug 傳給陳醫師！'
        })
      );
      return;
    }
    listWrap.replaceChildren(el('p', { className: 'fb-empty', text: '載入留言中…' }));
    try {
      const res = await fetch(FEEDBACK_ENDPOINT, { method: 'GET' });
      const data = await res.json();
      if (!data.ok) throw new Error(data.error || '讀取失敗');
      renderList(Array.isArray(data.items) ? data.items : []);
    } catch (_) {
      listWrap.replaceChildren(
        el('p', { className: 'fb-empty', text: '暫時無法連線至留言板（可能為離線狀態），您仍可直接切換「寄信給作者」。' })
      );
    }
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    statusBox.className = 'fb-status';
    statusBox.textContent = '';

    const msg = msgInput.value.trim();
    if (msg.length < 5) {
      statusBox.className = 'fb-status err';
      statusBox.textContent = '請至少輸入 5 個字的留言內容。';
      msgInput.focus();
      return;
    }
    if (!consentCheck.checked) {
      statusBox.className = 'fb-status err';
      statusBox.textContent = '請先勾選隱私確認方塊，再送出留言。';
      consentCheck.focus();
      return;
    }
    if (!FEEDBACK_ENDPOINT) {
      statusBox.className = 'fb-status err';
      statusBox.textContent = '留言板雲端尚未啟用，請點擊上方「寄信給作者」直接寄送給陳醫師！';
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = '送出中…';
    try {
      const payload = {
        category: selectedCat,
        room: roomSelect.value,
        nickname: nickInput.value.trim(),
        message: msg,
        consent: true,
        website: hpInput.value
      };
      // text/plain avoids CORS preflight OPTIONS on Google Apps Script while still returning readable JSON
      const res = await fetch(FEEDBACK_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!data.ok) {
        statusBox.className = 'fb-status err';
        statusBox.textContent = data.error || '送出失敗，請稍後再試。';
      } else {
        statusBox.className = 'fb-status ok';
        statusBox.textContent = data.message || '感謝留言！已通知作者，審核後將公開顯示。';
        msgInput.value = '';
        countLabel.textContent = '0 / 500';
        consentCheck.checked = false;
      }
    } catch (_) {
      statusBox.className = 'fb-status err';
      statusBox.textContent = '無法連線至雲端留言板，建議改用上方「寄信給作者」傳送。';
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = '送出留言（審核後公開）';
    }
  });

  boardPanel.append(notice, form, listHead, listWrap);

  // ===== Panel 2: Direct In-Page Email to Author (No Outlook!) =====
  const mailPanel = el('section', { className: 'fb-panel', hidden: 'true' });

  const authorCard = el('div', { className: 'fb-mail-card' },
    el('div', { className: 'fb-mail-who' },
      el('strong', { text: AUTHOR_NAME }),
      el('span', { text: AUTHOR_ORG })
    ),
    el('div', { className: 'fb-mail-addr' },
      el('code', { text: AUTHOR_EMAIL })
    )
  );
  const copyAddrBtn = el('button', {
    type: 'button',
    className: 'fb-copy-btn',
    text: '複製信箱',
    onClick: () => copyText(AUTHOR_EMAIL, copyAddrBtn, '複製信箱')
  });
  authorCard.querySelector('.fb-mail-addr').append(copyAddrBtn);

  const mailSubjSelect = el('select', { id: 'fb-mail-subj' },
    ...MAIL_SUBJECTS.map(s => el('option', { value: s, text: s }))
  );
  const mailSender = el('input', {
    type: 'text',
    id: 'fb-mail-sender',
    maxlength: '20',
    placeholder: '選填（預設：熱心訪客）'
  });
  const mailReply = el('input', {
    type: 'email',
    id: 'fb-mail-reply',
    maxlength: '80',
    placeholder: '選填（希望回覆時再填）'
  });
  const mailCount = el('span', { className: 'fb-count', text: '0 / 1000' });
  const mailBody = el('textarea', {
    id: 'fb-mail-body',
    rows: '4',
    maxlength: '1000',
    required: 'true',
    placeholder: '直接在此輸入心得、建議或遇到的網頁 Bug，按下送出即可寄達陳醫師信箱（不需開啟 Outlook 或其他郵件軟體）…'
  });
  mailBody.addEventListener('input', () => {
    mailCount.textContent = `${mailBody.value.length} / 1000`;
  });

  const mailHp = el('input', {
    type: 'text',
    name: 'website',
    tabindex: '-1',
    autocomplete: 'off',
    'aria-hidden': 'true',
    className: 'fb-hp'
  });
  const mailConsent = el('input', { type: 'checkbox', id: 'fb-mail-consent' });
  const mailConsentLabel = el('label', { className: 'fb-consent', for: 'fb-mail-consent' },
    mailConsent,
    el('span', { text: '我確認信件不含病人病歷或敏感醫療個資，且了解此信箱不提供個別醫療診斷。' })
  );
  const mailStatus = el('div', { className: 'fb-status', role: 'status', 'aria-live': 'polite' });
  const mailSendBtn = el('button', { type: 'submit', className: 'primary fb-submit', text: '直接寄信給作者（免開郵件軟體）' });

  const mailForm = el('form', { className: 'fb-form' },
    el('div', { className: 'fb-field' }, el('label', { for: 'fb-mail-subj', text: '信件主題' }), mailSubjSelect),
    el('div', { className: 'fb-row2' },
      el('div', { className: 'fb-field' }, el('label', { for: 'fb-mail-sender', text: '您的稱呼（選填）' }), mailSender),
      el('div', { className: 'fb-field' }, el('label', { for: 'fb-mail-reply', text: '回覆信箱（選填）' }), mailReply)
    ),
    el('div', { className: 'fb-field' },
      el('div', { className: 'fb-label-row' }, el('label', { for: 'fb-mail-body', text: '信件內容（必填）' }), mailCount),
      mailBody
    ),
    mailHp,
    mailConsentLabel,
    mailSendBtn,
    mailStatus
  );

  mailForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    mailStatus.className = 'fb-status';
    mailStatus.textContent = '';

    const msg = mailBody.value.trim();
    if (msg.length < 5) {
      mailStatus.className = 'fb-status err';
      mailStatus.textContent = '請至少輸入 5 個字的信件內容。';
      mailBody.focus();
      return;
    }
    if (!mailConsent.checked) {
      mailStatus.className = 'fb-status err';
      mailStatus.textContent = '請先勾選隱私確認方塊，再寄出信件。';
      mailConsent.focus();
      return;
    }
    if (!FEEDBACK_ENDPOINT) {
      mailStatus.className = 'fb-status err';
      mailStatus.textContent = '目前為離線模式，請點擊上方「複製信箱」使用您慣用的信箱寄送。';
      return;
    }

    mailSendBtn.disabled = true;
    mailSendBtn.textContent = '寄送中…';
    try {
      const payload = {
        type: 'private_mail',
        subjectType: mailSubjSelect.value,
        room: currentRoomName,
        senderName: mailSender.value.trim(),
        replyEmail: mailReply.value.trim(),
        message: msg,
        viewport: mailSubjSelect.value === '網頁 Bug 回報' ? `${window.innerWidth}x${window.innerHeight}` : '',
        consent: true,
        website: mailHp.value
      };
      const res = await fetch(FEEDBACK_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!data.ok) {
        mailStatus.className = 'fb-status err';
        mailStatus.textContent = data.error || '寄送失敗，請稍後再試或複製上方信箱寄送。';
      } else {
        mailStatus.className = 'fb-status ok';
        mailStatus.textContent = data.message || '✓ 信件已成功寄出給陳培豪醫師！';
        mailBody.value = '';
        mailCount.textContent = '0 / 1000';
        mailConsent.checked = false;
      }
    } catch (_) {
      mailStatus.className = 'fb-status err';
      mailStatus.textContent = '暫時無法連線寄送（可能為離線狀態），您可點擊上方「複製信箱」改由慣用信箱寄送。';
    } finally {
      mailSendBtn.disabled = false;
      mailSendBtn.textContent = '直接寄信給作者（免開郵件軟體）';
    }
  });

  const mailNote = el('p', {
    className: 'fb-mail-note',
    text: '※ 此為私人來信，不會公開於留言板；若填寫回覆信箱，陳醫師可直接於 Gmail 回覆您。若有緊急醫療需求請直接就醫。'
  });

  mailPanel.append(authorCard, mailForm, mailNote);

  // Tab switching
  const switchTab = (mode) => {
    const isBoard = mode === 'board';
    tabBoardBtn.classList.toggle('active', isBoard);
    tabBoardBtn.setAttribute('aria-selected', String(isBoard));
    tabMailBtn.classList.toggle('active', !isBoard);
    tabMailBtn.setAttribute('aria-selected', String(!isBoard));
    boardPanel.hidden = !isBoard;
    mailPanel.hidden = isBoard;
  };
  tabBoardBtn.addEventListener('click', () => switchTab('board'));
  tabMailBtn.addEventListener('click', () => switchTab('mail'));

  root.append(tabs, boardPanel, mailPanel);
  loadMessages();
}
