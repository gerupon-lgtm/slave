"""Sync imacoco's Cabinet Office calendar into the offline game snapshot."""
import argparse
import json
import re
import sys
from datetime import date
from http.client import HTTPException
from pathlib import Path
from tempfile import NamedTemporaryFile
from urllib.request import urlopen


TARGET = Path(__file__).resolve().parents[1] / "prototype/src/holidays.json"
URL = "https://raw.githubusercontent.com/gerupon-lgtm/imacoco/main/src/data/japaneseHolidays.generated.json"
HEADER = {
    "schemaVersion": 1,
    "sourceName": "内閣府「国民の祝日について」",
    "sourceUrl": "https://www8.cao.go.jp/chosei/shukujitsu/syukujitsu.csv",
}
MAX_BYTES = 256 * 1024


def unique_keys(pairs):
    obj = dict(pairs)
    if len(obj) != len(pairs):
        raise ValueError("JSON 内に重複したキーがあります。")
    return obj


def read_calendar(stream):
    data = stream.read(MAX_BYTES + 1)
    if len(data) > MAX_BYTES:
        raise ValueError("祝日データが大きすぎます。")
    obj = json.loads(data.decode("utf-8"), object_pairs_hook=unique_keys)
    if (not isinstance(obj, dict)
            or obj.keys() != HEADER.keys() | {"coveredThrough", "recordCount", "holidays"}
            or type(obj["schemaVersion"]) is not int
            or any(obj[key] != value for key, value in HEADER.items())):
        raise ValueError("祝日データの形式または出典が一致しません。")
    days, count = obj["holidays"], obj["recordCount"]
    if (not isinstance(days, dict) or type(count) is not int
            or not 1 <= count <= 4096 or count != len(days)):
        raise ValueError("祝日の件数が正しくありません。")
    for day, name in days.items():
        if date.fromisoformat(day).isoformat() != day or day < "1955-01-01":
            raise ValueError("祝日の日付が正しくありません。")
        if not isinstance(name, str) or not re.fullmatch(r"[\u4e00-\u9fffぁ-ゖァ-ヺー々〇・（）]{1,32}", name):
            raise ValueError(f"{day} の祝日名が正しくありません。")
    if obj["coveredThrough"] != max(days):
        raise ValueError("最終日がデータと一致しません。")
    return days


def sync(source, check):
    with TARGET.open("rb") as f:
        current = read_calendar(f)
    with (source.open("rb") if source else urlopen(URL, timeout=20)) as f:
        if not source and (f.status != 200 or f.geturl() != URL):
            raise ValueError("祝日データの取得先または応答が不正です。")
        days = read_calendar(f)
    # A saved workday can contain the exact holiday name. Requiring every
    # existing pair also prevents a shorter horizon or a lower record count.
    if not current.items() <= days.items():
        raise ValueError("既存の祝日の削除・変更があるため、更新を見送りました。")
    info = f"{len(days)} 件、最終日 {max(days)}"
    if days == current:
        print(f"祝日データは一致しています。{info}")
        return 0
    if check:
        print(f"祝日データに追加があります。{info}")
        return 1
    snapshot = {**HEADER, "coveredThrough": max(days), "recordCount": len(days),
                "holidays": dict(sorted(days.items()))}
    temp = NamedTemporaryFile(mode="w", encoding="utf-8", dir=TARGET.parent, delete=False)
    try:
        with temp:
            json.dump(snapshot, temp, ensure_ascii=False, indent=2)
            temp.write("\n")
        Path(temp.name).replace(TARGET)
    finally:
        Path(temp.name).unlink(missing_ok=True)
    print(f"祝日データを更新しました。{info}")
    return 0


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, help="imacoco の取得済み JSON を指定してオフラインで実行")
    parser.add_argument("--check", action="store_true", help="比較のみ。変更なし 0、追加あり 1、エラー 2")
    args = parser.parse_args()
    try:
        sys.exit(sync(args.source, args.check))
    except (ValueError, OSError, HTTPException, RecursionError) as exc:
        parser.exit(2, f"祝日データを更新できませんでした。{exc}\n")
