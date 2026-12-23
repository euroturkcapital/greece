# Realistic icons (img/ic)

Every picture is a small 3D scene made in Blender from code, so nothing is bought or downloaded and all icons share one light and one set of colours.

- `kit.py`: materials, shapes, light and camera. `icons.py`: one function per icon (`i_villa`, `i_calc`, ...).
- Needs `pip install bpy pillow numpy` (Blender as a Python package, about 400 MB) and the DejaVu fonts (`ICON_FONTS` = their folder).

```
python build.py /tmp/r 400 64            # all icons, about 5 minutes; add names for only some of them
python pack.py /tmp/r ../../img/ic       # s/NAME.webp (200 px); 400 px only for those in BIG
```

On the site: `ic3("villa")` in js/main.js prints a picture, and `emi(text)` swaps the emoji listed in `EMI` for small ones.
A picture changed under the same name can stay in a returning visitor's cache for a day.
