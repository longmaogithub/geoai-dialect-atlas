"""FastAPI 入口：装配路由、公开接口跨域头与管理界面静态文件。"""

from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from fastapi import Depends, FastAPI, Request, Response
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles

from . import audit, repository
from .bootstrap import auto_seed, ensure_admin
from .config import get_settings
from .db import ensure_database, get_data_version, session
from .deps import Admin, get_conn, require_admin
from .resources import RESOURCES, describe
from .routers import auth, copy, io, public, publish
from .routers.audit import router as audit_router
from .routers.crud import build_routers

logger = logging.getLogger("atlas")
PUBLIC_DIR = Path(__file__).resolve().parent.parent / "public"


@asynccontextmanager
async def lifespan(app: FastAPI):
    settings = get_settings()
    logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
    ensure_database()
    with session() as conn:
        admin_result = ensure_admin(conn, settings)
        seed_result = auto_seed(conn, settings)
    if admin_result.get("created"):
        logger.info("已创建初始管理员 %s", admin_result.get("username"))
    elif admin_result.get("reason"):
        logger.warning("初始管理员：%s", admin_result["reason"])
    if seed_result:
        logger.info("已从仓库导入初始数据：%s", seed_result)
    if settings.secret_key_ephemeral:
        logger.warning("未设置 ATLAS_SECRET_KEY，本次启动使用随机密钥，重启后登录状态会失效")
    yield


app = FastAPI(
    title="方言地图后台",
    description="语料库与网站文案管理后台（工单 T5）",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
)


@app.middleware("http")
async def public_cors(request: Request, call_next):
    settings = get_settings()
    is_public = request.url.path.startswith("/api/public")
    origin = request.headers.get("origin", "")
    allow_origin = ""
    if is_public and origin:
        if "*" in settings.cors_origins:
            allow_origin = "*"
        elif origin in settings.cors_origins:
            allow_origin = origin

    if is_public and request.method == "OPTIONS":
        headers = {
            "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
            "Access-Control-Allow-Headers": "If-None-Match, Content-Type",
            "Access-Control-Max-Age": "600",
        }
        if allow_origin:
            headers["Access-Control-Allow-Origin"] = allow_origin
            if allow_origin != "*":
                headers["Vary"] = "Origin"
        return Response(status_code=204, headers=headers)

    response: Response = await call_next(request)
    if is_public and allow_origin:
        response.headers["Access-Control-Allow-Origin"] = allow_origin
        response.headers["Access-Control-Allow-Methods"] = "GET, HEAD, OPTIONS"
        response.headers["Access-Control-Allow-Headers"] = "If-None-Match, Content-Type"
        if allow_origin != "*":
            response.headers["Vary"] = "Origin"
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "same-origin")
    if not is_public:
        response.headers.setdefault("X-Frame-Options", "DENY")
    return response


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "service": "atlas-admin"}


@app.get("/api/meta/resources")
def meta_resources(admin: Admin = Depends(require_admin)) -> dict:
    return {
        "resources": [describe(resource) for resource in RESOURCES.values()],
        "version": app.version,
    }


@app.get("/api/stats")
def stats(conn=Depends(get_conn), admin: Admin = Depends(require_admin)) -> dict:
    counts = {name: repository.count_rows(conn, resource.table) for name, resource in RESOURCES.items()}
    counts["copy"] = repository.count_rows(conn, "copy_entries")
    recent, _ = audit.list_entries(conn, limit=10, offset=0)
    settings = get_settings()
    return {
        "counts": counts,
        "dataVersion": get_data_version(conn),
        "recentChanges": recent,
        "publishDir": str(settings.publish_dir),
        "publicBaseUrl": settings.public_base_url,
        "githubConfigured": bool(settings.github_token and settings.github_repo),
    }


app.include_router(auth.router, prefix="/api/auth", tags=["auth"])
app.include_router(audit_router, prefix="/api/audit", tags=["audit"])
app.include_router(copy.router, prefix="/api/copy", tags=["copy"])
app.include_router(io.router, prefix="/api", tags=["import-export"])
app.include_router(publish.router, prefix="/api/publish", tags=["publish"])
app.include_router(public.router, prefix="/api/public", tags=["public"])
for name, router in build_routers():
    app.include_router(router, prefix=f"/api/{name}", tags=[name])

if PUBLIC_DIR.exists():
    app.mount("/", StaticFiles(directory=str(PUBLIC_DIR), html=True), name="admin")


@app.exception_handler(404)
async def not_found(request: Request, exc: Any) -> Response:
    if request.url.path.startswith("/api/"):
        return JSONResponse({"detail": "接口不存在"}, status_code=404)
    return JSONResponse({"detail": "页面不存在"}, status_code=404)
