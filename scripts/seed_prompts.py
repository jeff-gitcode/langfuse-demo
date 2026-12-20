import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from app.config import get_settings
from app.observability.langfuse_client import LangfuseFacade


def main() -> None:
    settings = get_settings()
    facade = LangfuseFacade(settings)
    created = facade.ensure_prompt_versions()
    facade.flush()
    if not created:
        raise SystemExit("Langfuse prompt management is not configured")
    print("Created prompt versions:", ", ".join(f"{key}={value}" for key, value in created.items()))


if __name__ == "__main__":
    main()
