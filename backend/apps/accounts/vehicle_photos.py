"""Normalize private vehicle photographs before storing them in the database."""

from io import BytesIO
import warnings

from PIL import Image, ImageOps, UnidentifiedImageError

MAX_UPLOAD_BYTES = 5 * 1024 * 1024
MAX_PIXELS = 20_000_000


def normalize_vehicle_photo(upload):
    if upload.size > MAX_UPLOAD_BYTES:
        raise ValueError("Choose an image under 5 MB.")
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("error", Image.DecompressionBombWarning)
            with Image.open(upload) as image:
                if image.format not in {"JPEG", "PNG", "WEBP"}:
                    raise ValueError("Choose a JPEG, PNG or WebP image.")
                if image.width * image.height > MAX_PIXELS:
                    raise ValueError("Choose an image under 20 megapixels.")
                image.load()
                normalized = ImageOps.exif_transpose(image).convert("RGB")
                normalized.thumbnail((1600, 1600))
                output = BytesIO()
                normalized.save(output, format="JPEG", quality=85, optimize=True)
                return output.getvalue()
    except (UnidentifiedImageError, OSError, Image.DecompressionBombError, Image.DecompressionBombWarning) as exc:
        raise ValueError("The image could not be read. Choose a valid JPEG, PNG or WebP.") from exc
