#!/usr/bin/env python3
"""Generate the local locator-map SVG from Natural Earth public-domain land data."""

from __future__ import annotations

import io
import struct
import urllib.request
import zipfile
from pathlib import Path


SOURCE_URL = "https://naciscdn.org/naturalearth/110m/physical/ne_110m_land.zip"
OUTPUT = Path(__file__).resolve().parents[1] / "public" / "world-map.svg"


def format_number(value: float) -> str:
    rounded = round(value, 1)
    return f"{rounded:.1f}".rstrip("0").rstrip(".")


def project(longitude: float, latitude: float) -> tuple[float, float]:
    return longitude + 180, 90 - latitude


def parse_polygon_paths(shapefile_bytes: bytes) -> list[str]:
    paths: list[str] = []
    offset = 100

    while offset + 8 <= len(shapefile_bytes):
        _, content_words = struct.unpack_from(">2i", shapefile_bytes, offset)
        offset += 8
        content_size = content_words * 2
        record = shapefile_bytes[offset : offset + content_size]
        offset += content_size
        if len(record) < 44 or struct.unpack_from("<i", record, 0)[0] not in (5, 15, 25):
            continue

        part_count, point_count = struct.unpack_from("<2i", record, 36)
        part_offset = 44
        point_offset = part_offset + part_count * 4
        if point_offset + point_count * 16 > len(record):
            continue

        part_starts = list(struct.unpack_from(f"<{part_count}i", record, part_offset))
        points = [struct.unpack_from("<2d", record, point_offset + index * 16) for index in range(point_count)]

        for part_index, start in enumerate(part_starts):
            end = part_starts[part_index + 1] if part_index + 1 < part_count else point_count
            part = points[start:end]
            if len(part) < 3:
                continue
            projected = [project(longitude, latitude) for longitude, latitude in part]
            commands = [f"M{format_number(projected[0][0])} {format_number(projected[0][1])}"]
            commands.extend(f"L{format_number(x)} {format_number(y)}" for x, y in projected[1:])
            commands.append("Z")
            paths.append("".join(commands))

    return paths


def main() -> None:
    request = urllib.request.Request(SOURCE_URL, headers={"User-Agent": "AI-Conference-Calendar/1.0"})
    with urllib.request.urlopen(request, timeout=30) as response:
        archive_bytes = response.read()

    with zipfile.ZipFile(io.BytesIO(archive_bytes)) as archive:
        shape_name = next(name for name in archive.namelist() if name.endswith(".shp"))
        paths = parse_polygon_paths(archive.read(shape_name))

    svg = (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 180" preserveAspectRatio="none">'
        '<metadata>Natural Earth 1:110m land data, public domain, naturalearthdata.com</metadata>'
        '<path fill="#9ba8ba" fill-opacity=".34" stroke="#d8e0eb" stroke-opacity=".12" '
        'stroke-width=".35" vector-effect="non-scaling-stroke" fill-rule="evenodd" d="'
        + "".join(paths)
        + '"/></svg>\n'
    )
    OUTPUT.write_text(svg, encoding="utf-8")
    print(f"Generated {OUTPUT} with {len(paths)} land polygons")


if __name__ == "__main__":
    main()
