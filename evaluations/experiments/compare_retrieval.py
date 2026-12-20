from evaluations.experiments.experiment_config import ExperimentConfig


def build_retrieval_experiments() -> list[ExperimentConfig]:
    return [
        ExperimentConfig(
            experiment_type="retrieval_comparison",
            dataset_version="v1",
            prompt_version="v3",
            model_version="hy4-flash",
            evaluator_version="v1",
            application_commit="unknown",
            approved_baseline="none",
            parameters={"top_k": top_k},
        )
        for top_k in (3, 5, 10)
    ]
