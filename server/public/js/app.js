/* 方言地图后台：登录、语料增删改查、导入导出、文案编辑、来源管理、变更记录与发布。 */
(function () {
  'use strict';

  var state = {
    user: null,
    resources: {},
    order: [],
    view: 'dashboard',
    list: { q: '', filters: {}, limit: 50, offset: 0, total: 0, items: [] },
    copy: { section: '', q: '', items: [], sections: [] },
    audit: { entity: '', action: '', actor: '', q: '', limit: 50, offset: 0, total: 0, items: [], entities: [] },
    publishStatus: null
  };

  var COLUMNS = {
    'sources': ['id', 'name', 'authors', 'year', 'kind', 'surveyPeriod', 'url'],
    'places': ['id', 'name', 'province', 'city', 'county', 'group', 'region', 'precision', 'latitude', 'longitude'],
    'concepts': ['id', 'name', 'english', 'gloss', 'number'],
    'records': ['id', 'placeId', 'concept', 'word', 'phonetic', 'sourceId', 'locator', 'confidence'],
    'historical-features': ['id', 'eraName', 'kind', 'name', 'original', 'date', 'precision', 'sources'],
    'historical-words': ['id', 'era', 'concept', 'form', 'sourceId', 'historyId', 'date']
  };

  var TABS = [
    { id: 'dashboard', label: '概览' },
    { id: 'places', label: '调查点' },
    { id: 'records', label: '词条记录' },
    { id: 'concepts', label: '概念' },
    { id: 'sources', label: '来源' },
    { id: 'historical-features', label: '历史要素' },
    { id: 'historical-words', label: '历史词例' },
    { id: 'copy', label: '网站文案' },
    { id: 'audit', label: '变更记录' },
    { id: 'io', label: '导入导出' },
    { id: 'publish', label: '发布' }
  ];

  // ------------------------------------------------------------------ 工具

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (key) {
      var value = attrs[key];
      if (value === null || value === undefined || value === false) return;
      if (key === 'class') node.className = value;
      else if (key === 'text') node.textContent = value;
      else if (key.slice(0, 2) === 'on') node.addEventListener(key.slice(2), value);
      else if (key === 'value') node.value = value;
      else if (key === 'checked') node.checked = !!value;
      else if (key === 'disabled') node.disabled = !!value;
      else node.setAttribute(key, value);
    });
    (children || []).forEach(function (child) {
      if (child === null || child === undefined || child === false) return;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    });
    return node;
  }

  function clear(node) {
    while (node.firstChild) node.removeChild(node.firstChild);
    return node;
  }

  var toastTimer = null;
  function toast(message, isError) {
    var box = document.getElementById('toast');
    box.textContent = message;
    box.className = 'toast' + (isError ? ' error' : '');
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { box.hidden = true; }, 3600);
  }

  function formatValue(value) {
    if (value === null || value === undefined) return '';
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }

  function fieldOf(resource, name) {
    return (resource.fields || []).filter(function (f) { return f.name === name; })[0];
  }

  // ------------------------------------------------------------------ 登录

  function showLogin(message) {
    document.getElementById('app').hidden = true;
    document.getElementById('login').hidden = false;
    var error = document.getElementById('login-error');
    error.textContent = message || '';
    error.hidden = !message;
  }

  function showApp() {
    document.getElementById('login').hidden = true;
    document.getElementById('app').hidden = false;
  }

  document.getElementById('login-form').addEventListener('submit', async function (event) {
    event.preventDefault();
    var form = event.target;
    try {
      await API.post('/api/auth/login', {
        username: form.username.value.trim(),
        password: form.password.value
      });
      form.reset();
      await boot();
    } catch (err) {
      showLogin(err.message);
    }
  });

  document.getElementById('logout').addEventListener('click', async function () {
    try { await API.post('/api/auth/logout', {}); } catch (err) { /* 已失效 */ }
    state.user = null;
    showLogin('');
  });

  // ------------------------------------------------------------------ 导航

  function renderNav() {
    var nav = clear(document.getElementById('nav'));
    TABS.forEach(function (tab) {
      nav.appendChild(el('button', {
        class: state.view === tab.id ? 'active' : '',
        text: tab.label,
        onclick: function () { go(tab.id); }
      }));
    });
  }

  function go(view) {
    state.view = view;
    renderNav();
    var main = clear(document.getElementById('main'));
    if (view === 'dashboard') return renderDashboard(main);
    if (view === 'copy') return renderCopy(main);
    if (view === 'audit') return renderAudit(main);
    if (view === 'io') return renderIO(main);
    if (view === 'publish') return renderPublish(main);
    return renderResource(main, view);
  }

  // ------------------------------------------------------------------ 概览

  async function renderDashboard(main) {
    main.appendChild(el('div', { class: 'card' }, [el('h2', { text: '数据概览' })]));
    var box = el('div', { class: 'stats' });
    main.appendChild(box);
    var recent = el('div', { class: 'card' }, [el('h2', { text: '最近变更' })]);
    main.appendChild(recent);

    try {
      var stats = await API.get('/api/stats');
      Object.keys(stats.counts).forEach(function (key) {
        var label = state.resources[key] ? state.resources[key].label : (key === 'copy' ? '文案条目' : key);
        box.appendChild(el('div', { class: 'stat' }, [
          el('div', { class: 'value', text: String(stats.counts[key]) }),
          el('div', { class: 'label', text: label })
        ]));
      });
      recent.appendChild(el('p', { class: 'muted', text: '数据版本 ' + stats.dataVersion + '，发布目录 ' + stats.publishDir }));
      recent.appendChild(buildAuditTable(stats.recentChanges || []));
    } catch (err) {
      main.appendChild(el('p', { class: 'error', text: err.message }));
    }
  }

  // ------------------------------------------------------------------ 资源列表

  function buildAuditTable(items) {
    var body = el('tbody');
    items.forEach(function (item) {
      body.appendChild(el('tr', null, [
        el('td', { text: (item.ts || '').replace('T', ' ').slice(0, 19) }),
        el('td', { text: item.actor || '' }),
        el('td', { text: item.action || '' }),
        el('td', { text: item.entity || '' }),
        el('td', { text: item.entityId || '' }),
        el('td', { text: item.summary || '' }),
        el('td', null, [el('div', { class: 'cell', text: formatValue(item.changes) })])
      ]));
    });
    return el('div', { class: 'table-wrap' }, [
      el('table', null, [
        el('thead', null, [el('tr', null, ['时间', '操作人', '动作', '对象', '编号', '说明', '变更'].map(function (h) {
          return el('th', { text: h });
        }))]),
        body
      ])
    ]);
  }

  async function renderResource(main, name) {
    var resource = state.resources[name];
    if (!resource) {
      main.appendChild(el('p', { class: 'error', text: '未知资源 ' + name }));
      return;
    }
    state.list = { q: '', filters: {}, limit: 50, offset: 0, total: 0, items: [] };

    var card = el('div', { class: 'card' });
    card.appendChild(el('h2', { text: resource.label }));
    if (resource.note) card.appendChild(el('p', { class: 'muted', text: resource.note }));

    var toolbar = el('div', { class: 'toolbar' });
    var searchable = resource.fields.filter(function (f) { return f.searchable; });
    var filterable = resource.fields.filter(function (f) { return f.filterable; });
    var searchInput = el('input', { placeholder: '搜索：' + searchable.map(function (f) { return f.label; }).join('、') });
    toolbar.appendChild(el('label', null, ['搜索', searchInput]));

    var filterInputs = {};
    filterable.slice(0, 4).forEach(function (field) {
      var input = el('input', { placeholder: '精确匹配' });
      filterInputs[field.name] = input;
      toolbar.appendChild(el('label', null, [field.label, input]));
    });

    var runButton = el('button', { class: 'primary', text: '查询', onclick: function () { reload(0); } });
    toolbar.appendChild(runButton);
    toolbar.appendChild(el('div', { class: 'spacer' }));
    toolbar.appendChild(el('button', { text: '新增', onclick: function () { openForm(resource, null, reload); } }));
    toolbar.appendChild(el('button', { text: '导出 JSON', onclick: function () { exportResource(name, 'json'); } }));
    toolbar.appendChild(el('button', { text: '导出 CSV', onclick: function () { exportResource(name, 'csv'); } }));
    card.appendChild(toolbar);

    var tableBox = el('div');
    card.appendChild(tableBox);
    var pager = el('div', { class: 'pager' });
    card.appendChild(pager);
    main.appendChild(card);

    searchInput.addEventListener('keydown', function (event) { if (event.key === 'Enter') reload(0); });
    Object.keys(filterInputs).forEach(function (key) {
      filterInputs[key].addEventListener('keydown', function (event) { if (event.key === 'Enter') reload(0); });
    });

    function collect() {
      var filters = {};
      Object.keys(filterInputs).forEach(function (key) {
        var value = filterInputs[key].value.trim();
        if (value) filters[key] = value;
      });
      state.list.q = searchInput.value.trim();
      state.list.filters = filters;
    }

    function reload(offset) {
      collect();
      state.list.offset = offset || 0;
      load();
    }

    async function load() {
      try {
        var params = { q: state.list.q, limit: state.list.limit, offset: state.list.offset };
        Object.keys(state.list.filters).forEach(function (key) { params[key] = state.list.filters[key]; });
        var data = await API.get('/api/' + name, params);
        state.list.items = data.items;
        state.list.total = data.total;
        renderTable(tableBox, resource, data.items, function () { load(); });
        renderPager(pager, state.list, reload);
      } catch (err) {
        toast(err.message, true);
      }
    }

    load();
  }

  function renderTable(box, resource, items, reload) {
    clear(box);
    var columns = COLUMNS[resource.name] || resource.fields.filter(function (f) {
      return !f.readonly && f.name !== 'extra';
    }).slice(0, 8).map(function (f) { return f.name; });

    var head = el('tr');
    columns.forEach(function (name) {
      var field = fieldOf(resource, name);
      head.appendChild(el('th', { text: field ? field.label : name }));
    });
    head.appendChild(el('th', { text: '操作' }));

    var body = el('tbody');
    items.forEach(function (item) {
      var row = el('tr');
      columns.forEach(function (name) {
        row.appendChild(el('td', null, [el('div', { class: 'cell', text: formatValue(item[name]) })]));
      });
      row.appendChild(el('td', { class: 'actions' }, [
        el('button', { class: 'ghost', text: '编辑', onclick: function () { openForm(resource, item, reload); } }),
        el('button', { class: 'ghost danger', text: '删除', onclick: function () { removeItem(resource, item, reload); } })
      ]));
      body.appendChild(row);
    });

    box.appendChild(el('div', { class: 'table-wrap' }, [
      el('table', null, [el('thead', null, [head]), body])
    ]));
    if (!items.length) {
      box.appendChild(el('p', { class: 'muted', text: '没有符合条件的记录' }));
    }
  }

  function renderPager(pager, list, reload) {
    clear(pager);
    var from = list.total ? list.offset + 1 : 0;
    var to = Math.min(list.offset + list.limit, list.total);
    pager.appendChild(el('span', { class: 'muted', text: '第 ' + from + '–' + to + ' 条，共 ' + list.total + ' 条' }));
    pager.appendChild(el('div', { class: 'spacer' }));
    pager.appendChild(el('button', {
      text: '上一页',
      disabled: list.offset <= 0,
      onclick: function () { reload(Math.max(0, list.offset - list.limit)); }
    }));
    pager.appendChild(el('button', {
      text: '下一页',
      disabled: list.offset + list.limit >= list.total,
      onclick: function () { reload(list.offset + list.limit); }
    }));
  }

  async function removeItem(resource, item, done) {
    if (!window.confirm('确认删除 ' + resource.label + ' ' + item.id + '？')) return;
    try {
      await API.del('/api/' + resource.name + '/' + encodeURIComponent(item.id));
      toast('已删除 ' + item.id);
      done();
    } catch (err) {
      toast(err.message, true);
    }
  }

  function exportResource(name, format) {
    API.download('/api/export/' + name, { format: format }).catch(function (err) {
      toast(err.message, true);
    });
  }

  // ------------------------------------------------------------------ 表单弹窗

  var modalState = null;

  function openForm(resource, item, done) {
    var editing = !!item;
    modalState = { resource: resource, item: item, done: done, inputs: {} };
    document.getElementById('modal-title').textContent = (editing ? '编辑' : '新增') + resource.label;
    var form = clear(document.getElementById('modal-form'));

    resource.fields.forEach(function (field) {
      if (field.readonly && field.name !== 'id') return;
      if (field.name === 'extra' && editing && !item.extra) { /* 仍然显示 */ }
      var value = editing ? item[field.name] : (field.type === 'list' ? [] : (field.type === 'json' ? {} : ''));
      var input;
      if (field.type === 'bool') {
        input = el('input', { type: 'checkbox', checked: !!value });
      } else if (field.type === 'list' || field.type === 'json') {
        input = el('textarea', { text: JSON.stringify(value === undefined ? (field.type === 'list' ? [] : {}) : value, null, 2) });
      } else if (field.type === 'int' || field.type === 'float') {
        input = el('input', { type: 'number', step: field.type === 'int' ? '1' : 'any', value: value === null || value === undefined ? '' : value });
      } else {
        input = el('input', { value: value === null || value === undefined ? '' : value });
      }
      if (field.name === 'id' && editing) input.disabled = true;
      modalState.inputs[field.name] = { field: field, input: input };

      var wrapper = el('label', { class: 'field' }, [
        el('span', { text: field.label + (field.required ? ' *' : '') }),
        input
      ]);
      if (field.help) wrapper.appendChild(el('small', { text: field.help }));
      form.appendChild(wrapper);
    });

    document.getElementById('modal').hidden = false;
  }

  function closeModal() {
    document.getElementById('modal').hidden = true;
    modalState = null;
  }

  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-cancel').addEventListener('click', closeModal);

  document.getElementById('modal-save').addEventListener('click', async function () {
    if (!modalState) return;
    if (modalState.custom) {
      try {
        await modalState.custom();
        closeModal();
      } catch (err) {
        toast(err.message, true);
      }
      return;
    }
    var resource = modalState.resource;
    var payload = {};
    try {
      Object.keys(modalState.inputs).forEach(function (name) {
        var entry = modalState.inputs[name];
        var field = entry.field;
        var input = entry.input;
        if (field.type === 'bool') { payload[name] = input.checked; return; }
        var raw = input.value;
        if (field.type === 'list' || field.type === 'json') {
          var text = raw.trim();
          payload[name] = text ? JSON.parse(text) : (field.type === 'list' ? [] : {});
          return;
        }
        payload[name] = raw;
      });
    } catch (err) {
      toast('JSON 格式有误：' + err.message, true);
      return;
    }

    try {
      if (modalState.item) {
        await API.put('/api/' + resource.name + '/' + encodeURIComponent(modalState.item.id), payload);
        toast('已保存');
      } else {
        await API.post('/api/' + resource.name, payload);
        toast('已新增');
      }
      var done = modalState.done;
      closeModal();
      if (done) done();
    } catch (err) {
      toast(err.message, true);
    }
  });

  // ------------------------------------------------------------------ 网站文案

  async function renderCopy(main) {
    var card = el('div', { class: 'card' });
    card.appendChild(el('h2', { text: '网站文案' }));
    card.appendChild(el('p', { class: 'muted', text: '按点路径逐条保存，导出时还原为 data/site-copy.json 的嵌套结构。数组与对象按 JSON 编辑。' }));

    var toolbar = el('div', { class: 'toolbar' });
    var sectionSelect = el('select');
    var searchInput = el('input', { placeholder: '搜索键或内容' });
    toolbar.appendChild(el('label', null, ['分区', sectionSelect]));
    toolbar.appendChild(el('label', null, ['搜索', searchInput]));
    toolbar.appendChild(el('button', { class: 'primary', text: '查询', onclick: function () { load(); } }));
    toolbar.appendChild(el('div', { class: 'spacer' }));
    toolbar.appendChild(el('button', { text: '新增文案', onclick: function () { openNewCopy(load); } }));
    toolbar.appendChild(el('button', { text: '整份 JSON', onclick: openCopyDocument }));
    card.appendChild(toolbar);

    var listBox = el('div', { class: 'copy-grid' });
    card.appendChild(listBox);
    main.appendChild(card);

    async function load() {
      try {
        var data = await API.get('/api/copy', { section: sectionSelect.value, q: searchInput.value.trim() });
        state.copy.items = data.items;
        state.copy.sections = data.sections;

        var current = sectionSelect.value;
        clear(sectionSelect);
        sectionSelect.appendChild(el('option', { value: '', text: '全部分区' }));
        data.sections.forEach(function (name) {
          sectionSelect.appendChild(el('option', { value: name, text: name }));
        });
        sectionSelect.value = current;

        clear(listBox);
        data.items.forEach(function (item) {
          var isText = item.valueType === 'string';
          var input = isText
            ? el('input', { value: item.value === null ? '' : String(item.value) })
            : el('textarea', { text: JSON.stringify(item.value, null, 2) });
          var desc = el('input', { value: item.description || '', placeholder: '说明（可选）' });
          var row = el('div', { class: 'copy-item' }, [
            el('header', null, [
              el('span', { class: 'key', text: item.key }),
              el('span', { class: 'muted', text: item.valueType }),
              el('div', { class: 'spacer' }),
              el('button', {
                class: 'primary',
                text: '保存',
                onclick: async function () {
                  var value;
                  try {
                    value = isText ? input.value : JSON.parse(input.value || 'null');
                  } catch (err) {
                    toast('JSON 格式有误：' + err.message, true);
                    return;
                  }
                  try {
                    await API.put('/api/copy/entries/' + encodeURIComponent(item.key), {
                      value: value,
                      description: desc.value
                    });
                    toast('已保存 ' + item.key);
                    load();
                  } catch (err) {
                    toast(err.message, true);
                  }
                }
              }),
              el('button', {
                class: 'ghost danger',
                text: '删除',
                onclick: async function () {
                  if (!window.confirm('删除文案 ' + item.key + '？')) return;
                  try {
                    await API.del('/api/copy/entries/' + encodeURIComponent(item.key));
                    toast('已删除');
                    load();
                  } catch (err) {
                    toast(err.message, true);
                  }
                }
              })
            ]),
            input,
            desc
          ]);
          listBox.appendChild(row);
        });
        if (!data.items.length) listBox.appendChild(el('p', { class: 'muted', text: '没有符合条件的文案' }));
      } catch (err) {
        toast(err.message, true);
      }
    }

    load();
  }

  function openNewCopy(done) {
    var keyInput = el('input', { placeholder: '例如 site.tagline 或 footer.note' });
    var typeSelect = el('select', null, [
      el('option', { value: 'string', text: '文本' }),
      el('option', { value: 'array', text: '数组（JSON）' }),
      el('option', { value: 'object', text: '对象（JSON）' })
    ]);
    var valueInput = el('textarea', { placeholder: '文本直接填写；数组与对象按 JSON 填写' });
    var descInput = el('input', { placeholder: '说明（可选）' });
    var form = clear(document.getElementById('modal-form'));
    form.appendChild(el('label', { class: 'field' }, [el('span', { text: '键 *' }), keyInput]));
    form.appendChild(el('label', { class: 'field' }, [el('span', { text: '类型' }), typeSelect]));
    form.appendChild(el('label', { class: 'field' }, [el('span', { text: '内容' }), valueInput]));
    form.appendChild(el('label', { class: 'field' }, [el('span', { text: '说明' }), descInput]));

    document.getElementById('modal-title').textContent = '新增文案';
    modalState = {
      custom: async function () {
        var key = keyInput.value.trim();
        if (!key) throw new Error('键不能为空');
        var value;
        if (typeSelect.value === 'string') value = valueInput.value;
        else value = JSON.parse(valueInput.value || (typeSelect.value === 'array' ? '[]' : '{}'));
        await API.post('/api/copy/entries', { key: key, value: value, description: descInput.value });
        toast('已新增 ' + key);
        done();
      }
    };
    document.getElementById('modal').hidden = false;
  }

  async function openCopyDocument() {
    try {
      var doc = await API.get('/api/copy/document');
      var textarea = el('textarea', { text: JSON.stringify(doc, null, 2) });
      textarea.style.minHeight = '360px';
      var form = clear(document.getElementById('modal-form'));
      form.appendChild(el('label', { class: 'field' }, [
        el('span', { text: '整份文案（保存即整体替换）' }),
        textarea
      ]));
      document.getElementById('modal-title').textContent = '整份文案 JSON';
      modalState = {
        custom: async function () {
          var parsed = JSON.parse(textarea.value);
          await API.put('/api/copy/document', parsed);
          toast('已整份替换');
        }
      };
      document.getElementById('modal').hidden = false;
    } catch (err) {
      toast(err.message, true);
    }
  }

  // ------------------------------------------------------------------ 变更记录

  async function renderAudit(main) {
    var card = el('div', { class: 'card' });
    card.appendChild(el('h2', { text: '变更记录' }));
    var toolbar = el('div', { class: 'toolbar' });
    var entityInput = el('input', { placeholder: '例如 records' });
    var actionInput = el('input', { placeholder: '例如 update' });
    var actorInput = el('input', { placeholder: '操作人' });
    var searchInput = el('input', { placeholder: '搜索说明或变更内容' });
    toolbar.appendChild(el('label', null, ['对象', entityInput]));
    toolbar.appendChild(el('label', null, ['动作', actionInput]));
    toolbar.appendChild(el('label', null, ['操作人', actorInput]));
    toolbar.appendChild(el('label', null, ['搜索', searchInput]));
    toolbar.appendChild(el('button', { class: 'primary', text: '查询', onclick: function () { reload(0); } }));
    card.appendChild(toolbar);

    var box = el('div');
    card.appendChild(box);
    var pager = el('div', { class: 'pager' });
    card.appendChild(pager);
    main.appendChild(card);

    function reload(offset) {
      state.audit.offset = offset || 0;
      load();
    }

    async function load() {
      try {
        var data = await API.get('/api/audit', {
          entity: entityInput.value.trim(),
          action: actionInput.value.trim(),
          actor: actorInput.value.trim(),
          q: searchInput.value.trim(),
          limit: state.audit.limit,
          offset: state.audit.offset
        });
        clear(box).appendChild(buildAuditTable(data.items));
        state.audit.total = data.total;
        renderPager(pager, { total: data.total, limit: state.audit.limit, offset: state.audit.offset }, reload);
      } catch (err) {
        toast(err.message, true);
      }
    }

    load();
  }

  // ------------------------------------------------------------------ 导入导出

  function renderIO(main) {
    var card = el('div', { class: 'card' });
    card.appendChild(el('h2', { text: '导入导出' }));

    var names = state.order;
    var exportSelect = el('select', null, names.map(function (name) {
      return el('option', { value: name, text: state.resources[name].label });
    }));
    card.appendChild(el('h3', { text: '导出' }));
    card.appendChild(el('div', { class: 'toolbar' }, [
      el('label', null, ['资源', exportSelect]),
      el('button', { text: '导出 JSON', onclick: function () { exportResource(exportSelect.value, 'json'); } }),
      el('button', { text: '导出 CSV', onclick: function () { exportResource(exportSelect.value, 'csv'); } }),
      el('button', { text: '导出整包 JSON', onclick: function () { API.download('/api/export/bundle').catch(function (e) { toast(e.message, true); }); } })
    ]));

    card.appendChild(el('h3', { text: '导入' }));
    var importSelect = el('select', null, names.map(function (name) {
      return el('option', { value: name, text: state.resources[name].label });
    }));
    var formatSelect = el('select', null, [
      el('option', { value: 'json', text: 'JSON' }),
      el('option', { value: 'csv', text: 'CSV' })
    ]);
    var modeSelect = el('select', null, [
      el('option', { value: 'upsert', text: '有则更新，无则新增' }),
      el('option', { value: 'replace', text: '整体替换（先清空该资源）' })
    ]);
    var dryRun = el('input', { type: 'checkbox' });
    var fileInput = el('input', { type: 'file', accept: '.json,.csv,application/json,text/csv' });
    var resultBox = el('pre', { class: 'preview', text: '选择文件后点击「开始导入」' });

    card.appendChild(el('div', { class: 'toolbar' }, [
      el('label', null, ['资源', importSelect]),
      el('label', null, ['格式', formatSelect]),
      el('label', null, ['方式', modeSelect]),
      el('label', null, ['先演练不落库', dryRun]),
      el('label', null, ['文件', fileInput]),
      el('button', {
        class: 'primary',
        text: '开始导入',
        onclick: async function () {
          var file = fileInput.files[0];
          if (!file) { toast('请选择文件', true); return; }
          try {
            var data = await API.upload('/api/import/' + importSelect.value, {
              format: formatSelect.value,
              mode: modeSelect.value,
              dry_run: dryRun.checked ? 'true' : 'false'
            }, file);
            resultBox.textContent = JSON.stringify(data, null, 2);
            toast(dryRun.checked ? '演练完成' : '导入完成');
          } catch (err) {
            resultBox.textContent = err.message;
            toast(err.message, true);
          }
        }
      })
    ]));
    card.appendChild(resultBox);
    main.appendChild(card);
  }

  // ------------------------------------------------------------------ 发布

  async function renderPublish(main) {
    var card = el('div', { class: 'card' });
    card.appendChild(el('h2', { text: '发布到仓库' }));
    card.appendChild(el('p', { class: 'muted', text: '把当前数据导出成仓库形态的 JSON。默认写入发布目录，已存在的文件不改写；需要覆盖时勾选「允许覆盖」。' }));

    var statusBox = el('div');
    card.appendChild(statusBox);

    var targets = ['survey-corpus', 'historical-atlas', 'historical-lexicon', 'site-copy', 'site-config'];
    var targetLabels = {
      'survey-corpus': 'survey-corpus.json（近现代语料）',
      'historical-atlas': 'historical-atlas.json（历史要素）',
      'historical-lexicon': 'historical-lexicon.json（历史词例，仓库已有）',
      'site-copy': 'site-copy.json（网站文案，工单 T3 维护）',
      'site-config': 'site-config.js（站点接口地址）'
    };
    var checks = {};
    var list = el('div', { class: 'checkbox-list' });
    targets.forEach(function (name) {
      var box = el('input', { type: 'checkbox', checked: name !== 'historical-lexicon' && name !== 'site-copy' });
      checks[name] = box;
      list.appendChild(el('label', null, [box, targetLabels[name]]));
    });
    card.appendChild(el('h3', { text: '发布内容' }));
    card.appendChild(list);

    var overwrite = el('input', { type: 'checkbox' });
    var dryRun = el('input', { type: 'checkbox' });
    var outputDir = el('input', { placeholder: '留空使用默认发布目录' });
    var commitBox = el('input', { type: 'checkbox' });
    var message = el('input', { placeholder: '提交说明（可选）' });
    card.appendChild(el('div', { class: 'toolbar' }, [
      el('label', null, ['允许覆盖已有文件', overwrite]),
      el('label', null, ['只演练不写文件', dryRun]),
      el('label', null, ['输出目录', outputDir])
    ]));
    card.appendChild(el('h3', { text: '可选：提交到 GitHub' }));
    card.appendChild(el('div', { class: 'toolbar' }, [
      el('label', null, ['通过 GitHub API 提交', commitBox]),
      el('label', null, ['提交说明', message])
    ]));

    var resultBox = el('pre', { class: 'preview', text: '点击「预览」查看将写出的文件' });
    card.appendChild(el('div', { class: 'toolbar' }, [
      el('button', {
        text: '预览',
        onclick: async function () {
          try {
            var data = await API.post('/api/publish/preview', { targets: selected() });
            resultBox.textContent = data.files.map(function (f) {
              return f.name + '（' + f.bytes + ' 字节，已存在：' + (f.exists ? '是' : '否') + '）\n' + f.preview.slice(0, 800) + '\n';
            }).join('\n');
          } catch (err) {
            toast(err.message, true);
          }
        }
      }),
      el('button', {
        class: 'primary',
        text: '发布',
        onclick: async function () {
          if (!window.confirm('确认按当前设置发布？')) return;
          try {
            var data = await API.post('/api/publish', {
              targets: selected(),
              outputDir: outputDir.value.trim() || null,
              overwrite: overwrite.checked,
              dryRun: dryRun.checked,
              github: { commit: commitBox.checked, message: message.value.trim(), dryRun: true }
            });
            resultBox.textContent = JSON.stringify(data, null, 2);
            toast('发布完成');
          } catch (err) {
            toast(err.message, true);
          }
        }
      })
    ]));
    card.appendChild(resultBox);
    main.appendChild(card);

    function selected() {
      return targets.filter(function (name) { return checks[name].checked; });
    }

    try {
      var status = await API.get('/api/publish/status');
      statusBox.appendChild(el('p', { class: 'muted', text: '默认输出目录：' + status.outputDir }));
      statusBox.appendChild(el('p', { class: 'muted', text: '仓库数据目录：' + status.dataDir }));
      statusBox.appendChild(el('p', { class: 'muted', text: 'GitHub 提交：' + (status.github.configured ? '已配置 ' + status.github.repo + '@' + status.github.branch : '未配置令牌，勾选后只做演练') }));
    } catch (err) {
      statusBox.appendChild(el('p', { class: 'error', text: err.message }));
    }
  }

  // ------------------------------------------------------------------ 启动

  async function boot() {
    try {
      var me = await API.get('/api/auth/me');
      state.user = me;
      var meta = await API.get('/api/meta/resources');
      state.resources = {};
      state.order = [];
      meta.resources.forEach(function (resource) {
        state.resources[resource.name] = resource;
        state.order.push(resource.name);
      });
      document.getElementById('who').textContent = me.username;
      showApp();
      go(state.view);
    } catch (err) {
      showLogin('');
    }
  }

  window.App = {
    onUnauthorized: function () {
      state.user = null;
      showLogin('登录已失效，请重新登录');
    },
    go: go
  };

  boot();
})();
