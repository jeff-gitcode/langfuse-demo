import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from evaluations.experiments.compare_generation import build_generation_experiments
from evaluations.experiments.compare_models import build_model_experiments
from evaluations.experiments.compare_prompts import build_prompt_experiments
from evaluations.experiments.compare_retrieval import build_retrieval_experiments


def build_experiment_plan() -> dict[str, list[dict[str, object]]]:
    return {
        "prompt_comparison": [item.to_dict() for item in build_prompt_experiments()],
        "model_comparison": [item.to_dict() for item in build_model_experiments()],
        "retrieval_comparison": [item.to_dict() for item in build_retrieval_experiments()],
        "generation_config_comparison": [
            item.to_dict() for item in build_generation_experiments()
        ],
    }


if __name__ == "__main__":
    print(json.dumps(build_experiment_plan(), indent=2))
