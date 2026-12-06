"""Prépare une nouvelle version de l'application (à lancer avant le commit).

    python outils/publier.py 1.1.0 "Nouveau module : matrice de déclenchement." "Autre nouveauté."

Met à jour, de façon cohérente :
  - js/maj.js    : numéro de version affiché + historique des versions
  - sw.js        : nom du cache (c'est ce changement qui déclenche la mise à jour sur les appareils)
  - version.json : version annoncée aux applications installées, avec les nouveautés
Si un nouveau fichier est ajouté à l'appli (ex. js/matrice.js), l'ajouter aussi à la liste FILES de sw.js.
"""
import json, re, sys, datetime, pathlib

MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août',
        'septembre', 'octobre', 'novembre', 'décembre']
root = pathlib.Path(__file__).resolve().parent.parent

def main():
    if len(sys.argv) < 3 or not re.fullmatch(r'\d+\.\d+\.\d+', sys.argv[1]):
        sys.exit(__doc__)
    v, notes = sys.argv[1], [n.replace("'", '’') for n in sys.argv[2:]]
    t = datetime.date.today()
    d = f'{t.day} {MOIS[t.month - 1]} {t.year}'

    maj = root / 'js' / 'maj.js'
    s = maj.read_text(encoding='utf8')
    old = re.search(r"const VER = \{ v: '([\d.]+)'", s).group(1)
    if [int(x) for x in v.split('.')] <= [int(x) for x in old.split('.')]:
        sys.exit(f'La version {v} doit être supérieure à la version actuelle {old}.')
    s = re.sub(r"const VER = \{ v: '[\d.]+', d: '[^']*' \};", f"const VER = {{ v: '{v}', d: '{d}' }};", s)
    entry = "{ v: '%s', d: '%s', n: [%s] },\n" % (v, d, ', '.join("'%s'" % n for n in notes))
    s = s.replace('const LOG = [\n', 'const LOG = [\n' + entry, 1)
    maj.write_text(s, encoding='utf8')

    idx = root / 'index.html'
    idx.write_text(idx.read_text(encoding='utf8').replace('id="chip">v' + old + '<', 'id="chip">v' + v + '<'), encoding='utf8')

    sw = root / 'sw.js'
    sw.write_text(re.sub(r"const VERSION = 'phtb-[\d.]+';", f"const VERSION = 'phtb-{v}';",
                         sw.read_text(encoding='utf8')), encoding='utf8')

    (root / 'version.json').write_text(
        json.dumps({'version': v, 'date': d, 'notes': notes}, ensure_ascii=False, indent=2) + '\n',
        encoding='utf8')
    print(f'Version {old} → {v} prête. Commit + push : les applications installées proposeront la mise à jour.')

main()
