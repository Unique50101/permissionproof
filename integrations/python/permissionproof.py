"""Run the same installed PermissionProof CLI from Python 3.9+."""
import json
import shutil
import subprocess
from pathlib import Path


def _run(arguments, executable="permissionproof"):
    command = shutil.which(executable)
    if not command:
        raise FileNotFoundError("Install the PermissionProof CLI first")
    # On Windows invoke the JS entry with node, avoiding cmd.exe argument parsing.
    if Path(command).suffix.lower() in {".cmd", ".bat"}:
        entry = Path(command).parent / "node_modules" / "permissionproof" / "dist" / "cli.js"
        if not entry.is_file():
            entry = Path(command).resolve().parent.parent / "permissionproof" / "dist" / "cli.js"
        if not entry.is_file():
            raise FileNotFoundError("Cannot resolve installed PermissionProof entry")
        argv = [shutil.which("node") or "node", str(entry)]
    else:
        argv = [command]
    return subprocess.run(argv + list(arguments), capture_output=True, text=True, timeout=60, check=False)


def validate(config, executable="permissionproof"):
    result = _run(["validate", "--config", str(config)], executable)
    if result.returncode:
        raise ValueError(result.stderr.strip())
    return True


def evaluate(config, evidence, executable="permissionproof"):
    result = _run(["test", "--config", str(config), "--evidence", str(evidence), "--format", "json"], executable)
    if not result.stdout.strip():
        raise ValueError(result.stderr.strip())
    return result.returncode, json.loads(result.stdout)


def report(run, format="markdown", executable="permissionproof"):
    result = _run(["report", "--run", str(run), "--format", format], executable)
    if result.returncode:
        raise ValueError(result.stderr.strip())
    return result.stdout
