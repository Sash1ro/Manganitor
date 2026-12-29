import random

import numpy as np
import pytest

from pipeline.augment import apply_glare, generate_augmented_views


@pytest.fixture(autouse=True)
def fixed_seed():
    state = random.getstate()
    random.seed(42)
    yield
    random.setstate(state)


@pytest.fixture
def cover() -> np.ndarray:
    return np.full((300, 200, 3), 100, dtype=np.uint8)


@pytest.mark.parametrize("num_views", [0, 1, 3])
def test_returns_original_plus_requested_views(cover: np.ndarray, num_views: int):
    views = generate_augmented_views(cover, num_views=num_views)

    assert len(views) == num_views + 1
    assert np.array_equal(views[0], cover)


def test_views_are_valid_images_close_to_original_size(cover: np.ndarray):
    for view in generate_augmented_views(cover, num_views=20):
        assert view.dtype == np.uint8
        assert view.ndim == 3 and view.shape[2] == 3
        # Deformation de 7 % maximum par coin, soit 14 px de chaque cote
        assert abs(view.shape[0] - 300) <= 28
        assert abs(view.shape[1] - 200) <= 28


def test_augmentation_does_not_modify_source(cover: np.ndarray):
    before = cover.copy()
    generate_augmented_views(cover, num_views=10)
    assert np.array_equal(cover, before)


def test_glare_only_brightens_image(cover: np.ndarray):
    result = apply_glare(cover)

    assert result.shape == cover.shape
    assert result.min() >= 99  # 1 niveau de tolerance pour l'arrondi
    assert result.max() > 100
