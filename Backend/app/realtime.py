"""WebSocket hub for live wishes."""
from __future__ import annotations

import asyncio
import json
from typing import Any

import anyio.from_thread
from fastapi import WebSocket


class WishHub:
    def __init__(self) -> None:
        self.clients: set[WebSocket] = set()

    async def connect(self, ws: WebSocket) -> None:
        await ws.accept()
        self.clients.add(ws)

    def disconnect(self, ws: WebSocket) -> None:
        self.clients.discard(ws)

    async def broadcast(self, message: dict[str, Any]) -> None:
        text = json.dumps(message, default=str)
        dead = []
        for ws in list(self.clients):
            try:
                await asyncio.wait_for(ws.send_text(text), timeout=5)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)

    def broadcast_from_thread(self, message: dict[str, Any]) -> None:
        """Call from sync (threadpool) endpoints."""
        try:
            anyio.from_thread.run(self.broadcast, message)
        except RuntimeError:
            pass  # not running inside an event-loop worker thread (e.g. scripts)


hub = WishHub()
