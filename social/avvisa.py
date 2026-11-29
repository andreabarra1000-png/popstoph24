# -*- coding: utf-8 -*-
"""Avvisa Andrea (issue su GitHub = email + notifica dell'app GitHub) che il reel del giorno è pronto da pubblicare."""
import json, os, sys, urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
giorno = sys.argv[1]
p = os.path.join(HERE, 'media', giorno + '.json')
if not os.path.exists(p):
    sys.exit(0)
post = json.load(open(p))
if post.get('programmato') or post.get('avvisato'):
    sys.exit(0)
fmt = {'classifica': 'Top 5 della settimana', 'ieri': 'I più presi di ieri', 'ricarica': 'Appena ricaricato',
       'ultimi': 'Ultimi pezzi', 'notte': 'Sono le 3 di notte'}.get(post['formato'], post['formato'])
corpo = ('Il server ha preparato un reel di riserva per **%s alle %s** (%s).\n\n'
         '⚠️ **Prima controlla il calendario di Metricool:** se per quel giorno c\'è già un reel programmato da Claude, ignora questo avviso e chiudilo.\n\n'
         '**Video:** %s\n**Copertina:** %s\n\n'
         '**Come pubblicarlo (1 minuto):** apri Metricool → Pianificazione → nuovo post → Instagram Reel + Facebook Reel + TikTok → '
         'carica il video dal link qui sopra (scaricalo prima sul telefono) → incolla il testo qui sotto → data %s ore %s → Programma.\n\n'
         '**Testo da incollare:**\n\n```\n%s\n```\n\nQuando l\'hai programmato puoi chiudere questo avviso.'
         % (giorno, post['ora'], fmt, post['video'], post['copertina'], giorno, post['ora'], post['testo']))
req = urllib.request.Request('https://api.github.com/repos/%s/issues' % os.environ['GITHUB_REPOSITORY'],
                             data=json.dumps({'title': '🎬 Reel pronto da pubblicare: %s ore %s' % (giorno, post['ora']), 'body': corpo,
                                              'assignees': [os.environ.get('GITHUB_REPOSITORY_OWNER', '')]}).encode(),
                             headers={'Authorization': 'Bearer ' + os.environ['GITHUB_TOKEN'], 'Accept': 'application/vnd.github+json'})
print(urllib.request.urlopen(req).read()[:200])
post['avvisato'] = True
json.dump(post, open(p, 'w'), ensure_ascii=False, indent=1)
