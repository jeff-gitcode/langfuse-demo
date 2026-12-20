from evaluations.experiments.experiment_config import ExperimentConfig


def build_prompt_experiments() -> list[ExperimentConfig]:
    return [
        ExperimentConfig(
            experiment_type="prompt_comparison",
            dataset_version="v1",
            prompt_version=prompt_version,
            model_version="hy4-flash",
            evaluator_version="v1",
            application_commit="unknown",
            approved_baseline="none",
            parameters={"prompt_variant": prompt_version},
        )
        for prompt_version in ("v1", "v2", "v3")
    ]
