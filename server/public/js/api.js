/* 后台前端与后端通信的统一封装。
   登录后用同源 Cookie；所有写操作都带 X-Atlas-Request 头，后端据此阻断跨站提交。 */
(function (global) {
  'use strict';

  async function request(path, options) {
    const opts = Object.assign({ method: 'GET', credentials: 'same-origin' }, options || {});
    opts.headers = Object.assign({ 'X-Atlas-Request': '1' }, opts.headers || {});
    if (opts.body !== undefined && !(opts.body instanceof FormData)) {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(opts.body);
    }
    const response = await fetch(path, opts);
    const text = await response.text();
    let data = null;
    if (text) {
      try { data = JSON.parse(text); } catch (err) { data = text; }
    }
    if (response.status === 401) {
      if (global.App && typeof global.App.onUnauthorized === 'function') {
        global.App.onUnauthorized();
      }
      throw new Error((data && data.detail) || '需要登录');
    }
    if (!response.ok) {
      const detail = data && data.detail ? data.detail : response.statusText;
      throw new Error(typeof detail === 'string' ? detail : JSON.stringify(detail));
    }
    return data;
  }

  function query(params) {
    const search = new URLSearchParams();
    Object.keys(params || {}).forEach(function (key) {
      const value = params[key];
      if (value !== undefined && value !== null && value !== '') {
        search.set(key, value);
      }
    });
    const text = search.toString();
    return text ? '?' + text : '';
  }

  global.API = {
    request: request,
    query: query,
    get: function (path, params) { return request(path + query(params)); },
    post: function (path, body) { return request(path, { method: 'POST', body: body }); },
    put: function (path, body) { return request(path, { method: 'PUT', body: body }); },
    patch: function (path, body) { return request(path, { method: 'PATCH', body: body }); },
    del: function (path) { return request(path, { method: 'DELETE' }); },
    upload: function (path, params, file) {
      const form = new FormData();
      form.append('file', file);
      return request(path + query(params), { method: 'POST', body: form });
    },
    download: async function (path, params) {
      const response = await fetch(path + query(params), { credentials: 'same-origin' });
      if (!response.ok) {
        throw new Error('导出失败：' + response.status);
      }
      const blob = await response.blob();
      const disposition = response.headers.get('Content-Disposition') || '';
      const match = /filename="?([^";]+)"?/.exec(disposition);
      const name = match ? match[1] : 'export.txt';
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    }
  };
})(window);
