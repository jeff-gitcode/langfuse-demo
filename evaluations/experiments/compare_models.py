from evaluations.experiments.experiment_config import ExperimentConfig


def build_model_experiments() -> list[ExperimentConfig]:
    return [
        ExperimentConfig(
            experiment_type="model_comparison",
            dataset_version="v1",
            prompt_version="v3",
            model_version=model,
            evaluator_version="v1",
            application_commit="unknown",
            approved_baseline="none",
            parameters={"model": model},
        )
        for model in ("hy4-flash", "gpt-5.6-luna")
    ]
