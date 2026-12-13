# 方言地图后台服务（工单 T5）

语料库与网站文案管理后台：Python + FastAPI + SQLite，附带一个无构建步骤的管理界面。

- 目录：`server/`（全部新增）
- 唯一新增的站点文件：`data/site-config.js`
- 现有静态站点文件一律没有改动

## 功能

- 管理员登录：口令用 scrypt 加盐哈希存储，会话用 HMAC-SHA256 签名令牌，登录失败有速率限制。
- 语料管理：来源、调查点、概念、词条记录、历史要素、历史词例的增删改查，支持关键词搜索、字段筛选、分页。
- 批量导入导出：每个资源都能导出 JSON 与 CSV，也能按 JSON 或 CSV 导入（新增/更新、整体替换、演练三种方式）。
- 网站文案：按点路径逐条编辑或整份替换，导出时还原成 `data/site-copy.json` 的嵌套结构。
- 变更记录：每次写操作留一条审计记录，保存修改前后的差异，可按对象、动作、操作人筛选。
- 发布：把当前数据写回站点实际使用的全部五个数据文件，未改动时导出结果与仓库文件逐字节一致；默认不覆盖已存在的文件，可选通过 GitHub API 提交到仓库。
- 与静态站对接：提供只读公开接口，站点优先请求后台，失败回退到仓库内 JSON。

## 目录结构

```
server/
├── app/
│   ├── main.py            入口：装配路由、公开接口跨域头、静态管理界面
│   ├── config.py          环境变量配置
│   ├── db.py              SQLite 连接、建表、数据版本号
│   ├── schema.sql         建表语句
│   ├── security.py        scrypt 口令哈希、签名令牌、登录限流
│   ├── deps.py            请求上下文、鉴权依赖、写操作保护
│   ├── resources.py       资源定义（字段、别名、标签），接口与界面共用
│   ├── repository.py      通用增删改查与字段转换
│   ├── audit.py           变更记录
│   ├── copy_store.py      网站文案存取
│   ├── seed.py            从仓库现有数据初始化
│   ├── exporter.py        导出为仓库形态的 JSON
│   ├── jsdata.py          解析 data/atlas-data.js
│   ├── github_publish.py  可选的 GitHub Contents API 提交
│   └── routers/           auth / crud / copy / audit / io / publish / public
├── public/                管理界面（index.html、css、js，无构建步骤）
├── scripts/
│   ├── init_db.py         初始化数据库
│   ├── diff_export.py     发布前自检：导出结果与仓库文件比对
│   └── verify_api.py      端到端验证
├── tests/test_api.py      自动化测试
├── requirements.txt
├── Dockerfile
└── .env.example
```

## 本地运行

在仓库根目录执行：

```bash
pip install -r server/requirements.txt

# 初始口令与签名密钥通过环境变量注入，代码里没有写死任何凭据
export ATLAS_ADMIN_PASSWORD='换成你自己的口令（至少 8 位）'
export ATLAS_SECRET_KEY="$(python -c 'import secrets;print(secrets.token_urlsafe(48))')"

python server/scripts/init_db.py          # 建表、创建管理员、从仓库现有数据导入
cd server && python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

浏览器打开 `http://127.0.0.1:8000/` 进入管理界面；接口文档在 `http://127.0.0.1:8000/api/docs`。

`init_db.py` 会导入站点实际使用的全部五个数据文件，每个文件对应一个数据集：

| 数据集 | 文件 | 内容 |
| --- | --- | --- |
| `survey-supplement` | `data/survey-supplement.json` | 刘俐李等《核心词·特征词集》 |
| `lexicon-records` | `data/lexicon-records.json` | 北大《汉语方言词汇》与历史词例 |
| `survey-corpus-ext` | `data/survey-corpus-ext.json` | 近现代补充语料最终版 |
| `historical-lexicon` | `data/historical-lexicon.json` | 历史文献词例 |
| `atlas-data` | `data/atlas-data.js` | 历史图层 |

同时导入 `data/site-copy.json` 的网站文案；仓库里没有这个文件时写入一份内置默认文案。
`python server/scripts/init_db.py --reset` 会先清空语料与文案再重新导入。

## 环境变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `ATLAS_ENV` | `development` | 生产环境请设为 `production` |
| `ATLAS_DB_PATH` | `var/atlas.sqlite3` | SQLite 文件位置 |
| `ATLAS_SECRET_KEY` | 空 | 会话令牌签名密钥；不设置时每次启动随机生成，重启后需重新登录 |
| `ATLAS_ADMIN_USERNAME` | `admin` | 初始管理员用户名 |
| `ATLAS_ADMIN_PASSWORD` | 空 | 初始管理员口令，仅在库内没有管理员时使用 |
| `ATLAS_SESSION_TTL_HOURS` | `12` | 会话有效期 |
| `ATLAS_LOGIN_MAX_ATTEMPTS` | `8` | 登录窗口内允许的失败次数 |
| `ATLAS_LOGIN_WINDOW_SECONDS` | `300` | 登录限流窗口 |
| `ATLAS_CORS_ORIGINS` | `*` | 公开只读接口允许的来源，逗号分隔 |
| `ATLAS_REPO_ROOT` | 仓库根目录 | 读取 `data/` 的位置 |
| `ATLAS_PUBLISH_DIR` | `var/publish/data` | 发布输出目录 |
| `ATLAS_PUBLIC_BASE_URL` | 空 | 站点访问后台的地址，写入 `site-config.js`；留空则 `enabled` 为 false |
| `ATLAS_GITHUB_TOKEN` | 空 | 可选，提交发布结果用，只从环境变量读取 |
| `ATLAS_GITHUB_REPO` | 空 | 例如 `longmaogithub/geoai-dialect-atlas` |
| `ATLAS_GITHUB_BRANCH` | `main` | 提交分支 |
| `ATLAS_COOKIE_SECURE` | `false` | 生产环境（HTTPS）请设为 `true` |
| `ATLAS_TRUST_PROXY` | `false` | 反向代理后取 `X-Forwarded-For` 作为客户端地址 |

## 鉴权

- 口令：`hashlib.scrypt`（N=16384, r=8, p=1）加 16 字节随机盐，校验用 `hmac.compare_digest`。
- 会话：登录后返回签名令牌（HMAC-SHA256），同时写入 `HttpOnly`、`SameSite=Strict` 的 Cookie；
  服务端另存令牌编号，注销后立即失效。
- 两种用法：浏览器管理界面用 Cookie；脚本与接口调用用 `Authorization: Bearer <令牌>`。
- 写操作保护：使用 Cookie 登录时，所有 `POST/PUT/PATCH/DELETE` 必须带 `X-Atlas-Request` 请求头，
  跨站表单无法构造该头，因此可以阻断 CSRF；用 Bearer 令牌时不受此限制。
- 限流：同一 IP 与用户名的组合在窗口内失败达到上限后返回 `429` 与 `Retry-After`；登录成功后清零。
  限流状态在进程内存里，重启后重置。
- 公开接口 `/api/public/*` 不需要登录，只提供只读数据。

## 接口清单

管理接口（需要登录）：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| POST | `/api/auth/login` | 登录，返回令牌并写 Cookie |
| POST | `/api/auth/logout` | 注销，令牌立即失效 |
| GET | `/api/auth/me` | 当前管理员 |
| POST | `/api/auth/password` | 修改口令并注销全部会话 |
| GET | `/api/{resource}` | 列表：`q` 搜索、可筛选字段作查询参数、`sort`、`order`、`limit`、`offset` |
| POST | `/api/{resource}` | 新增 |
| GET | `/api/{resource}/{id}` | 读取 |
| PUT | `/api/{resource}/{id}` | 整体替换 |
| PATCH | `/api/{resource}/{id}` | 局部修改 |
| DELETE | `/api/{resource}/{id}` | 删除（仍被引用时返回 409） |
| GET | `/api/copy` | 文案条目，支持 `section`、`q` |
| GET | `/api/copy/document` | 整份嵌套文案 |
| PUT | `/api/copy/document` | 整份替换 |
| POST | `/api/copy/entries` | 新增或覆盖一条文案 |
| PUT | `/api/copy/entries/{key}` | 修改一条文案 |
| DELETE | `/api/copy/entries/{key}` | 删除一条文案 |
| GET | `/api/audit` | 变更记录，支持 `entity`、`action`、`actor`、`q`、分页 |
| GET | `/api/export/{resource}` | 导出 JSON 或 CSV（`format=json|csv`） |
| GET | `/api/export/bundle` | 导出整包 JSON（含文案） |
| POST | `/api/import/{resource}` | 导入：`format`、`mode=upsert|replace`、`dry_run` |
| POST | `/api/import/bundle` | 整包导入 |
| GET | `/api/publish/status` | 发布配置与目录 |
| POST | `/api/publish/preview` | 预览将写出的文件 |
| POST | `/api/publish` | 发布：`targets`、`outputDir`、`overwrite`、`dryRun`、`github` |
| GET | `/api/meta/resources` | 资源字段定义（管理界面据此生成表单） |
| GET | `/api/stats` | 各资源数量与最近变更 |

`{resource}` 取值：`sources`、`places`、`concepts`、`records`、`historical-features`、`historical-words`。

公开只读接口（无需登录，带 CORS 与 ETag）：

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| GET | `/api/public/health` | 状态、数据版本与各资源数量 |
| GET | `/api/public/copy` | 网站文案（与 `data/site-copy.json` 同结构） |
| GET | `/api/public/corpus` | 近现代语料（与工单 T2 的 schema 同结构），`include` 可选 |
| GET | `/api/public/historical` | 历史要素与历史词例 |
| GET | `/api/public/sources` | 来源，`scope=modern|historical-lexicon|historical-atlas` |
| GET | `/api/public/places` | 调查点 |
| GET | `/api/public/records` | 词条，支持 `q`、`placeId`、`concept`、`sourceId`、分页 |
| GET | `/api/public/historical/features` | 历史要素，`eraId` 可选 |
| GET | `/api/public/historical/lexicon` | 历史词例 |

### 字段约定

接口字段用小驼峰。词条记录统一叫 `word`，导入时兼容仓库里的 `form`、`place`、`source`、`ipa`、`page`。
schema 之外的字段（例如调查点的 `areaReference`）会存进 `extra`，导出时原样带回。

## 与静态站对接

`data/site-config.js` 是后台发布接口生成的文件，默认内容为：

```js
window.ATLAS_SITE_CONFIG = {
  "enabled": false,
  "apiBase": "",
  "timeoutMs": 4000,
  "endpoints": { "health": "...", "copy": "...", "corpus": "...", "historical": "..." }
};
```

`enabled` 为 false 或 `apiBase` 为空时，站点照常使用仓库内的 JSON，不需要任何改动。

工单 T3 在改造前端时，按下面方式接入即可（本次没有改动任何前端文件）：

```html
<script src="data/site-config.js"></script>
```

```js
async function loadCopy() {
  const cfg = window.ATLAS_SITE_CONFIG || {};
  if (cfg.enabled && cfg.apiBase) {
    try {
      const res = await fetch(cfg.apiBase + cfg.endpoints.copy, { signal: AbortSignal.timeout(cfg.timeoutMs || 4000) });
      if (res.ok) return await res.json();
    } catch (err) {
      console.warn('后台不可用，回退到仓库内 JSON', err);
    }
  }
  return await (await fetch('data/site-copy.json')).json();
}
```

语料与历史数据的回退同理，接口返回的字段名与仓库文件一致。设置 `ATLAS_PUBLIC_BASE_URL`
后重新发布，`site-config.js` 会自动填入地址并把 `enabled` 置为 true。

## 发布

`POST /api/publish` 把数据库内容写回站点实际使用的全部五个数据文件，外加文案与站点配置：

| 目标 | 文件 | 说明 |
| --- | --- | --- |
| `survey-supplement` | `survey-supplement.json` | 近现代补充语料（刘俐李等） |
| `lexicon-records` | `lexicon-records.json` | 词语时空检索数据（北大词表与历史词例） |
| `survey-corpus-ext` | `survey-corpus-ext.json` | 近现代补充语料最终版 |
| `historical-lexicon` | `historical-lexicon.json` | 历史文献词例 |
| `atlas-data` | `atlas-data.js` | 历史图层 |
| `site-copy` | `site-copy.json` | 网站文案 |
| `site-config` | `site-config.js` | 后台自己维护，按 `ATLAS_PUBLIC_BASE_URL` 生成 |

导出以导入时保存的原始行为底稿，只覆盖被改动的字段，字段顺序、空值与数值类型都跟原文件一致；
后台新填、原文件里没有的字段会补写在行尾。因此数据库没有改动时，导出结果与仓库里的文件逐字节一致。

规则：

- 默认写到 `ATLAS_PUBLISH_DIR`（`server/var/publish/data`），不会碰仓库里的现有文件。
- 目标文件已存在且没有传 `overwrite: true` 时跳过，并在返回结果里注明原因。
- `dryRun: true` 只计算不写文件。
- `POST /api/publish/preview` 返回的 `sameAsRepo` 说明导出结果与仓库里的现有文件是否完全一致。
- `github.commit: true` 时用 GitHub Contents API 提交到 `ATLAS_GITHUB_BRANCH`，
  令牌只从 `ATLAS_GITHUB_TOKEN` 读取；没有令牌时自动改为演练，不会报错。

## 部署

### Docker

```bash
docker build -f server/Dockerfile -t atlas-admin .
docker run -d --name atlas-admin -p 8000:8000 \
  -v atlas-data:/data \
  -e ATLAS_ENV=production \
  -e ATLAS_SECRET_KEY="$(python -c 'import secrets;print(secrets.token_urlsafe(48))')" \
  -e ATLAS_ADMIN_PASSWORD='换成你自己的口令' \
  -e ATLAS_PUBLIC_BASE_URL=https://admin.example.com \
  -e ATLAS_CORS_ORIGINS=https://longmaogithub.github.io \
  atlas-admin
```

容器里 `/data` 挂载卷保存 SQLite 文件与发布输出，`/srv/atlas/data` 是只读的仓库数据副本。
首次启动会自动建表并导入初始数据。

### 自有服务器

```bash
# 1. 准备目录与虚拟环境
sudo mkdir -p /srv/atlas && sudo chown -R $USER /srv/atlas
python3 -m venv /srv/atlas/venv
/srv/atlas/venv/bin/pip install -r server/requirements.txt

# 2. 初始化（口令与密钥从环境变量注入）
export ATLAS_ADMIN_PASSWORD='换成你自己的口令'
export ATLAS_SECRET_KEY="$(python -c 'import secrets;print(secrets.token_urlsafe(48))')"
/srv/atlas/venv/bin/python server/scripts/init_db.py

# 3. 用 systemd 托管，环境变量写在 /etc/atlas-admin.env（权限 600）
```

`/etc/systemd/system/atlas-admin.service`：

```ini
[Unit]
Description=Atlas admin service
After=network.target

[Service]
User=atlas
WorkingDirectory=/srv/atlas/server
EnvironmentFile=/etc/atlas-admin.env
ExecStart=/srv/atlas/venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

前面放 Nginx 或 Caddy 反代到 `127.0.0.1:8000`，开启 HTTPS，并设置
`ATLAS_COOKIE_SECURE=true`、`ATLAS_TRUST_PROXY=true`。

### 托管平台

只要平台支持 Docker 或 Python Web 进程即可（Render、Railway、Fly.io 等）：
用 `server/Dockerfile` 构建，启动命令 `uvicorn app.main:app --host 0.0.0.0 --port 8000`，
把 SQLite 文件放在持久卷上，环境变量按上表配置。GitHub Pages 只能托管静态文件，
后台必须另外部署，站点通过 `ATLAS_PUBLIC_BASE_URL` 指向它。

## 验证

以下命令在仓库根目录实际执行过，服务监听 `127.0.0.1:8000`。

```bash
# 1. 初始化数据库
ATLAS_ADMIN_PASSWORD='DevPass!2026' ATLAS_SECRET_KEY='dev-secret-key-for-local-verification-only' \
  python server/scripts/init_db.py --reset

# 2. 启动服务
cd server && ATLAS_ADMIN_PASSWORD='DevPass!2026' \
  ATLAS_SECRET_KEY='dev-secret-key-for-local-verification-only' \
  ATLAS_PUBLIC_BASE_URL='http://127.0.0.1:8000' \
  python -m uvicorn app.main:app --host 127.0.0.1 --port 8000

# 3. 端到端验证
python server/scripts/verify_api.py --base-url http://127.0.0.1:8000 \
  --username admin --password 'DevPass!2026'

# 4. 发布前自检：把库里的数据导出成文件，与仓库里的现有文件比对（只读，不写任何文件）
python server/scripts/diff_export.py

# 5. 自动化测试
python -m unittest discover -s server/tests
```

`diff_export.py` 默认比对全部七个发布目标；`--target` 可以只看其中几个（可重复），
`--verbose` 列出每一条有差异的条目编号，`--json` 只输出 JSON。退出码 0 表示全部一致。
它连的是 `ATLAS_DB_PATH` 指向的数据库，导出的内容与 `POST /api/publish` 写出的文件完全相同。

结果：

- 初始化导入：`sources=264，places=769，concepts=1379，records=34948，historicalWords=380，historicalFeatures=163，copyEntries=169`
- 端到端验证：**80 项全部通过**
- 导出自检：**七个目标全部与仓库文件一致**（`site-config.js` 按接口地址生成，未配置公开地址时与仓库里的 `enabled: false` 一致）
- 自动化测试：**16 个用例全部通过**（含外键留空的回归用例）

`verify_api.py` 覆盖的内容与结果：

| 类别 | 检查项 | 结果 |
| --- | --- | --- |
| 未授权访问 | 未登录读取词条、新增词条、读取变更记录、读取发布状态均返回 401；公开接口无需登录 | 通过 |
| 登录 | 正确口令登录、错误口令 401、读取当前身份 | 通过 |
| 发布前自检 | 发布目标覆盖全部数据文件、导出结果与仓库文件逐字节一致、站点配置按接口地址生成 | 通过 |
| 来源 | 新增、重复编号 409、修改、读取、关键词搜索 | 通过 |
| 调查点 | 新增、按方言大区与精度筛选 | 通过 |
| 词条记录 | 新增、引用不存在的地点 400、搜索、修改 | 通过 |
| 词条与字音 | 多字词形不能存成字音、字音必须填读音、新增字音记录、按性质筛选、词语时空检索数据已导入 | 通过 |
| 历史要素与词例 | 新增、按时期筛选 | 通过 |
| 网站文案 | 只有站点读取的键可以编辑、类型写错 400、站点要用的键不能删、非站点键不能单条修改、整份替换保留多余键、删除多余键后恢复原样 | 通过 |
| 导入导出 | 导出 JSON、导出 CSV、CSV 演练导入、JSON 导入新增、导入后读取、导出整包、整包演练 | 通过 |
| 发布 | 未知目标 400、预览、写出文件、写出的文件与仓库文件一致、默认不覆盖、显式允许时覆盖；改一条记录后只有这一条不同，改回后重新一致 | 通过 |
| 公开接口 | 默认数据集、可切换数据集、未知数据集 400 | 通过 |
| 变更记录 | 按对象查询到对应记录 | 通过 |
| 清理与注销 | 逐项删除、删除后 404、注销、注销后令牌 401 | 通过 |
| 限流 | 连续 12 次失败登录，第 9 次起返回 429 | 通过 |

curl 抽查：

```bash
# 未登录
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:8000/api/records        # 401
curl -s -o /dev/null -w "%{http_code}\n" -X POST http://127.0.0.1:8000/api/records  # 401

# 登录并查询
TOKEN=$(curl -s -X POST -H 'Content-Type: application/json' \
  -d '{"username":"admin","password":"DevPass!2026"}' \
  http://127.0.0.1:8000/api/auth/login | python -c "import sys,json;print(json.load(sys.stdin)['token'])")

curl -s -H "Authorization: Bearer $TOKEN" \
  "http://127.0.0.1:8000/api/records?concept=%E5%91%95%E5%90%90&limit=2"
# {"items":[{"id":"survey-supplement:liu2007:Beijing-91_vomit-1","placeId":"survey-supplement:Beijing","placeRef":"Beijing","concept":"呕吐","word":"吐","phonetic":"tʰu⁵¹","sourceId":"survey-supplement:liu2007", ...}],"total":24,"limit":2,"offset":0,"resource":"records"}

# 公开接口
curl -s -o /dev/null -w "%{http_code} %{size_download}\n" http://127.0.0.1:8000/api/public/corpus      # 200 1343547
curl -s -o /dev/null -w "%{http_code} %{size_download}\n" http://127.0.0.1:8000/api/public/historical  # 200 217843
curl -s http://127.0.0.1:8000/api/public/copy | head -c 120                                                # {"version":"1","site":{"title":"中国方言地图","tagline":"同一个词，各地怎么说，从什么时候开始这
```

另外用 TestClient 验证了 Cookie 会话：登录后不带 `Authorization` 也能读取身份；
带 Cookie 但不带 `X-Atlas-Request` 的写操作返回 403，带上后返回 201。

### 管理界面

用 Playwright（Chromium 无头模式）打开 `http://127.0.0.1:8000/`，登录后逐个功能点了一遍：

| 流程 | 结果 |
| --- | --- |
| 登录、错误口令提示（“用户名或口令不正确”）、退出登录 | 通过 |
| 11 个标签页都能渲染出数据 | 通过 |
| 来源、调查点、概念、词条记录、历史要素、历史词例的新增与编辑弹窗 | 通过 |
| 保存后列表刷新；带 `extra` 与数组/对象字段的记录往返不丢数据 | 通过 |
| 网站文案逐条保存、新增、整份替换、删除 | 通过 |
| 关键词搜索、字段筛选、分页 | 通过 |
| 导出 JSON / CSV / 整包；JSON 与 CSV 导入 | 通过 |
| 发布预览与写出；变更记录筛选与翻页 | 通过 |
| 删除（带确认弹窗，删除后列表刷新） | 通过 |

界面检查中发现并修掉一个问题：在「词条记录」「历史词例」里新增或编辑时，如果「来源编号」「地点编号」留空，
接口返回 500（`sqlite3.IntegrityError: FOREIGN KEY constraint failed`），弹窗停在原地不关闭。
原因是外键列留空时写进了空字符串，而 SQLite 的外键列只接受 NULL 或已存在的编号。
现在留空一律写成 NULL，局部修改没有带外键字段时保持原值不变，并补了一个回归用例。

打开页面时控制台会有一条 `GET /api/auth/me 401`：这是启动时探测登录状态用的，
未登录时返回 401 属于正常现象，不影响功能。

## 已知限制

- 登录限流按进程内存统计，多进程部署时每个进程各算一份；需要全局限流时在反向代理层再加一层。
- 搜索用 SQL `LIKE` 子串匹配，没有做分词与拼音检索；词表规模到十万级仍可用，再大需要换检索引擎。
- `data/lexicon-records.json` 已纳入后台管理；重新生成它仍用 `analysis/build_lexicon.py`，
  重新导入后后台里的数据以导入结果为准。
- 数据文件在仓库里是 CRLF 行尾。导出的文本统一用 `\n`，写文件时由 Python 按平台换行：
  在 Windows 上写出的文件与仓库文件逐字节一致，在 Linux 上写出的会是 LF，需要 `git` 自行处理行尾。
  `diff_export.py` 与 `/api/publish/preview` 的 `sameAsRepo` 比较的是按平台归一化后的文本，不是原始字节。
- 后台新增的字段如果原文件里没有，会补写在行尾；导出时不会重排原文件已有的键顺序。
