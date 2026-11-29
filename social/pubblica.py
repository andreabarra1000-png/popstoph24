# -*- coding: utf-8 -*-
"""Programma su Metricool il reel automatico preparato da auto.py (Instagram, Facebook, TikTok + post Google)."""
import json
import os
import sys
import time
import urllib.parse
import urllib.request

HERE = os.path.dirname(os.path.abspath(__file__))
BLOG, USER = '8159644', '6420380'
API = 'https://app.metricool.com/api'


def call(method, path, token, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, method=method,
                                 headers={'X-Mc-Auth': token, 'Content-Type': 'application/json'})
    with urllib.request.urlopen(req, timeout=90) as r:
        txt = r.read().decode()
    try:
        return json.loads(txt)
    except Exception:
        return txt


def online(url, prove=40):
    for _ in range(prove):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, method='HEAD'), timeout=20) as r:
                if r.status == 200:
                    return True
        except Exception:
            pass
        time.sleep(15)
    return False


def normalizza(url, token):
    try:
        r = call('GET', '/actions/normalize/image/url?' + urllib.parse.urlencode({'url': url, 'blogId': BLOG, 'userId': USER}), token)
        if isinstance(r, str) and r.startswith('http'):
            return r.strip().strip('"')
        if isinstance(r, dict):
            return r.get('url') or r.get('data') or url
    except Exception as e:
        print('normalize non riuscito, uso l\'URL diretto:', e)
    return url


def main():
    giorno = sys.argv[1]
    token = os.environ.get('METRICOOL_TOKEN', '').strip()
    p = os.path.join(HERE, 'media', giorno + '.json')
    if not os.path.exists(p):
        print('Nessun post preparato per', giorno); return
    post = json.load(open(p))
    if post.get('programmato'):
        print('Già programmato'); return
    if not post.get('attivo') or not token:
        print('MODALITÀ PROVA: reel pronto su', post['video'], '— non pubblico (manca SOCIAL_ATTIVO=si o il token).'); return
    if not online(post['video']) or not online(post['copertina']):
        sys.exit('Il video non è ancora online su popstoph24.it: riprovo al prossimo giro')
    video = normalizza(post['video'], token)
    cover = normalizza(post['copertina'], token)
    quando = {'dateTime': '%sT%s:00' % (giorno, post['ora']), 'timezone': 'Europe/Rome'}
    reel = {'publicationDate': quando, 'text': post['testo'], 'autoPublish': True, 'draft': False,
            'providers': [{'network': 'instagram'}, {'network': 'facebook'}, {'network': 'tiktok'}],
            'media': [video], 'saveExternalMediaFiles': True, 'videoThumbnailUrl': cover,
            'instagramData': {'type': 'REEL', 'showReelOnFeed': True}, 'facebookData': {'type': 'REEL'},
            'tiktokData': {'privacyOption': 'PUBLIC_TO_EVERYONE'}}
    q = '?' + urllib.parse.urlencode({'blogId': BLOG, 'userId': USER})
    r1 = call('POST', '/v2/scheduler/posts' + q, token, reel)
    print('Reel programmato:', str(r1)[:300])
    testo_g = post['testo'].split('\n\n#')[0][:1400]
    h, m = post['ora'].split(':')
    g = {'publicationDate': {'dateTime': '%sT%s:%02d:00' % (giorno, h, int(m) + 1), 'timezone': 'Europe/Rome'},
         'text': testo_g, 'autoPublish': True, 'draft': False, 'providers': [{'network': 'gmb'}],
         'media': [cover], 'saveExternalMediaFiles': True, 'gmbData': {'type': 'publication'}}
    try:
        r2 = call('POST', '/v2/scheduler/posts' + q, token, g)
        print('Post Google programmato:', str(r2)[:200])
    except Exception as e:
        print('Post Google non programmato:', e)
    post['programmato'] = True
    json.dump(post, open(p, 'w'), ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
