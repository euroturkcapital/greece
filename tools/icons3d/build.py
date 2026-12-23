"""python build.py OUT_FOLDER SIZE SAMPLES [name ...]   (needs: pip install bpy). See README.md."""
import sys, os, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import kit, icons
out, size, samples, names = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:] or list(icons.ICONS)
os.makedirs(out, exist_ok=True)
for n in names:
    t = time.time()
    kit.reset()
    try:
        icons.ICONS[n]()
        yaw, pitch = icons.VIEW.get(n, (18, 13))
        kit.render(os.path.join(out, n + ".png"), size, samples, yaw, pitch)
        print("OK", n, round(time.time() - t, 1), flush=True)
    except Exception as e:
        import traceback
        print("FAIL", n, traceback.format_exc()[-500:], flush=True)
