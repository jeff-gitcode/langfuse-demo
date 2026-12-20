import pytest

from app.prompts.prompt_service import PromptService


def test_prompt_service_returns_three_supported_variants() -> None:
    service = PromptService()

    v1 = service.get_prompt("v1")
    v2 = service.get_prompt("v2")
    v3 = service.get_prompt("v3")

    assert v1.version == "v1"
    assert v2.version == "v2"
    assert v3.version == "v3"
    assert "provided context" in v2.template
    assert "does not provide enough information" in v3.template


def test_prompt_service_rejects_unknown_variant() -> None:
    service = PromptService()

    with pytest.raises(ValueError, match="Unsupported prompt"):
        service.get_prompt("v99")
