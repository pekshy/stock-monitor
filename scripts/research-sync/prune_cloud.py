# -*- coding: utf-8 -*-
"""
云端保留窗口清理：删除 research_events / research_reports / research_announcements
中超过保留窗口的旧行。

保留窗口（天，含当天）：
  research_reports       7   前端只展示最近 7 天，云端同步清理
  research_events        7   同上
  research_announcements 92  个股公告抓取量小，保留一个季度备查

前端对应实现在 src/research/api.ts 的 INTEL_RETENTION_DAYS，两侧必须同口径。

需要环境变量：SUPABASE_URL、SUPABASE_SERVICE_KEY（service_role）。
GitHub Actions 日更后调用；本地跑也行（需能直连 supabase.co）。
"""
from __future__ import annotations

import datetime as dt
import os
import sys
import urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from supabase_writer import from_env  # noqa: E402

# 表 -> 保留天数（含当天）
RETENTION = {
    "research_reports": 7,
    "research_events": 7,
    "research_announcements": 92,
}


def main():
    cw = from_env()
    if cw is None:
        print("未配置 SUPABASE_URL / SUPABASE_SERVICE_KEY，跳过云端清理")
        return
    today = dt.date.today()
    for table, days in RETENTION.items():
        cutoff = (today - dt.timedelta(days=days - 1)).isoformat()
        url = "%s/rest/v1/%s?date=lt.%s" % (cw.base, table, cutoff)
        req = urllib.request.Request(url, method="DELETE", headers={
            "apikey": cw.key,
            "Authorization": "Bearer " + cw.key,
            "Prefer": "return=minimal",
        })
        try:
            r = urllib.request.urlopen(req, timeout=120)
            print("  %-24s 保留 %2d 天，清理 < %s  -> HTTP %s" % (table, days, cutoff, r.status))
        except Exception as e:
            print("  %-24s 保留 %2d 天，清理 < %s  -> ERR %s" % (table, days, cutoff, e))


if __name__ == "__main__":
    print("云端保留窗口清理")
    main()
