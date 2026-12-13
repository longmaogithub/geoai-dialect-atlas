# 方言地图后台服务（语料库与文案管理）
# 构建上下文为仓库根目录：docker build -f server/Dockerfile -t atlas-admin .
FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    ATLAS_ENV=production \
    ATLAS_DB_PATH=/data/atlas.sqlite3 \
    ATLAS_REPO_ROOT=/srv/atlas \
    ATLAS_PUBLISH_DIR=/data/publish

WORKDIR /srv/atlas

# 仓库里的 data/ 只在初始化与发布时读取，先整体复制进来
COPY data/ /srv/atlas/data/
COPY server/ /srv/atlas/server/

RUN pip install --no-cache-dir -r server/requirements.txt \
    && mkdir -p /data/publish

VOLUME ["/data"]
EXPOSE 8000

WORKDIR /srv/atlas/server

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD python -c "import urllib.request,sys; sys.exit(0 if urllib.request.urlopen('http://127.0.0.1:8000/api/health', timeout=4).status == 200 else 1)"

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
