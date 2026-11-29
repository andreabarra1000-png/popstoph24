# -*- coding: utf-8 -*-
"""Autopilota social di Pop Stop h24 (29/11/2026).

Gira ogni sera su GitHub Actions. Se per domani c'è già un post su Metricool (di norma il reel fatto da
Claude) non fa niente. Altrimenti sceglie un formato, prende i dati veri delle macchine dal gestionale
(solo nomi e classifiche, mai cifre), crea il reel e prepara il post in social/media/<data>.*;
il passo successivo (pubblica.py) lo programma su Metricool quando il file è online.

Variabili: METRICOOL_TOKEN (secret), SOCIAL_ATTIVO ("si" per pubblicare davvero), FORMATO (facoltativo).
"""
import datetime as dt
import json
import os
import re
import subprocess
import sys
import urllib.parse
import urllib.request
from zoneinfo import ZoneInfo

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
ROMA = ZoneInfo('Europe/Rome')
BLOG, USER = '8159644', '6420380'
SB = 'https://zxuylcmizwoirkgsoffj.supabase.co/rest/v1/rpc/social_dati'
ANON = ('eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4dXlsY21pendvaXJrZ3NvZmZqIiwicm9sZSI6ImFub24i'
        'LCJpYXQiOjE3OTU5MDQ4MzEsImV4cCI6MjExMTQ4MDgzMX0.evc4OfGM_TeqE3DuMaS7bglyJBtOhQku4b9UAHbnPSI')
IMG = 'https://rs-menus-api.roocdn.com/images/{}/image.jpeg?width=640&height=640&fit=contain'
ROTAZIONE = ['classifica', 'ricarica', 'notte', 'ieri', 'ultimi']
ORARIO = {'notte': '23:00', 'ieri': '13:00'}
FIRMA = ('\n\n📍 Viale Marconi 79/81, Casavatore · aperto h24\n'
         '🛵 Consegna a domicilio su Glovo, Just Eat, Deliveroo e Alfonsino\n\n'
         '#popstoph24 #casavatore #napoli #snack #h24 #distributoriautomatici #napolinord')


def get_json(url, headers=None, data=None):
    req = urllib.request.Request(url, data=data, headers=headers or {})
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read().decode())


def chiave(n):
    return re.sub(r'[^a-z0-9]', '', n.lower())


def pulito(n):
    """Nome leggibile: senza grammature finali troppo tecniche."""
    return re.sub(r'\s+', ' ', n).strip()


def post_domani(token, giorno):
    if not token:
        return None
    q = urllib.parse.urlencode({'blogId': BLOG, 'userId': USER, 'start': giorno + 'T00:00:00', 'end': giorno + 'T23:59:59',
                                'timezone': 'Europe/Rome'})
    try:
        r = get_json('https://app.metricool.com/api/v2/scheduler/posts?' + q, {'X-Mc-Auth': token})
    except Exception as e:
        print('Metricool non risponde:', e)
        return None
    return r.get('data', r) if isinstance(r, dict) else r


ALCOL = re.compile(r"jack|birra|heineken|corona|tennent|peroni|beck|prosecco|mo[eë]t|champagne|bacardi|breezer|vino|spritz|mojito|gin |vodka|rum ", re.I)


def scegli(dati, stato, forzato):
    for k in ('topSettimana', 'topIeri', 'ricaricati', 'ultimiPezzi', 'inStock'):
        dati[k] = [x for x in dati.get(k, []) if not ALCOL.search(x)]
    liste = {'classifica': dati.get('topSettimana', []), 'ieri': dati.get('topIeri', []),
             'ricarica': dati.get('ricaricati', []), 'ultimi': dati.get('ultimiPezzi', []),
             'notte': (dati.get('topIeri') or dati.get('topSettimana') or [])}
    minimo = {'classifica': 5, 'ieri': 5, 'ricarica': 3, 'ultimi': 3, 'notte': 3}
    if forzato:
        return forzato, liste[forzato]
    ultimo = stato.get('ultimoFormato')
    start = (ROTAZIONE.index(ultimo) + 1) if ultimo in ROTAZIONE else 0
    for k in range(len(ROTAZIONE)):
        f = ROTAZIONE[(start + k) % len(ROTAZIONE)]
        if len(liste[f]) >= minimo[f]:
            return f, liste[f]
    return 'notte', liste['notte'] or dati.get('inStock', [])[:4]


def caption(f, prod):
    p = [pulito(x) for x in prod]
    if f == 'classifica':
        corpo = ('🏆 La TOP 5 della settimana da Pop Stop h24\n\n' + '\n'.join('%d. %s' % (i + 1, x) for i, x in enumerate(p[:5])) +
                 '\n\nIl tuo preferito è in classifica? Scrivilo nei commenti 👇')
    elif f == 'ieri':
        corpo = ('👀 I più presi di ieri da Pop Stop h24\n\n' + '\n'.join('%d. %s' % (i + 1, x) for i, x in enumerate(p[:5])) +
                 '\n\nE tu cosa avresti preso? 👇')
    elif f == 'ricarica':
        corpo = '🔄 Appena ricaricato!\n\nNelle macchine trovi di nuovo: ' + ', '.join(p[:6]) + '.\n\nPassa a prenderli prima che finiscano 🏃'
    elif f == 'ultimi':
        corpo = '⚠️ Ultimi pezzi!\n\nStanno finendo: ' + ', '.join(p[:6]) + '.\n\nChi arriva prima… 👀'
    else:
        corpo = ('🌙 Sono le 3 di notte. Tutto chiuso… tranne uno.\n\nPop Stop h24 è sempre aperto: ' + ', '.join(p[:4]) +
                 ' ti aspettano.\n\nTagga chi ha sempre fame di notte 👇')
    return corpo + FIRMA


def main():
    token = os.environ.get('METRICOOL_TOKEN', '').strip()
    attivo = os.environ.get('SOCIAL_ATTIVO', '').lower() in ('si', 'sì', 'true', '1')
    forzato = os.environ.get('FORMATO', '').strip() or None
    domani = (dt.datetime.now(ROMA) + dt.timedelta(days=1)).strftime('%Y-%m-%d')
    giorno = os.environ.get('GIORNO', '').strip() or domani
    esistenti = post_domani(token, giorno)
    prog_p = os.path.join(HERE, 'programmati.json')   # i giorni già coperti dai reel di Claude
    prog = json.load(open(prog_p)) if os.path.exists(prog_p) else {}
    if not esistenti and giorno in prog and not os.environ.get('FORMATO'):
        print('Per il %s Claude ha già programmato: %s. Non faccio niente.' % (giorno, prog[giorno]))
        return
    if esistenti:
        print('Per il %s c\'è già un post su Metricool (%d): non faccio niente.' % (giorno, len(esistenti)))
        return
    stato_p = os.path.join(HERE, 'stato.json')
    stato = json.load(open(stato_p)) if os.path.exists(stato_p) else {}
    dati = get_json(SB, {'apikey': ANON, 'Authorization': 'Bearer ' + ANON, 'Content-Type': 'application/json'}, b'{}')
    f, prod = scegli(dati, stato, forzato)
    print('Formato:', f, '| prodotti:', prod)
    # immagini dei prodotti dal menu (come sul sito)
    imgs = {chiave(k): v for k, v in json.load(open(os.path.join(ROOT, 'immagini.json'))).items()}
    work = os.path.join('/tmp', 'social-' + giorno)
    os.makedirs(work, exist_ok=True)
    mappa = {}
    for n in prod:
        i = imgs.get(chiave(n))
        if not i or i.startswith('http'):
            continue
        dst = os.path.join(work, chiave(n) + '.img')
        try:
            urllib.request.urlretrieve(IMG.format(i), dst)
            from PIL import Image
            Image.open(dst).convert('RGBA').save(dst + '.png')
            mappa[n] = dst + '.png'
        except Exception as e:
            print('immagine non scaricata per', n, e)
    if f in ('notte', 'ricarica', 'ultimi'):   # prima i prodotti con la foto
        prod = sorted(prod, key=lambda n: n not in mappa)
    json.dump({'prodotti': prod, 'immagini': mappa}, open(os.path.join(work, 'dati.json'), 'w'))
    subprocess.check_call([sys.executable, os.path.join(HERE, 'reel_auto.py'), f, os.path.join(work, 'dati.json'), work])
    subprocess.check_call([sys.executable, os.path.join(HERE, 'audio_auto.py'), f, os.path.join(work, 'audio.wav')])
    media = os.path.join(HERE, 'media')
    os.makedirs(media, exist_ok=True)
    mp4 = os.path.join(media, giorno + '.mp4')
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(work, 'video.mp4'), '-i', os.path.join(work, 'audio.wav'),
                           '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-maxrate', '3500k',
                           '-bufsize', '7000k', '-pix_fmt', 'yuv420p', '-af', 'loudnorm=I=-14:TP=-2:LRA=7', '-c:a', 'aac', '-b:a', '128k',
                           '-ar', '44100', '-movflags', '+faststart', '-shortest', mp4])
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-i', os.path.join(work, 'cover.jpg'), '-vf', 'scale=1080:1920',
                           '-q:v', '3', os.path.join(media, giorno + '.jpg')])
    ora = ORARIO.get(f, '18:00')
    post = {'giorno': giorno, 'ora': ora, 'formato': f, 'prodotti': prod, 'testo': caption(f, prod),
            'video': 'https://popstoph24.it/social/media/%s.mp4' % giorno, 'copertina': 'https://popstoph24.it/social/media/%s.jpg' % giorno,
            'attivo': attivo, 'programmato': False}
    json.dump(post, open(os.path.join(media, giorno + '.json'), 'w'), ensure_ascii=False, indent=1)
    stato.update({'ultimoFormato': f, 'ultimoGiorno': giorno})
    stato.setdefault('storico', []).append({'giorno': giorno, 'formato': f})
    stato['storico'] = stato['storico'][-60:]
    json.dump(stato, open(stato_p, 'w'), ensure_ascii=False, indent=1)
    # tiene online solo gli ultimi 10 reel automatici
    vecchi = sorted(x for x in os.listdir(media) if x.endswith('.mp4'))[:-10]
    for v in vecchi:
        for ext in ('.mp4', '.jpg', '.json'):
            p = os.path.join(media, v[:-4] + ext)
            if os.path.exists(p):
                os.remove(p)
    print('Pronto:', mp4, os.path.getsize(mp4) // 1024, 'KB')
    open('/tmp/giorno_creato', 'w').write(giorno)


if __name__ == '__main__':
    main()
