import json
import time
import secrets
from pathlib import Path
from fastapi import APIRouter, HTTPException
from models.schemas import Persona, PersonaCreate, PersonaUpdate

router = APIRouter()
DATA_FILE = Path(__file__).parent.parent / "data" / "personas.json"


def _load_personas() -> list[dict]:
    return json.loads(DATA_FILE.read_text(encoding="utf-8"))


def _save_personas(personas: list[dict]):
    DATA_FILE.write_text(json.dumps(personas, ensure_ascii=False, indent=2), encoding="utf-8")


def _find_index(personas: list[dict], persona_id: str) -> int:
    for i, p in enumerate(personas):
        if p["id"] == persona_id:
            return i
    return -1


def _generate_id() -> str:
    return f"p_{int(time.time())}_{secrets.token_hex(3)}"


@router.get("/personas")
async def list_personas():
    return _load_personas()


@router.post("/personas", status_code=201)
async def create_persona(data: PersonaCreate):
    personas = _load_personas()
    now = int(time.time())
    persona = data.model_dump()
    persona["id"] = _generate_id()
    persona["created_at"] = now
    persona["updated_at"] = now
    personas.append(persona)
    _save_personas(personas)
    return persona


@router.get("/personas/{persona_id}")
async def get_persona(persona_id: str):
    personas = _load_personas()
    idx = _find_index(personas, persona_id)
    if idx == -1:
        raise HTTPException(status_code=404, detail="人设不存在")
    return personas[idx]


@router.put("/personas/{persona_id}")
async def update_persona(persona_id: str, data: PersonaUpdate):
    personas = _load_personas()
    idx = _find_index(personas, persona_id)
    if idx == -1:
        raise HTTPException(status_code=404, detail="人设不存在")

    updates = data.model_dump(exclude_none=True)
    for key, value in updates.items():
        personas[idx][key] = value
    personas[idx]["updated_at"] = int(time.time())
    _save_personas(personas)
    return personas[idx]


@router.delete("/personas/{persona_id}", status_code=204)
async def delete_persona(persona_id: str):
    personas = _load_personas()
    idx = _find_index(personas, persona_id)
    if idx == -1:
        raise HTTPException(status_code=404, detail="人设不存在")
    personas.pop(idx)
    _save_personas(personas)
