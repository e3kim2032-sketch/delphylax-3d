"""Builds what the reviewers look at for one round.

usage: python3 tools/check/review-set.py <round folder> <A/B folder> <seed>

<round folder>/review/   every page, readable: the calm pages cut into slices, the two 3D
                         pages as single screens and states (phone screens four to a sheet).
<A/B folder>/<page>/     the same pictures beside the live site's, renamed A- and B- at
                         random, for the old-against-new check. The key is saved next to
                         the folder, never inside it.
"""
import sys, pathlib, shutil, random, json, subprocess
from PIL import Image

R = pathlib.Path(sys.argv[1]); S = pathlib.Path(sys.argv[2]); seed = int(sys.argv[3])
subprocess.run([sys.executable, 'tools/check/slices.py', str(R)], check=True, stdout=subprocess.DEVNULL)
rev = R / 'review'
if rev.exists(): shutil.rmtree(rev)
rev.mkdir()
for f in sorted((R / 'slices').glob('*.png')):
    if f.name.startswith(('journey', 'materials', 'team')): shutil.copy(f, rev / f.name)
st = R / 'states'
for f in sorted(st.glob('*-1440x900-*.png')):
    shutil.copy(f, rev / f.name.replace('robot-1440x900-', 'robot-1440x900-screen-').replace('journey-1440x900-', 'journey-1440x900-state-'))
for page in ['robot', 'journey']:
    files = sorted(st.glob(f'{page}-390x844-*.png'))
    for s in range(0, len(files), 4):
        group = [Image.open(f).convert('RGB') for f in files[s:s + 4]]
        sheet = Image.new('RGB', (4 * 390 + 3 * 24, 844), (90, 90, 90))
        for i, im in enumerate(group): sheet.paste(im, (i * (390 + 24), 0))
        kind = 'screen' if page == 'robot' else 'state'
        sheet.save(rev / f'{page}-390x844-{kind}-sheet{s // 4 + 1:02d}.png')
print(len(list(rev.iterdir())), 'review images')

if S.exists(): shutil.rmtree(S)
old = pathlib.Path('docs/site-v2/shots/live/slices')
pairs = {'robot': 'robot', 'journey': 'team', 'materials': 'cost-notes', 'team': 'team'}
random.seed(seed)
key = {}
for page, oldname in pairs.items():
    d = S / page; d.mkdir(parents=True)
    new_is = random.choice(['A', 'B']); old_is = 'B' if new_is == 'A' else 'A'
    key[page] = {'new': new_is, 'old': old_is}
    for f in sorted(rev.glob(f'{page}-*.png')): shutil.copy(f, d / f'{new_is}-{f.name[len(page) + 1:]}')
    for f in sorted(old.glob(f'{oldname}-*.png')): shutil.copy(f, d / f'{old_is}-{f.name[len(oldname) + 1:]}')
(S.parent / (S.name + '-key.json')).write_text(json.dumps(key))
print(key)
