# PermissionProof for Python

Use your existing Python tests or notebooks to validate permission contracts, evaluate their recorded observations, and render the results through the PermissionProof CLI.

Install Node.js 24.12 or newer and run `npm install --global permissionproof@0.1.0-dev.1`. Install the wrapper with `python -m pip install permissionproof==0.1.0.dev1`. The CLI and wrapper run locally.

```python
from permissionproof import validate, evaluate, report

validate("permissionproof.json")
exit_code, results = evaluate("permissionproof.json", "evidence.json")
print(exit_code, results["counts"])
print(report("run.json", format="markdown"))
```

The wrapper preserves the CLI's failure and incomplete outcomes. [Contract and evidence guide](https://github.com/Unique50101/permissionproof/blob/main/docs/guide.md).
