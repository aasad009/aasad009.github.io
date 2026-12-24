"""Offline Human Mechanical Atlas tools. See agent.txt for examples."""
import argparse
import json
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import run_case as runner

ROOT = Path(__file__).resolve().parent
MAX_BYTES = 2_000_000


class AgentError(ValueError):
    def __init__(self, code, message):
        self.code = code
        super().__init__(message)


def _require(cond, message, code="invalid_request"):
    if not cond:
        raise AgentError(code, message)


def _fields(value, required, optional=()):
    _require(type(value) is dict, "Expected a JSON object")
    _require(not (set(value) - set(required) - set(optional)), "Unrecognized field", "unsupported_field")
    missing = set(required)-set(value)
    _require(not missing, "Missing fields: " + ", ".join(sorted(missing)))


def _text(value):
    _require(type(value) is str and 0 < len(value.strip()) <= 200, "Expected 1 to 200 characters")
    return value.strip().casefold()


def _read(name):
    return runner._read(ROOT / name)


def capabilities():
    """Return machine-readable local operations and available site names."""
    spec = _read("capabilities.json")
    atlas = _read("atlas.json")
    sites = {}
    for obs in atlas["observations"]:
        site = atlas["tests"][obs["test"]]["site"]
        sites.setdefault(site, set()).add(obs["quantity"])
    spec["sites"] = {k:sorted(v) for k,v in sorted(sites.items())}
    return spec


def _page(rows, offset, limit):
    _require(type(offset) is int and offset >= 0 and type(limit) is int and 1 <= limit <= 100,
             "Use an integer offset >= 0 and a limit in [1, 100]")
    return dict(total=len(rows), offset=offset, items=rows[offset:offset+limit],
                next_offset=offset+limit if offset+limit < len(rows) else None)


def anchors(query, limit=20, offset=0):
    """Find anchor IDs by partial English name or ID."""
    q = _text(query)
    nodes = [dict(id=n["id"], name=n["name"], parents=n["parents"])
             for n in _read("anatomy.json")["nodes"]
             if q in n["name"].casefold() or q in n["id"].casefold()]
    nodes.sort(key=lambda n: q not in (n["name"].casefold(), n["id"].casefold()))
    return dict(_page(nodes,offset,limit), reference="BodyParts3D 3.0, see anatomy.txt",
                role="Location tag only. No material or mechanical values assigned.")


def lookup(site, quantity=None, limit=20, offset=0):
    """Retrieve observations together with the original study and measurement context."""
    a = _read("atlas.json")
    q = _text(site)
    kind = _text(quantity) if quantity is not None else None
    mapping = {r["test"]:r for r in a["mappings"]}
    hits = []
    for obs in a["observations"]:
        tid = obs["test"]
        t = a["tests"][tid]
        if t["site"].casefold() != q or (kind and obs["quantity"].casefold() != kind):
            continue
        link = mapping.get(tid,{})
        hits.append(dict(observation=obs, protocol=t, subject=a["subjects"][t["subject"]],
                         source=a["sources"][t["source"]], mapping=link,
                         region=a["groups"].get(link.get("voxel_group"))))
    return dict(_page(hits,offset,limit), scope=a["scope"])


def build(case, use_defaults=False):
    """Validate operational inputs and explicitly list all filled parameters."""
    _require(type(case) is dict and type(use_defaults) is bool, "Expected case object and boolean use_defaults")
    kind = case.get("kind")
    _require(kind in ("attachment","knee_contact"), "Choose attachment or knee_contact", "unsupported_case")
    spec = _read("capabilities.json")["kinds"][kind]
    _fields(case, spec["case_fields"])
    p = case["parameters"]
    _require(type(p) is dict, "Expected parameters object")
    defs = spec["parameters"]
    _fields(p, [], defs)
    filled = {}
    if kind == "attachment":
        anchor = case["anchor"]
        _require(type(anchor) is dict and set(anchor) in ({"id"},{"grid","ijk"}), "Expected id or grid and ijk")
        if use_defaults:
            filled = {k:v["default"] for k,v in defs.items() if k not in p and "default" in v}
    else:
        _require(not use_defaults, "Defaults are only available for attachments")
        _require(p.get("activity") in runner.ACTIVITIES, "Choose K17-001, K17-005 or K17-006", "unsupported_activity")
    canonical = runner.build_case(dict(case,parameters={**filled,**p}))
    p = canonical["parameters"]
    if kind == "attachment":
        runner._device(p,canonical["anchor"])  # Also reject a singular forced response before writing files.
        geometry = dict(anchor=canonical["anchor"],area_mm2=p["area_mm2"],offset_mm=p["offset_mm"],axes=1)
        if "id" in canonical["anchor"]:
            geometry["name"] = next(n["name"] for n in _read("anatomy.json")["nodes"]
                                    if n["id"]==canonical["anchor"]["id"])
    else:
        info = _read("knee.json")
        geometry = dict(grid="knee", labels=[7,8], dims=info["dims"], spacing_mm=info["spacing"],
                        axes=info["axis"],side=info["side"], attribution=info["attribution"],licenseURL=info["licenseURL"])
    return dict(case=canonical, defaults_applied=filled, geometry=geometry,
                units={k:v["unit"] for k,v in defs.items() if "unit" in v},
                **{k:spec[k] for k in ["environment","assumptions","uncertainty","limits"]})


def solve(case, *, out=None):
    """Run a complete case. Only the caller can supply the separate output directory."""
    checked = build(case)
    if out is None:
        with TemporaryDirectory(prefix="atlas-agent-") as tmp:
            result = runner.run_case(checked["case"],Path(tmp)/"results")
    else:
        result = runner.run_case(checked["case"],Path(out))
    checked["simulation"] = result
    checked["files"] = [] if out is None else _read("capabilities.json")["kinds"][case["kind"]]["files"]
    return checked


def _error(code,message):
    return {"ok":False,"error":{"code":code,"message":message}}


def request(payload, *, out=None):
    """Dispatch one local tool request. Neither commands nor paths are accepted as input data."""
    try:
        _require(type(payload) is dict, "Expected one JSON object")
        action = payload.get("action")
        actions = _read("capabilities.json")["actions"]
        _require(type(action) is str and action in actions, "Unknown action. Request capabilities.", "unsupported_action")
        schema = actions[action]
        _fields(payload, ["action",*schema["required"]],schema["optional"])
        _require(out is None or action=="solve", "Only solve accepts an output directory")
        args = {k:v for k,v in payload.items() if k!="action"}
        if action=="capabilities":
            result = capabilities()
        elif action=="anchors":
            result = anchors(**args)
        elif action=="lookup":
            result = lookup(**args)
        elif action in ("build","validate"):
            result = build(**args)
        elif action=="solve":
            result = solve(**args,out=out)
        else:
            raise AgentError("unsupported_action","Unknown action")
        return dict(ok=True, action=action, result=result)
    except AgentError as e:
        return _error(e.code,str(e))
    except FileExistsError:
        return _error("output_exists","Choose a fresh output directory. Existing files are preserved.")
    except ImportError:
        return _error("missing_dependency","Check the local bundle and install NumPy for knee_contact.")
    except OSError:
        return _error("io_error","Check local bundle files and the output directory parent.")
    except (ValueError, TypeError, ArithmeticError, RecursionError) as e:
        return _error("invalid_input",str(e))
    except (KeyError, StopIteration, AssertionError):
        return _error("data_error","Local atlas files are incomplete or inconsistent.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out",type=Path,help="New directory for detailed solve output")
    args = parser.parse_args()
    try:
        raw = sys.stdin.buffer.read(MAX_BYTES+1)
        _require(len(raw)<=MAX_BYTES,"Request exceeds 2 MB","too_large")
        payload = json.loads(raw.decode("utf-8"),object_pairs_hook=runner._unique,parse_constant=runner._reject)
        reply = request(payload,out=args.out)
    except AgentError as e:
        reply = _error(e.code,str(e))
    except (ValueError,RecursionError):
        reply = _error("invalid_json","Expected one UTF-8 JSON object without duplicate keys or nonfinite numbers.")
    print(json.dumps(reply,allow_nan=False,separators=(",",":")))
    return 0 if reply["ok"] else 1


if __name__=="__main__":
    raise SystemExit(main())
