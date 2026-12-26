"""
Extracts every C++17 code block from data/ds/*.js and data/stl/*.js,
saves standalone .cpp files under website/cpp/, compiles each with
g++ -std=c++1z -Wall -Wextra -O2, executes it, and verifies zero errors.
Optionally updates verified stdout directly back into the JS files if --sync-output is passed.
"""
import json
import os
import re
import subprocess
import sys
import tempfile

BASE = os.path.dirname(os.path.abspath(__file__))
CPP_OUT = os.path.join(BASE, "cpp")
os.makedirs(CPP_OUT, exist_ok=True)


def parse_js_object(filepath):
    with open(filepath, "r", encoding="utf-8") as f:
        text = f.read().strip()
    m = re.search(r"window\.DSA_REGISTER_(?:DS|STL|COMP)\s*\((\{[\s\S]*\})\s*\)\s*;?\s*$", text)
    if not m:
        raise ValueError(f"Could not parse registration object in {filepath}")
    return json.loads(m.group(1)), text, m.span(1)


def compile_and_run(name, code, tmpdir):
    src = os.path.join(CPP_OUT, f"{name}.cpp")
    exe = os.path.join(tmpdir, f"{name}.exe")
    with open(src, "w", encoding="utf-8") as f:
        f.write(code)
    comp = subprocess.run(
        ["g++", "-std=c++1z", "-Wall", "-Wextra", "-O2", src, "-o", exe],
        capture_output=True, text=True, timeout=30
    )
    if comp.returncode != 0:
        return False, "", f"COMPILE ERROR:\n{comp.stderr}"
    run = subprocess.run([exe], capture_output=True, text=True, timeout=10)
    if run.returncode != 0:
        return False, run.stdout, f"RUNTIME ERROR (exit {run.returncode}):\n{run.stderr}"
    return True, run.stdout.strip(), comp.stderr.strip()


def main():
    sync = "--sync-output" in sys.argv
    targets = []
    ds_dir = os.path.join(BASE, "data", "ds")
    stl_dir = os.path.join(BASE, "data", "stl")

    if os.path.isdir(ds_dir):
        for fn in sorted(os.listdir(ds_dir)):
            if fn.endswith(".js"):
                targets.append(("ds", os.path.join(ds_dir, fn)))
    if os.path.isdir(stl_dir):
        for fn in sorted(os.listdir(stl_dir)):
            if fn.endswith(".js"):
                targets.append(("stl", os.path.join(stl_dir, fn)))

    passed = 0
    failed = []
    warnings = []

    with tempfile.TemporaryDirectory() as tmpdir:
        for kind, path in targets:
            try:
                obj, raw, span = parse_js_object(path)
            except Exception as e:
                failed.append((path, str(e)))
                continue

            changed = False
            if kind == "ds":
                slug = obj["id"]
                impl = obj.get("implementation", {})
                if impl.get("scratchCode"):
                    ok, out, warn = compile_and_run(f"ds_{slug}", impl["scratchCode"], tmpdir)
                    if ok:
                        passed += 1
                        if warn:
                            warnings.append((f"ds_{slug}", warn[:240]))
                        if sync and out != impl.get("scratchOutput", ""):
                            impl["scratchOutput"] = out
                            changed = True
                    else:
                        failed.append((f"ds_{slug}", warn))
                if impl.get("stlApplicable") and impl.get("stlCode"):
                    ok, out, warn = compile_and_run(f"ds_{slug}_stl", impl["stlCode"], tmpdir)
                    if ok:
                        passed += 1
                        if warn:
                            warnings.append((f"ds_{slug}_stl", warn[:240]))
                        if sync and out != impl.get("stlOutput", ""):
                            impl["stlOutput"] = out
                            changed = True
                    else:
                        failed.append((f"ds_{slug}_stl", warn))
            elif kind == "stl":
                slug = obj["id"]
                if obj.get("code"):
                    ok, out, warn = compile_and_run(slug, obj["code"], tmpdir)
                    if ok:
                        passed += 1
                        if warn:
                            warnings.append((slug, warn[:240]))
                        if sync and out != obj.get("output", ""):
                            obj["output"] = out
                            changed = True
                    else:
                        failed.append((slug, warn))

            if changed and sync:
                new_json = json.dumps(obj, indent=2, ensure_ascii=False)
                new_raw = raw[:span[0]] + new_json + raw[span[1]:]
                with open(path, "w", encoding="utf-8") as f:
                    f.write(new_raw)

    print(f"=== C++17 Verification Summary ===")
    print(f"Passed: {passed}")
    print(f"Failed: {len(failed)}")
    print(f"Warnings: {len(warnings)}")
    for name, msg in failed:
        print(f"\n[FAIL] {name}\n{msg}")
    if warnings:
        print("\n--- Warnings (first 10) ---")
        for name, msg in warnings[:10]:
            print(f"[WARN] {name}: {msg}")
    sys.exit(1 if failed else 0)


if __name__ == "__main__":
    main()
