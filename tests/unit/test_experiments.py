from evaluations.experiments.compare_generation import build_generation_experiments
from evaluations.experiments.compare_models import build_model_experiments
from evaluations.experiments.compare_prompts import build_prompt_experiments
from evaluations.experiments.compare_retrieval import build_retrieval_experiments
from evaluations.experiments.experiment_config import ExperimentConfig


def test_experiment_config_records_required_reproducibility_fields() -> None:
    config = ExperimentConfig(
        experiment_type="prompt_comparison",
        dataset_version="v1",
        prompt_version="v3",
        model_version="hy4-flash",
        evaluator_version="v1",
        application_commit="unknown",
        approved_baseline="none",
    )

    payload = config.to_dict()

    assert payload["dataset_version"] == "v1"
    assert payload["prompt_version"] == "v3"
    assert payload["model_version"] == "hy4-flash"
    assert payload["evaluator_version"] == "v1"
    assert payload["application_commit"] == "unknown"
    assert payload["approved_baseline"] == "none"


def test_four_experiment_types_are_defined() -> None:
    assert len(build_prompt_experiments()) == 3
    assert len(build_model_experiments()) == 2
    assert len(build_retrieval_experiments()) == 3
    assert len(build_generation_experiments()) == 2
