from dataclasses import asdict, dataclass
from typing import Literal

ExperimentType = Literal[
    "prompt_comparison",
    "model_comparison",
    "retrieval_comparison",
    "generation_config_comparison",
]


@dataclass(frozen=True)
class ExperimentConfig:
    experiment_type: ExperimentType
    dataset_version: str
    prompt_version: str
    model_version: str
    evaluator_version: str
    application_commit: str
    approved_baseline: str
    parameters: dict[str, object] | None = None

    def to_dict(self) -> dict[str, object]:
        return asdict(self)
