#!/usr/bin/env python
"""初始化数据库：建表、创建初始管理员、从仓库现有数据导入。

用法（在仓库根目录）：

    python server/scripts/init_db.py            # 建表 + 管理员 + 首次导入
    python server/scripts/init_db.py --reset    # 清空语料与文案后重新导入
    python server/scripts/init_db.py --no-seed  # 只建表和管理员

初始口令来自环境变量 ATLAS_ADMIN_PASSWORD，脚本里不写死任何口令。
"""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

SERVER_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(SERVER_DIR))

from app import bootstrap  # noqa: E402
from app.config import get_settings, reload_settings  # noqa: E402
from app.db import ensure_database, session  # noqa: E402
from app.seed import seed_from_repo  # noqa: E402


def main() -> int:
    parser = argparse.ArgumentParser(description="初始化方言地图后台数据库")
    parser.add_argument("--reset", action="store_true", help="清空语料与文案后重新导入")
    parser.add_argument("--no-seed", action="store_true", help="不从仓库导入数据")
    parser.add_argument("--repo-root", default="", help="仓库根目录，默认取配置里的 ATLAS_REPO_ROOT")
    parser.add_argument("--json", action="store_true", help="只输出 JSON，便于脚本处理")
    args = parser.parse_args()

    settings = reload_settings()
    ensure_database()

    result: dict = {"dbPath": str(settings.db_path)}
    with session() as conn:
        result["admin"] = bootstrap.ensure_admin(conn, settings)
        if not args.no_seed:
            result["seed"] = seed_from_repo(
                conn,
                repo_root=Path(args.repo_root).resolve() if args.repo_root else None,
                reset=args.reset,
            )
        else:
            result["seed"] = "已跳过"

    if args.json:
        print(json.dumps(result, ensure_ascii=False, indent=2))
    else:
        print(f"数据库：{result['dbPath']}")
        admin = result["admin"]
        print("管理员：" + (f"已创建 {admin['username']}" if admin.get("created") else admin.get("reason", "")))
        seed = result["seed"]
        if isinstance(seed, dict):
            print("导入文件：" + "、".join(seed.get("files", [])) or "无")
            counts = {k: v for k, v in seed.items() if isinstance(v, int)}
            print("导入数量：" + "，".join(f"{k}={v}" for k, v in counts.items()))
            for warning in seed.get("warnings", []):
                print("提示：" + warning)
        else:
            print(f"导入：{seed}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
