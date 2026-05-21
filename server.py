from pathlib import Path
import runpy


ROOT = Path(__file__).resolve().parent
TARGET = ROOT / "amazon-agent-new" / "server.py"

runpy.run_path(str(TARGET), run_name="__main__")
