from evaluations.experiments.experiment_config import ExperimentConfig


def build_generation_experiments() -> list[ExperimentConfig]:
    configurations = (
        {"temperature": 0.0, "max_tokens": 500},
        {"temperature": 0.7, "max_tokens": 500},
    )
    return [
        ExperimentConfig(
            experiment_type="generation_config_comparison",
            dataset_version="v1",
            prompt_version="v3",
            model_version="hy4-flash",
            evaluator_version="v1",
            application_commit="unknown",
            approved_baseline="none",
            parameters=config,
        )
        for config in configurations
    ]
