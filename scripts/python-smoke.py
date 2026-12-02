"""Validate the installed wheel and CLI together using a real run bundle."""
import json
import sys
import tempfile
from pathlib import Path
from permissionproof import validate, evaluate, report

bundle = Path(sys.argv[1])
data = json.loads(bundle.read_text(encoding="utf-8"))
with tempfile.TemporaryDirectory() as directory:
    config = Path(directory) / "permissionproof.json"
    evidence = Path(directory) / "evidence.json"
    config.write_text(json.dumps(data["config"]), encoding="utf-8")
    evidence.write_text(json.dumps(data["evidence"]), encoding="utf-8")
    assert validate(config)
    code, result = evaluate(config, evidence)
    assert code == 0 and result["counts"]["passed"] == 25
    assert "| Requirement |" in report(bundle)
print("Python wheel passed validation, evaluation and Markdown export.")
