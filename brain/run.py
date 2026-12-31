"""Run JanSetu Saathi self-hosted Python brain connected out to Voqalize Cortex."""

from __future__ import annotations

import asyncio
import os
from pathlib import Path

from dotenv import load_dotenv
from loguru import logger
from voqalize.sdk import configure_logging, serve

from brain import build_brain
from schemes_index import SchemesIndex


async def main() -> None:
    env_path = Path(__file__).resolve().parent / ".env"
    load_dotenv(env_path)
    configure_logging(level="INFO")

    cortex_url = os.environ.get("VOQALIZE_CORTEX_URL", "").strip()
    api_key = os.environ.get("VOQALIZE_AGENT_SECRET", "").strip()
    if not cortex_url or not api_key:
        raise SystemExit("Missing VOQALIZE_CORTEX_URL or VOQALIZE_AGENT_SECRET in brain/.env")

    index = SchemesIndex()
    logger.info("Loaded {} Indian government schemes into memory.", index.total)

    # Validate LLM credentials early so startup fails loudly with clear instructions
    _ = build_brain(index)
    logger.info("Connecting JanSetu Brain to Voqalize Cortex: {}", cortex_url)

    await serve(
        lambda: build_brain(index),
        version="1.0.0",
        cortex_url=cortex_url,
        api_key=api_key,
    )


if __name__ == "__main__":
    asyncio.run(main())
