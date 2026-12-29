import json
from pathlib import Path

import pytest

import pipeline.update_index as update_index


@pytest.fixture
def batch(isolated_environment: dict, monkeypatch: pytest.MonkeyPatch, tmp_path: Path):
    """Redirige le batch vers des dossiers temporaires et remplace DINOv2 par un faux vecteur."""
    env = {**isolated_environment, "processed_dir": tmp_path / "processed"}
    monkeypatch.setattr(update_index, "PENDING_DIR", env["pending_dir"])
    monkeypatch.setattr(update_index, "PROCESSED_DIR", env["processed_dir"])
    monkeypatch.setattr(update_index, "INDEX_FILE", env["index_file"])
    monkeypatch.setattr(update_index, "VERSION_FILE", env["version_file"])
    monkeypatch.setattr(update_index, "extract_embedding_from_cv2", lambda img: [0.1, 0.2])
    return env


def _add_pending(env: dict, name: str, image: bytes, universe: str = "One Piece", tome: int = 5):
    (env["pending_dir"] / f"{name}.jpg").write_bytes(image)
    meta = {"id": name, "universe": universe, "tome": tome, "image_name": f"{name}.jpg"}
    (env["pending_dir"] / f"{name}.json").write_text(json.dumps(meta), encoding="utf-8")


def _read(path: Path) -> dict:
    return json.loads(path.read_text(encoding="utf-8"))


def test_batch_without_contribution_changes_nothing(batch: dict):
    assert update_index.run_batch_update() == 0
    assert not batch["index_file"].exists()
    assert not batch["version_file"].exists()


def test_batch_indexes_contribution_and_archives_files(batch: dict, make_jpeg_bytes):
    _add_pending(batch, "a", make_jpeg_bytes(), universe=" One Piece ")

    assert update_index.run_batch_update() == 1

    index = _read(batch["index_file"])
    # L'image d'origine + 3 variantes augmentees
    assert index["labels"] == ["one_piece_tome_5"] * 4
    assert index["embeddings"] == [[0.1, 0.2]] * 4
    assert _read(batch["version_file"]) == {"version": 2}
    assert list(batch["pending_dir"].iterdir()) == []
    assert {p.name for p in batch["processed_dir"].iterdir()} == {"a.jpg", "a.json"}


def test_batch_keeps_existing_entries(batch: dict, make_jpeg_bytes):
    batch["index_file"].write_text(
        json.dumps({"labels": ["bleach_tome_1"], "embeddings": [[0.9, 0.8]]}), encoding="utf-8"
    )
    batch["version_file"].write_text(json.dumps({"version": 7}), encoding="utf-8")
    _add_pending(batch, "a", make_jpeg_bytes())

    update_index.run_batch_update()

    index = _read(batch["index_file"])
    assert index["labels"][0] == "bleach_tome_1"
    assert index["embeddings"][0] == [0.9, 0.8]
    assert len(index["labels"]) == len(index["embeddings"]) == 5
    assert _read(batch["version_file"]) == {"version": 8}


def test_batch_skips_corrupted_image_but_processes_the_others(batch: dict, make_jpeg_bytes):
    _add_pending(batch, "bad", b"not-an-image", universe="Naruto")
    _add_pending(batch, "good", make_jpeg_bytes())

    assert update_index.run_batch_update() == 1
    assert set(_read(batch["index_file"])["labels"]) == {"one_piece_tome_5"}


@pytest.mark.xfail(strict=True, reason="Bug connu : la version augmente meme si rien n'est ajoute")
def test_batch_does_not_bump_version_when_nothing_is_added(batch: dict):
    batch["version_file"].write_text(json.dumps({"version": 7}), encoding="utf-8")
    _add_pending(batch, "bad", b"not-an-image")

    assert update_index.run_batch_update() == 0
    assert _read(batch["version_file"]) == {"version": 7}


@pytest.mark.xfail(strict=True, reason="Bug connu : un plantage en cours de batch perd les contributions deja traitees")
def test_batch_crash_does_not_lose_contributions(
    batch: dict, monkeypatch: pytest.MonkeyPatch, make_jpeg_bytes
):
    _add_pending(batch, "a", make_jpeg_bytes())
    _add_pending(batch, "b", make_jpeg_bytes())
    calls = []

    def crash_on_second_contribution(img):
        calls.append(1)
        if len(calls) > 4:
            raise RuntimeError("DINOv2 indisponible")
        return [0.1, 0.2]

    monkeypatch.setattr(update_index, "extract_embedding_from_cv2", crash_on_second_contribution)
    try:
        update_index.run_batch_update()
    except RuntimeError:
        pass

    # Chaque contribution doit etre soit encore en attente, soit dans l'index
    pending = len(list(batch["pending_dir"].glob("*.json")))
    indexed = len(_read(batch["index_file"])["labels"]) // 4 if batch["index_file"].exists() else 0
    assert pending + indexed == 2
