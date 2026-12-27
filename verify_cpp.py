"""
Verifies all 61 data structure files in data/ds/*.js:
- Validates strict JSON schema (exactly 4 sections: intro, algorithms, implementations, problems)
- Extracts each implementation's C++17 code into website/cpp/<id>_<idx>.cpp
- Compiles & executes every program with g++ -std=c++1z -Wall -Wextra -O2
- Syncs verified stdout into output when --sync-output is passed
"""
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile

BASE = os.path.dirname(os.path.abspath(__file__))
DS_DIR = os.path.join(BASE, "data", "ds")
CPP_OUT = os.path.join(BASE, "cpp")

REQUIRED_TOP = {"id", "num", "category", "title", "shortDesc", "intro", "algorithms", "implementations", "problems"}


def parse_ds(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        text = f.read().strip()
    m = re.search(r"window\.DSA_REGISTER_DS\s*\((\{[\s\S]*\})\s*\)\s*;?\s*$", text)
    if not m:
        raise ValueError(f"Bad wrapper in {filepath}")
    return json.loads(m.group(1)), text, m.span(1)


def compile_and_run(name, code, tmpdir):
    src = os.path.join(CPP_OUT, f"{name}.cpp")
    exe = os.path.join(tmpdir, f"{name}.exe")
    with open(src, "w", encoding="utf-8") as f:
        f.write(code)
    comp = subprocess.run(
        ["g++", "-std=c++1z", "-Wall", "-Wextra", "-O2", src, "-o", exe],
        capture_output=True, text=True, timeout=60
    )
    if comp.returncode != 0:
        return False, "", f"COMPILE ERROR:\n{comp.stderr}"
    run = subprocess.run([exe], capture_output=True, text=True, timeout=10)
    if run.returncode != 0:
        return False, run.stdout, f"RUNTIME ERROR ({run.returncode}):\n{run.stderr}"
    return True, run.stdout.strip(), comp.stderr.strip()


def main():
    sync = "--sync-output" in sys.argv
    if os.path.isdir(CPP_OUT):
        shutil.rmtree(CPP_OUT)
    os.makedirs(CPP_OUT, exist_ok=True)

    passed = 0
    failed = []
    warnings = []
    schema_errors = []

    with tempfile.TemporaryDirectory() as tmpdir:
        for fn in sorted(os.listdir(DS_DIR)):
            if not fn.endswith(".js"):
                continue
            path = os.path.join(DS_DIR, fn)
            try:
                obj, raw, span = parse_ds(path)
            except Exception as e:
                schema_errors.append((fn, str(e)))
                continue

            keys = set(obj.keys())
            if keys != REQUIRED_TOP:
                schema_errors.append((fn, f"Keys mismatch: extra={keys-REQUIRED_TOP}, missing={REQUIRED_TOP-keys}"))
            if not obj.get("algorithms") or not obj.get("implementations") or not obj.get("problems"):
                schema_errors.append((fn, "Empty algorithms/implementations/problems"))

            changed = False
            for idx, impl in enumerate(obj.get("implementations", []), start=1):
                name = f"{obj['id']}_{idx}"
                ok, out, warn = compile_and_run(name, impl["code"], tmpdir)
                if ok:
                    passed += 1
                    if warn:
                        warnings.append((name, warn[:240]))
                    if sync and out != impl.get("output", ""):
                        impl["output"] = out
                        changed = True
                else:
                    failed.append((name, warn))

            if changed and sync:
                new_raw = raw[:span[0]] + json.dumps(obj, indent=2, ensure_ascii=False) + raw[span[1]:]
                with open(path, "w", encoding="utf-8") as f:
                    f.write(new_raw)

    print("=== 4-Section C++17 Verification ===")
    print(f"Schema Errors: {len(schema_errors)}")
    print(f"Passed: {passed}")
    print(f"Failed: {len(failed)}")
    print(f"Warnings: {len(warnings)}")
    for fn, msg in schema_errors:
        print(f"[SCHEMA] {fn}: {msg}")
    for name, msg in failed:
        print(f"\n[FAIL] {name}\n{msg}")
    for name, msg in warnings[:10]:
        print(f"[WARN] {name}: {msg}")
    sys.exit(1 if (failed or schema_errors) else 0)


if __name__ == "__main__":
    main()
