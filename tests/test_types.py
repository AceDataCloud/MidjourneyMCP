"""Unit tests for Midjourney type definitions."""

from typing import get_args
from unittest.mock import AsyncMock, patch

import pytest

from core.types import DEFAULT_VERSION, MidjourneyVersion


def test_midjourney_version_includes_v9_and_preserves_default() -> None:
    assert "9" in get_args(MidjourneyVersion)
    assert DEFAULT_VERSION == "8.2"
    assert "8.2" in get_args(MidjourneyVersion)


@pytest.mark.asyncio
async def test_v9_thinking_and_draft_reach_imagine() -> None:
    from tools.imagine_tools import client, midjourney_imagine

    with patch.object(client, "imagine", new_callable=AsyncMock) as submit:
        submit.return_value = {"task_id": "preview"}
        await midjourney_imagine("A sailboat", version="9", hd=True, thinking=True)
        assert submit.call_args.kwargs["version"] == "9"
        assert submit.call_args.kwargs["thinking"] is True
        assert submit.call_args.kwargs["hd"] is True
        assert "draft" not in submit.call_args.kwargs
        await midjourney_imagine("A sailboat", version="9", draft=True)
        assert submit.call_args.kwargs["draft"] is True
        assert "thinking" not in submit.call_args.kwargs
